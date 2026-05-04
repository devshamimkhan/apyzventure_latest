import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function InvestorCheckoutPage() {
  const session = await auth();
  if (!session || session.user.role !== 'Investor') redirect('/login');

  redirect('/investor/investment-projects');
}
