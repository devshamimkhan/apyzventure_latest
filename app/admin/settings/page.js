import { getSettings, getUsers } from '@/actions/settings';
import { getBankAccounts } from '@/actions/bankAccounts';
import SettingsClient from '@/components/SettingsClient';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function SettingsPage() {
  const session = await auth();
  if (session?.user?.role !== 'Admin') redirect('/admin/dashboard');
  const [settings, users, bankAccounts] = await Promise.all([getSettings(), getUsers(), getBankAccounts()]);
  return <SettingsClient settings={settings} users={users} bankAccounts={bankAccounts} />;
}
