import { Inter } from 'next/font/google';
import './globals.css';
import 'react-quill-new/dist/quill.snow.css';
import ToastProvider from '@/components/ToastProvider';
import { getSiteBranding } from '@/lib/site-branding';

const inter = Inter({ subsets: ['latin'] });

export async function generateMetadata() {
  const branding = await getSiteBranding();
  return {
    title: `${branding.siteName} - Investment Management`,
    description: 'Islamic Investment Management Platform - Murabaha, Mudaraba, Musharaka',
  };
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head />
      <body className={inter.className}>
        {children}
        <ToastProvider />
      </body>
    </html>
  );
}
