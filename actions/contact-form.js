'use server';

import { sendMail } from '@/lib/mailer';

function asString(value) {
  return String(value || '').trim();
}

function escapeHtml(value) {
  return String(value || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function submitContactForm(input) {
  try {
    const firstName = asString(input?.firstName);
    const lastName = asString(input?.lastName);
    const email = asString(input?.email).toLowerCase();
    const phone = asString(input?.phone);
    const subject = asString(input?.subject);
    const message = asString(input?.message);

    if (!firstName || !lastName || !email || !subject || !message) {
      return { ok: false, error: 'All required fields must be completed' };
    }
    if (!isValidEmail(email)) {
      return { ok: false, error: 'Enter a valid email address' };
    }

    const fullName = `${firstName} ${lastName}`.trim();
    const safeMessage = escapeHtml(message).replaceAll('\n', '<br />');
    const safeSubject = escapeHtml(subject);
    const safeName = escapeHtml(fullName);
    const safeEmail = escapeHtml(email);
    const safePhone = escapeHtml(phone || 'Not provided');

    await sendMail({
      subject: `Contact Form: ${subject}`,
      replyTo: email,
      text: [
        `Name: ${fullName}`,
        `Email: ${email}`,
        `Phone: ${phone || 'Not provided'}`,
        `Subject: ${subject}`,
        '',
        message,
      ].join('\n'),
      html: `
        <div style="font-family:Arial,sans-serif;color:#0f172a;line-height:1.6">
          <h2 style="margin:0 0 16px">New Contact Form Submission</h2>
          <p><strong>Name:</strong> ${safeName}</p>
          <p><strong>Email:</strong> ${safeEmail}</p>
          <p><strong>Phone:</strong> ${safePhone}</p>
          <p><strong>Subject:</strong> ${safeSubject}</p>
          <div style="margin-top:20px;padding:16px;border:1px solid #dbeafe;border-radius:12px;background:#f8fbff">
            ${safeMessage}
          </div>
        </div>
      `,
    });

    return { ok: true };
  } catch (error) {
    return { ok: false, error: error.message || 'Failed to send message' };
  }
}
