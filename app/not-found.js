import Link from 'next/link';
import Image from 'next/image';
import { getSiteBranding } from '@/lib/site-branding';
import {
  FaArrowLeft,
  FaChartPie,
  FaCompass,
  FaHeadset,
  FaHome,
  FaMapMarkedAlt,
  FaProjectDiagram,
  FaQuestionCircle,
  FaSearch,
} from 'react-icons/fa';

export default async function NotFound() {
  const branding = await getSiteBranding();
  const siteName = branding?.siteName || 'ApyzVenture';
  const year = new Date().getFullYear();

  return (
    <div className="min-h-[100svh] bg-[linear-gradient(135deg,#f5f9ff_0%,#ffffff_100%)]">
      <style>{`
        @keyframes float404 { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-20px); } }
        .number-404 {
          background: linear-gradient(135deg, #2563eb, #3b82f6);
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: float404 6s ease-in-out infinite;
        }
      `}</style>

      <nav className="fixed left-0 right-0 top-0 z-20 border-b border-blue-50 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2">
            {branding?.logo ? (
              <Image
                src={branding.logo}
                alt={`${siteName} logo`}
                width={120}
                height={32}
                unoptimized
                className="h-8 w-auto max-w-[140px] object-contain"
              />
            ) : (
              <span className="text-lg font-semibold text-[#103456]">{siteName}</span>
            )}
            
          </Link>

          <Link href="/" className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800">
            <FaArrowLeft size={12} /> Back to Home
          </Link>
        </div>
      </nav>

      <div className="mx-auto max-w-4xl px-4 pb-24 pt-24 text-center sm:px-6 lg:px-8">
        <div className="relative">
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-5">
            <div className="animate-spin">
              <FaChartPie className="text-blue-600" size={144} />
            </div>
          </div>

          <div className="relative z-10">
            <div className="number-404 mb-8 text-[9rem] font-extrabold leading-none sm:text-[12rem]">404</div>

            <h1 className="mb-4 text-4xl font-bold text-[#103456] md:text-5xl">Page Not Found</h1>

            <p className="mx-auto max-w-2xl text-xl text-gray-600">
              Oops! The page you&apos;re looking for seems to have wandered off. It might have been moved, deleted, or never existed.
            </p>
          </div>
        </div>
      </div>

      <footer className="fixed bottom-0 left-0 right-0 border-t border-blue-50 bg-white/80 py-3 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 text-center text-xs text-gray-400 sm:px-6 lg:px-8">
          <p>&copy; {year} {siteName}. All rights reserved. Built with integrity and trust.</p>
        </div>
      </footer>
    </div>
  );
}
