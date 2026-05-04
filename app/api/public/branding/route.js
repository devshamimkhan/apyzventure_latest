import { NextResponse } from 'next/server';
import { getSiteBranding } from '@/lib/site-branding';

export async function GET() {
  try {
    const branding = await getSiteBranding();
    return NextResponse.json(branding);
  } catch {
    return NextResponse.json({ siteName: 'ApyzVenture', logo: '' });
  }
}
