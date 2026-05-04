'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { FaBars, FaRegCircleUser, FaXmark } from 'react-icons/fa6';

import styles from './FrontendLayout.module.css';
import { BrandMark, frontendNavLinks, isActiveNavLink, sora } from './frontend-shared';

export default function FrontendHeaderClient({ ctaLabel, ctaHref, branding, user }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const accountHref = user?.dashboardHref || ctaHref || '/login';
  const accountLabel = user?.name || ctaLabel || 'Login';

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 20);
    }

    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <header
        style={{
          position: 'fixed',
          inset: '0 0 auto 0',
          zIndex: 140,
          background: scrolled || open ? 'rgba(255,255,255,0.97)' : 'rgba(255,255,255,0.72)',
          backdropFilter: 'blur(18px)',
          WebkitBackdropFilter: 'blur(18px)',
          boxShadow: scrolled || open ? '0 2px 24px rgba(14,60,120,0.08)' : 'none',
          borderBottom: scrolled || open ? '1px solid rgba(37,99,235,0.08)' : 'none',
        }}
      >
        <div
          style={{
            maxWidth: 1280,
            margin: '0 auto',
            padding: '0 24px',
            height: 72,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
          }}
        >
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
            <BrandMark branding={branding} />
          </Link>

          <nav className={styles.navLinks}>
            {frontendNavLinks.map((link) => {
              const active = isActiveNavLink(pathname, link.href);
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  className={sora.className}
                  style={{
                    color: active ? '#2563eb' : '#1e3a5f',
                    fontSize: 14.5,
                    fontWeight: active ? 700 : 500,
                    textDecoration: 'none',
                  }}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className={styles.desktopActions}>
              <Link
                href={accountHref}
                className={sora.className}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 10,
                  textDecoration: 'none',
                  background: 'linear-gradient(135deg,#2563eb,#6366f1)',
                  color: 'white',
                  borderRadius: 999,
                  padding: '10px 20px',
                  fontWeight: 700,
                  fontSize: 14,
                  boxShadow: '0 4px 18px rgba(99,102,241,0.3)',
                }}
              >
                {user ? <FaRegCircleUser size={16} /> : null}
                {accountLabel}
              </Link>
            </div>
            <button
              type="button"
              className={styles.mobileToggle}
              onClick={() => setOpen((current) => !current)}
              aria-label={open ? 'Close menu' : 'Open menu'}
              style={{
                alignItems: 'center',
                justifyContent: 'center',
                width: 42,
                height: 42,
                borderRadius: 8,
                border: '1px solid rgba(30,58,95,0.12)',
                background: 'rgba(30,58,95,0.04)',
                color: '#1e3a5f',
                cursor: 'pointer',
              }}
            >
              {open ? <FaXmark size={20} /> : <FaBars size={20} />}
            </button>
          </div>
        </div>
      </header>

      <div
        className={`${styles.mobileOverlay} ${open ? styles.mobileOverlayOpen : ''}`}
        onClick={() => setOpen(false)}
      />
      <aside
        className={`${styles.mobileDrawer} ${open ? styles.mobileDrawerOpen : ''}`}
        aria-hidden={!open}
      >
        <div className={styles.mobileDrawerInner}>
          {frontendNavLinks.map((link) => {
            const active = isActiveNavLink(pathname, link.href);
            return (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setOpen(false)}
                className={sora.className}
                style={{
                  display: 'block',
                  padding: '10px 12px',
                  borderRadius: 12,
                  color: active ? '#2563eb' : '#1e3a5f',
                  background: active ? 'rgba(37,99,235,0.08)' : 'transparent',
                  textDecoration: 'none',
                  fontWeight: active ? 700 : 600,
                }}
              >
                {link.label}
              </Link>
            );
          })}
          <Link
            href={accountHref}
            onClick={() => setOpen(false)}
            className={sora.className}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              marginTop: 10,
              padding: '14px 20px',
              borderRadius: 999,
              color: 'white',
              textDecoration: 'none',
              fontWeight: 700,
              fontSize: 15,
              background: 'linear-gradient(135deg, #3b82f6, #4f46e5)',
              boxShadow: '0 10px 24px rgba(79,70,229,0.24)',
            }}
          >
            {user ? <FaRegCircleUser size={16} /> : null}
            {accountLabel}
          </Link>
        </div>
      </aside>
    </>
  );
}
