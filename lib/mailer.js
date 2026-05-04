import 'server-only';

import dbConnect from '@/lib/db';
import SiteSettings from '@/models/SiteSettings';
import { Resend } from 'resend';

export async function getMailSettings() {
  await dbConnect();
  const settings = await SiteSettings.findOne({ singleton: true })
    .select('siteName contactEmail resendApiKey resendFrom')
    .lean();

  return {
    siteName: settings?.siteName || 'ApyzVenture',
    contactEmail: settings?.contactEmail || '',
    resendApiKey: settings?.resendApiKey || '',
    resendFrom: settings?.resendFrom || '',
  };
}

export async function sendMail({ to, subject, html, text, replyTo }) {
  const settings = await getMailSettings();
  const resendApiKey = settings.resendApiKey || process.env.RESEND_API_KEY || '';
  const mailFrom = settings.resendFrom || process.env.MAIL_FROM || process.env.RESEND_FROM || '';

  if (!settings.contactEmail) {
    throw new Error('Contact recipient email is not configured in Admin Settings');
  }
  if (!resendApiKey) {
    throw new Error('Resend API key is missing');
  }
  if (!mailFrom) {
    throw new Error('Sender email is missing');
  }

  const resend = new Resend(resendApiKey);
  const result = await resend.emails.send({
    from: `"${settings.siteName}" <${mailFrom}>`,
    to: to || settings.contactEmail,
    replyTo: replyTo || undefined,
    subject,
    text,
    html,
  });

  if (result.error) {
    throw new Error(result.error.message || 'Failed to send email');
  }
}
