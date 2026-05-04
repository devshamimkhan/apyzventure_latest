import FrontendLayout from '@/components/frontend/FrontendLayout';
import { auth } from '@/lib/auth';
import { getFooterContent } from '@/lib/footer-content';
import { getSiteBranding } from '@/lib/site-branding';

export default async function PublicLayout({ children }) {
  const [session, branding, footerContent] = await Promise.all([
    auth(),
    getSiteBranding(),
    getFooterContent(),
  ]);

  const user = session?.user
    ? {
        name: session.user.name || 'Account',
        dashboardHref: session.user.role === 'Investor' ? '/investor/dashboard' : '/admin/dashboard',
      }
    : null;

  return (
    <FrontendLayout branding={branding} footerContent={footerContent} user={user}>
      {children}
    </FrontendLayout>
  );
}
