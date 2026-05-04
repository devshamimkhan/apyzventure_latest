import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import AdminLayoutShell from '@/components/AdminLayoutShell';
import { getSiteBranding } from '@/lib/site-branding';

export default async function AdminLayout({ children }) {
  const session = await auth();
  if (!session) redirect('/login');
  if (session.user.role === 'Investor') redirect('/investor/dashboard');
  const branding = await getSiteBranding();

  return (
    <AdminLayoutShell user={session.user} branding={branding}>
      {children}
    </AdminLayoutShell>
  );
}


