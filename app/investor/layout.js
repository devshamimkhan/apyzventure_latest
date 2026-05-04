import InvestorLayoutShell from '@/components/InvestorLayoutShell';
import { auth } from '@/lib/auth';
import { getSiteBranding } from '@/lib/site-branding';
import { redirect } from 'next/navigation';

export default async function InvestorLayout({ children }) {
  const session = await auth();
  if (!session) redirect('/login');
  if (session.user.role !== 'Investor') redirect('/admin/dashboard');

  const branding = await getSiteBranding();

  return (
    <InvestorLayoutShell user={session.user} branding={branding}>
      {children}
    </InvestorLayoutShell>
  );
}
