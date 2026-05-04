'use client';

import { useEffect, useState } from 'react';
import { FaBars, FaXmark } from 'react-icons/fa6';

import Icon from '@/components/Icon';
import InvestorSidebar from '@/components/InvestorSidebar';

export default function InvestorLayoutShell({ children, user, branding }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!sidebarOpen) return undefined;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [sidebarOpen]);

  return (
    <div className="flex min-h-screen bg-[#f5f9ff]">
      <div
        className={`fixed inset-0 z-40 bg-slate-950/38 transition-opacity duration-300 lg:hidden ${
          sidebarOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={() => setSidebarOpen(false)}
      />

      <InvestorSidebar
        user={user}
        branding={branding}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-x-hidden">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-blue-100 bg-white px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setSidebarOpen((current) => !current)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-[#103456] transition hover:bg-blue-100 lg:hidden"
            aria-label={sidebarOpen ? 'Close investor menu' : 'Open investor menu'}
            aria-expanded={sidebarOpen}
          >
            {sidebarOpen ? <FaXmark size={18} /> : <FaBars size={18} />}
          </button>

          <div className="ml-auto flex items-center text-xs text-blue-400">
            <Icon className="fas fa-user-shield mr-1 text-blue-300" />
            Investor
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
