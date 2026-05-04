'use server';

import dbConnect from '@/lib/db';
import User from '@/models/User';
import Investment from '@/models/Investment';
import { auth } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

export async function getInvestors({ search = '', page = 1, limit = 10 } = {}) {
  await dbConnect();
  // Investors are soft-deleted via `isActive: false`; exclude them by default.
  const query = { role: 'Investor', isActive: true };
  if (search) query.$or = [
    { name: { $regex: search, $options: 'i' } },
    { email: { $regex: search, $options: 'i' } },
    { phone: { $regex: search, $options: 'i' } },
  ];
  const skip = (page - 1) * limit;
  const [investors, total] = await Promise.all([
    User.find(query).select('-password').sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(query),
  ]);
  return { investors: JSON.parse(JSON.stringify(investors)), total, pages: Math.ceil(total / limit) };
}

export async function getInvestor(id) {
  await dbConnect();
  const investor = await User.findById(id).select('-password');
  if (!investor) return null;
  const investments = await Investment.find({ investor: id, status: 'Approved' })
    .populate('project', 'title projectType');
  const totalInvestment = investments.reduce((sum, inv) => sum + inv.amount, 0);
  return {
    ...JSON.parse(JSON.stringify(investor)),
    totalInvestment,
    activeProjects: investments.length,
    investmentHistory: JSON.parse(JSON.stringify(investments)),
  };
}

export async function createInvestor(formData) {
  const session = await auth();
  if (!session || !['Admin', 'Manager'].includes(session.user.role)) return { error: 'Unauthorized' };
  await dbConnect();
  try {
    const email = String(formData.get('email') || '').trim().toLowerCase();
    const existing = await User.findOne({ email });
    if (existing) return { error: 'Email already registered' };
    const user = new User({
      name: String(formData.get('name') || '').trim(),
      email,
      password: String(formData.get('password') || ''),
      phone: String(formData.get('phone') || '').trim(),
      address: String(formData.get('address') || '').trim(),
      role: 'Investor',
    });
    await user.save();
    revalidatePath('/admin/investors');
    return { success: true };
  } catch (err) {
    return { error: err.message };
  }
}

export async function getInvestorInvestmentHistory(id, { limit = 100 } = {}) {
  const session = await auth();
  if (!session || !['Admin', 'Manager'].includes(session.user.role)) return { error: 'Unauthorized' };

  await dbConnect();
  const investor = await User.findById(id).select('name email');
  if (!investor) return { error: 'Investor not found' };

  const investments = await Investment.find({ investor: id })
    .populate('project', 'title projectType')
    .sort({ createdAt: -1 })
    .limit(Number(limit));

  const records = investments.map((inv) => ({
    _id: inv._id,
    projectTitle: inv.project?.title || '-',
    projectType: inv.project?.projectType || '-',
    amount: Number(inv.amount || 0),
    status: inv.status || 'Pending',
    createdAt: inv.createdAt,
  }));

  const totalAmount = records.reduce((sum, row) => sum + row.amount, 0);
  return {
    investor: JSON.parse(JSON.stringify(investor)),
    records: JSON.parse(JSON.stringify(records)),
    totalAmount,
  };
}

export async function registerInvestor(formData) {
  await dbConnect();
  try {
    const name = String(formData.get('name') || '').trim();
    const email = String(formData.get('email') || '').trim().toLowerCase();
    const password = String(formData.get('password') || '');
    const phone = String(formData.get('phone') || '').trim();
    const address = String(formData.get('address') || '').trim();

    if (!name || !phone || !email || !password) {
      return { error: 'Name, phone, email, and password are required' };
    }
    if (password.length < 6) {
      return { error: 'Password must be at least 6 characters' };
    }

    const existing = await User.findOne({ email });
    if (existing) return { error: 'Email already registered' };

    const user = new User({
      name,
      email,
      password,
      phone,
      address,
      role: 'Investor',
    });
    await user.save();
    return { success: true };
  } catch (err) {
    return { error: err.message };
  }
}

export async function updateInvestor(id, formData) {
  const session = await auth();
  if (!session || !['Admin', 'Manager'].includes(session.user.role)) return { error: 'Unauthorized' };
  await dbConnect();
  try {
    const user = await User.findById(id);
    if (!user) return { error: 'Investor not found' };

    user.name = String(formData.get('name') || '').trim();
    user.email = String(formData.get('email') || '').trim().toLowerCase();
    user.phone = String(formData.get('phone') || '').trim();
    user.address = String(formData.get('address') || '').trim();

    const newPassword = String(formData.get('password') || '');
    if (newPassword) {
      user.password = newPassword;
    }

    await user.save();
    revalidatePath('/admin/investors');
    return { success: true };
  } catch (err) {
    return { error: err.message };
  }
}

export async function deleteInvestor(id) {
  const session = await auth();
  if (!session || session.user.role !== 'Admin') return { error: 'Unauthorized' };
  await dbConnect();
  try {
    const result = await User.updateOne({ _id: id }, { $set: { isActive: false } });
    if (!result.matchedCount) return { error: 'Investor not found' };
    revalidatePath('/admin/investors');
    return { success: true };
  } catch (err) {
    return { error: err.message };
  }
}

export async function updateOwnInvestorProfile(formData) {
  const session = await auth();
  if (!session || session.user.role !== 'Investor') return { error: 'Unauthorized' };

  await dbConnect();
  try {
    const user = await User.findById(session.user.id);
    if (!user || !user.isActive) return { error: 'Investor not found' };

    const name = String(formData.get('name') || '').trim();
    const phone = String(formData.get('phone') || '').trim();
    const address = String(formData.get('address') || '').trim();
    const currentPassword = String(formData.get('currentPassword') || '');
    const newPassword = String(formData.get('newPassword') || '');

    if (!name) return { error: 'Name is required' };

    user.name = name;
    user.phone = phone;
    user.address = address;

    if (newPassword) {
      if (newPassword.length < 6) return { error: 'New password must be at least 6 characters' };
      if (!currentPassword) return { error: 'Current password is required to change password' };
      const validCurrent = await user.comparePassword(currentPassword);
      if (!validCurrent) return { error: 'Current password is incorrect' };
      user.password = newPassword;
    }

    await user.save();
    revalidatePath('/investor/dashboard');
    revalidatePath('/investor/profile-settings');
    return {
      success: true,
      message: newPassword ? 'Profile and password updated' : 'Profile updated',
    };
  } catch (err) {
    return { error: err.message };
  }
}
