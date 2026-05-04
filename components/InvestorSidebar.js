'use client';
import Icon from '@/components/Icon';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { FaXmark } from 'react-icons/fa6';

const nav = [
  { href: '/investor/dashboard', icon: 'tachometer-alt', label: 'Dashboard Overview' },
  { href: '/investor/investment-projects', icon: 'plus-circle', label: 'Add New Investment' },
  { href: '/investor/profile-settings', icon: 'user-cog', label: 'Profile Settings' },
];

export default function InvestorSidebar({ user, branding, isOpen = false, onClose = () => {} }) {
  const pathname = usePathname();

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 flex min-h-screen w-72 max-w-[86vw] flex-col border-r border-blue-100 bg-white transition-transform duration-300 ease-out lg:sticky lg:top-0 lg:z-20 lg:h-screen lg:max-w-none lg:translate-x-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
      aria-hidden={!isOpen}
    >
      <div className="flex h-20 items-center gap-3 border-b border-blue-100 px-6">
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
          aria-label="Close investor menu"
        >
          <FaXmark size={18} />
        </button>
      </div>

      <div className="py-4 px-5 border-b border-blue-100 bg-blue-50/30">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-blue-200 flex items-center justify-center text-blue-700 text-sm font-bold">
            {user?.name?.[0]?.toUpperCase() || 'I'}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-800">{user?.name || 'Investor'}</p>
            <p className="text-xs text-blue-500">Investor Account</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {nav.map((item) => {
          const active = pathname === item.href || (item.href !== '/investor/dashboard' && pathname.startsWith(item.href));
          return (
            <Link key={item.href} href={item.href} onClick={onClose} className={`sidebar-item ${active ? 'active' : ''}`}>
              <Icon className={`fas fa-${item.icon} w-5 text-blue-500`}></Icon>
              {item.label}
            </Link>
          );
        })}
      </nav>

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
        <p className="text-xs text-blue-300 text-center">Investor Portal</p>
      </div>
    </aside>
  );
}
