'use server';

import dbConnect from '@/lib/db';
import SiteSettings from '@/models/SiteSettings';
import User from '@/models/User';
import { auth } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

export async function getSettings() {
  await dbConnect();
  const settings = await SiteSettings.findOne({ singleton: true });
  return settings ? JSON.parse(JSON.stringify(settings)) : {};
}

export async function saveSettings(formData) {
  const session = await auth();
  if (!session || session.user.role !== 'Admin') return { error: 'Unauthorized' };
  await dbConnect();
  await SiteSettings.findOneAndUpdate(
    { singleton: true },
    {
      siteName: formData.get('siteName'),
      logo: formData.get('logo') || '',
      contactEmail: formData.get('contactEmail') || '',
      currency: formData.get('currency') || 'BDT',
      currencySymbol: formData.get('currencySymbol') || '৳',
      defaultProfitPercent: Number(formData.get('defaultProfitPercent')) || 10,
      resendApiKey: formData.get('resendApiKey') || '',
      resendFrom: formData.get('resendFrom') || '',
    },
    { upsert: true, new: true }
  );
  revalidatePath('/admin/settings');
  return { success: true };
}

export async function createAdminUser(formData) {
  const session = await auth();
  if (!session || session.user.role !== 'Admin') return { error: 'Unauthorized' };
  await dbConnect();
  try {
    const email = String(formData.get('email') || '').trim().toLowerCase();
    const existing = await User.findOne({ email });
    if (existing) return { error: 'Email already registered' };
    const user = new User({
      name: String(formData.get('name') || '').trim(),
      email,
      password: String(formData.get('password') || ''),
      role: formData.get('role') || 'Manager',
      phone: String(formData.get('phone') || '').trim(),
    });
    await user.save();
    revalidatePath('/admin/settings');
    const cleanUser = await User.findById(user._id).select('-password');
    return { success: true, user: JSON.parse(JSON.stringify(cleanUser)) };
  } catch (err) {
    return { error: err.message };
  }
}

export async function getUsers() {
  const session = await auth();
  if (!session || session.user.role !== 'Admin') return [];
  await dbConnect();
  const users = await User.find({ role: { $in: ['Admin', 'Manager', 'Author'] }, isActive: true })
    .select('-password')
    .sort({ createdAt: -1 });
  return JSON.parse(JSON.stringify(users));
}

export async function updateAdminUser(userId, formData) {
  const session = await auth();
  if (!session || session.user.role !== 'Admin') return { error: 'Unauthorized' };

  await dbConnect();
  try {
    const user = await User.findById(userId);
    if (!user || !user.isActive) return { error: 'User not found' };
    if (!['Admin', 'Manager', 'Author'].includes(user.role)) return { error: 'Invalid user role' };

    const name = String(formData.get('name') || '').trim();
    const email = String(formData.get('email') || '').trim().toLowerCase();
    const phone = String(formData.get('phone') || '').trim();
    const role = String(formData.get('role') || user.role);
    const password = String(formData.get('password') || '').trim();

    if (!name || !email) return { error: 'Name and email are required' };
    if (!['Admin', 'Manager', 'Author'].includes(role)) return { error: 'Invalid role selected' };

    const emailOwner = await User.findOne({ email, _id: { $ne: userId } });
    if (emailOwner) return { error: 'Email already registered' };

    user.name = name;
    user.email = email;
    user.phone = phone;
    user.role = role;
    if (password) user.password = password;

    await user.save();
    revalidatePath('/admin/settings');
    const cleanUser = await User.findById(user._id).select('-password');
    return { success: true, user: JSON.parse(JSON.stringify(cleanUser)) };
  } catch (err) {
    return { error: err.message };
  }
}

export async function deleteAdminUser(userId) {
  const session = await auth();
  if (!session || session.user.role !== 'Admin') return { error: 'Unauthorized' };

  await dbConnect();
  try {
    if (session.user.id === userId) return { error: 'You cannot delete your own account' };

    const user = await User.findById(userId);
    if (!user || !user.isActive) return { error: 'User not found' };
    if (!['Admin', 'Manager', 'Author'].includes(user.role)) return { error: 'Invalid user role' };

    user.isActive = false;
    await user.save();

    revalidatePath('/admin/settings');
    return { success: true, userId };
  } catch (err) {
    return { error: err.message };
  }
}
