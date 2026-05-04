import Image from 'next/image';
import { DM_Sans, Sora } from 'next/font/google';
import {
  FaChartPie,
  FaFacebookF,
  FaLinkedinIn,
  FaXTwitter,
  FaYoutube,
} from 'react-icons/fa6';

export const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
});

export const sora = Sora({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800'],
});

export const frontendNavLinks = [
  { label: 'Home', href: '/' },
  { label: 'About Us', href: '/about-us' },
  { label: 'Business', href: '/business' },
  { label: 'Projects', href: '/projects' },
  { label: 'Career', href: '/career' },
  { label: 'Contact Us', href: '/contact' },
];

export function isActiveNavLink(pathname, href) {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function BrandMark({ branding, light = false }) {
  if (branding?.logo) {
    return (
      <Image
        src={branding.logo}
        alt={`${branding.siteName || 'Site'} logo`}
        width={220}
        height={40}
        style={{ height: 40, width: 'auto', maxWidth: 220, objectFit: 'contain' }}
        unoptimized
      />
    );
  }

  return (
    <>
      <div
        style={{
          width: 42,
          height: 42,
          borderRadius: 14,
          display: 'grid',
          placeItems: 'center',
          color: 'white',
          background: 'linear-gradient(135deg,#1d4ed8,#6366f1)',
          boxShadow: '0 6px 20px rgba(99,102,241,0.35)',
          flexShrink: 0,
        }}
      >
        <FaChartPie size={16} />
      </div>
      <span className={sora.className} style={{ fontSize: 20, fontWeight: 800, color: light ? 'white' : '#0f2a4e' }}>
        {branding?.siteName || 'ApyzVenture'}
      </span>
    </>
  );
}

export function FooterBrandMark({ branding, footerContent }) {
  const logo = footerContent?.footerLogo || branding?.logo || '';

  if (logo) {
    return (
      <Image
        src={logo}
        alt={`${branding?.siteName || 'Site'} footer logo`}
        width={220}
        height={40}
        style={{ height: 40, width: 'auto', maxWidth: 220, objectFit: 'contain' }}
        unoptimized
      />
    );
  }

  return <BrandMark branding={branding} light />;
}

export function getSocialIcon(iconKey) {
  const key = String(iconKey || '').toLowerCase();
  if (key === 'linkedin') return <FaLinkedinIn size={14} />;
  if (key === 'facebook') return <FaFacebookF size={14} />;
  if (key === 'youtube') return <FaYoutube size={14} />;
  return <FaXTwitter size={14} />;
}
