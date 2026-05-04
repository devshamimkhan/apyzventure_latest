import dbConnect from '@/lib/db';
import SiteSettings from '@/models/SiteSettings';

export async function getSiteBranding() {
  await dbConnect();
  const settings = await SiteSettings.findOne({ singleton: true }).select('siteName logo');
  return {
    siteName: settings?.siteName || 'ApyzVenture',
    logo: settings?.logo || '',
  };
}
