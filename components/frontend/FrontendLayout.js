import Link from 'next/link';
import styles from './FrontendLayout.module.css';
import FrontendHeaderClient from './FrontendHeaderClient';
import { dmSans, FooterBrandMark, getSocialIcon, sora } from './frontend-shared';

function FrontendFooter({ branding, footerContent }) {
  return (
    <footer style={{ background: '#07162a', color: '#94a3b8', padding: '72px 24px 32px' }}>
      <div
        className={styles.footerGrid}
        style={{
          maxWidth: 1280,
          margin: '0 auto 48px',
        }}
        >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <FooterBrandMark branding={branding} footerContent={footerContent} />
          </div>
          <p className={dmSans.className} style={{ fontSize: 14, lineHeight: 1.75, maxWidth: 280 }}>
            {footerContent?.description}
          </p>
          <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
            {(footerContent?.socialLinks || []).filter((item) => item?.href).map((social) => (
              <Link
                key={`${social.label}-${social.href}`}
                href={social.href}
                aria-label={social.label}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  display: 'grid',
                  placeItems: 'center',
                  color: '#94a3b8',
                  textDecoration: 'none',
                }}
              >
                {getSocialIcon(social.icon)}
              </Link>
            ))}
          </div>
        </div>

        {footerContent?.columns?.map((col) => (
          <div key={col.head}>
            <h4 className={sora.className} style={{ fontSize: 14, fontWeight: 800, color: 'white', marginBottom: 16 }}>
              {col.head}
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {col.links.map((link) => (
                <Link
                  key={`${col.head}-${link.label}`}
                  href={link.href || '#'}
                  className={dmSans.className}
                  style={{ color: '#64748b', fontSize: 13.5, textDecoration: 'none' }}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div
        style={{
          maxWidth: 1280,
          margin: '0 auto',
          borderTop: '1px solid rgba(255,255,255,0.06)',
          paddingTop: 28,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <p className={dmSans.className} style={{ fontSize: 13 }}>
          {String(footerContent?.bottomText || '').replaceAll('{year}', String(new Date().getFullYear()))}
        </p>
        <p className={dmSans.className} style={{ fontSize: 13, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          {(footerContent?.badges || []).map((badge) => (
            <span key={badge}>{badge}</span>
          ))}
        </p>
      </div>
    </footer>
  );
}

export default function FrontendLayout({ children, ctaLabel, ctaHref, branding, footerContent, user }) {
  return (
    <div className={`${styles.root} ${dmSans.className}`}>
      <FrontendHeaderClient ctaLabel={ctaLabel} ctaHref={ctaHref} branding={branding} user={user} />
      {children}
      <FrontendFooter branding={branding} footerContent={footerContent} />
    </div>
  );
}
