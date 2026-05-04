'use server';

import dbConnect from '@/lib/db';
import BankAccount from '@/models/BankAccount';
import { auth } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

function sanitize(formData) {
  return {
    bankName: String(formData.get('newBankName') || '').trim(),
    bankAccount: String(formData.get('newBankAccount') || '').trim(),
    bankRoutingNumber: String(formData.get('newBankRouting') || '').trim(),
    bankBranch: String(formData.get('newBankBranch') || '').trim(),
    bankHolder: String(formData.get('newBankHolder') || '').trim(),
    bankType: String(formData.get('newBankType') || 'business').trim() || 'business',
  };
}

function validate(input) {
  if (!input.bankName || !input.bankAccount || !input.bankRoutingNumber || !input.bankBranch || !input.bankHolder) {
    return 'Please fill in all required bank fields';
  }
  return null;
}

export async function getBankAccounts() {
  const session = await auth();
  if (!session || session.user.role !== 'Admin') return [];
  await dbConnect();
  const rows = await BankAccount.find({ isActive: true }).sort({ createdAt: -1 });
  return JSON.parse(JSON.stringify(rows));
}

export async function createBankAccount(formData) {
  const session = await auth();
  if (!session || session.user.role !== 'Admin') return { error: 'Unauthorized' };
  await dbConnect();
  try {
    const input = sanitize(formData);
    const err = validate(input);
    if (err) return { error: err };

    const created = await BankAccount.create(input);
    revalidatePath('/admin/settings');
    return { success: true, account: JSON.parse(JSON.stringify(created)) };
  } catch (error) {
    return { error: error.message };
  }
}

export async function updateBankAccount(accountId, formData) {
  const session = await auth();
  if (!session || session.user.role !== 'Admin') return { error: 'Unauthorized' };
  await dbConnect();
  try {
    const input = sanitize(formData);
    const err = validate(input);
    if (err) return { error: err };

    const updated = await BankAccount.findOneAndUpdate(
      { _id: accountId, isActive: true },
      input,
      { new: true }
    );
    if (!updated) return { error: 'Bank account not found' };

    revalidatePath('/admin/settings');
    return { success: true, account: JSON.parse(JSON.stringify(updated)) };
  } catch (error) {
    return { error: error.message };
  }
}

export async function deleteBankAccount(accountId) {
  const session = await auth();
  if (!session || session.user.role !== 'Admin') return { error: 'Unauthorized' };
  await dbConnect();
  try {
    const updated = await BankAccount.findOneAndUpdate(
      { _id: accountId, isActive: true },
      { isActive: false },
      { new: true }
    );
    if (!updated) return { error: 'Bank account not found' };

    revalidatePath('/admin/settings');
    return { success: true, accountId };
  } catch (error) {
    return { error: error.message };
  }
}
