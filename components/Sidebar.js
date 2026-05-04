'use client';
import Icon from '@/components/Icon';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { useState } from 'react';
import { FaXmark } from 'react-icons/fa6';
import { canAccessAdminModule, ADMIN_MODULE_KEYS } from '@/lib/rbac';

const nav = [
  { href: '/admin/dashboard', icon: 'tachometer-alt', label: 'Dashboard Overview', module: ADMIN_MODULE_KEYS.DASHBOARD },
  {
    label: 'Project Management', icon: 'diagram-project',
    module: ADMIN_MODULE_KEYS.PROJECTS,
    sub: [
      { href: '/admin/projects', label: 'All Projects' },
      { href: '/admin/projects/new', label: 'Create New Project' },
    ]
  },
  { href: '/admin/investments', icon: 'coins', label: 'Investment Management', module: ADMIN_MODULE_KEYS.INVESTMENTS },
  { href: '/admin/investors', icon: 'users', label: 'Investors', module: ADMIN_MODULE_KEYS.INVESTORS },
  { href: '/admin/profit-disbursement', icon: 'hand-holding-usd', label: 'Profit Disbursement', module: ADMIN_MODULE_KEYS.PROFIT_DISBURSEMENT },
  { href: '/admin/investment-disbursement', icon: 'money-bill-transfer', label: 'Investment Disbursement', module: ADMIN_MODULE_KEYS.INVESTMENT_DISBURSEMENT },
  { href: '/admin/reports', icon: 'chart-line', label: 'Reports & Analytics', module: ADMIN_MODULE_KEYS.REPORTS },
  { href: '/admin/media', icon: 'photo-film', label: 'Media Library', module: ADMIN_MODULE_KEYS.MEDIA },
  { href: '/admin/blog', icon: 'blog', label: 'Blog', module: ADMIN_MODULE_KEYS.BLOG },
  { href: '/admin/newsletter-subscribers', icon: 'download', label: 'Newsletter Subscribers', module: ADMIN_MODULE_KEYS.NEWSLETTER_SUBSCRIBERS },
  { href: '/admin/investor-success-stories', icon: 'users', label: 'Investor Success Stories', module: ADMIN_MODULE_KEYS.INVESTOR_SUCCESS_STORIES },
  { href: '/admin/jobs', icon: 'briefcase', label: 'Job Posts', module: ADMIN_MODULE_KEYS.JOBS },
  { href: '/admin/cms', icon: 'file-pen', label: 'CMS', module: ADMIN_MODULE_KEYS.CMS },
  { href: '/admin/settings', icon: 'gear', label: 'Admin Settings', module: ADMIN_MODULE_KEYS.SETTINGS },
];

export default function Sidebar({ user, branding, isOpen = false, onClose = () => {} }) {
  const pathname = usePathname();
  const [openMenus, setOpenMenus] = useState({ 'Project Management': pathname.startsWith('/admin/projects') });
  const role = user?.role;
  const visibleNav = nav.filter((item) => canAccessAdminModule(role, item.module));

  function toggleMenu(label) {
    setOpenMenus(prev => ({ ...prev, [label]: !prev[label] }));
  }

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 flex min-h-screen w-72 max-w-[86vw] flex-col border-r border-blue-100 bg-white transition-transform duration-300 ease-out lg:sticky lg:top-0 lg:z-20 lg:h-screen lg:max-w-none lg:translate-x-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
      aria-hidden={!isOpen}
    >
      {/* Logo */}
      <div className="h-20 flex items-center gap-3 px-6 border-b border-blue-100">
        <Link href="/" onClick={onClose} className="flex items-center">
          {branding?.logo ? (
            <Image
              src={branding.logo}
              alt="Site logo"
              width={180}
              height={40}
              unoptimized
              className="h-10 w-auto max-w-[180px] object-contain"
            />
          ) : (
            <span className="text-xl font-semibold text-[#103456]">{branding?.siteName || 'ApyzVenture'}</span>
          )}
        </Link>
        <button
          type="button"
          onClick={onClose}
          className="ml-auto inline-flex h-10 w-10 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-[#103456] transition hover:bg-blue-100 lg:hidden"
          aria-label="Close admin menu"
        >
          <FaXmark size={18} />
        </button>
      </div>

      {/* User info */}
      <div className="py-4 px-5 border-b border-blue-100 bg-blue-50/30">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-blue-200 flex items-center justify-center text-blue-700 text-sm font-bold">
            {user?.name?.[0]?.toUpperCase() || 'A'}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-800">{user?.name || 'Admin'}</p>
            <p className="text-xs text-blue-500">{user?.role || 'Admin'}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {visibleNav.map((item) => {
          if (item.sub) {
            const isOpen = openMenus[item.label];
            const isActive = item.sub.some(s => pathname === s.href);
            return (
              <div key={item.label}>
                <button
                  onClick={() => toggleMenu(item.label)}
                  className={`sidebar-item w-full text-left ${isActive ? 'text-blue-600 font-semibold' : ''}`}
                >
                  <Icon className={`fas fa-${item.icon} w-5 text-blue-500`}></Icon>
                  <span className="flex-1">{item.label}</span>
                  <Icon className={`fas fa-chevron-${isOpen ? 'down' : 'right'} text-xs text-blue-300`}></Icon>
                </button>
                {isOpen && (
                  <div className="mt-0.5 space-y-0.5">
                    {item.sub.map(s => (
                      <Link key={s.href} href={s.href} onClick={onClose} className={`sidebar-sub ${pathname === s.href ? 'active' : ''}`}>
                        <Icon className="fas fa-circle text-[6px] opacity-50"></Icon>
                        {s.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          }
          const active = pathname === item.href || (item.href !== '/admin/dashboard' && pathname.startsWith(item.href));
          return (
            <Link key={item.href} href={item.href} onClick={onClose} className={`sidebar-item ${active ? 'active' : ''}`}>
              <Icon className={`fas fa-${item.icon} w-5 text-blue-500`}></Icon>
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-blue-100 space-y-2">
        <button
          onClick={() => {
            onClose();
            signOut({ callbackUrl: '/login' });
          }}
          className="sidebar-item w-full text-red-500 hover:bg-red-50 hover:text-red-600"
        >
          <Icon className="fas fa-sign-out-alt w-5"></Icon> Sign Out
        </button>
        
      </div>
    </aside>
  );
}





