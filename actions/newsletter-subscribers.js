'use server';

import { auth } from '@/lib/auth';
import dbConnect from '@/lib/db';
import NewsletterSubscriber from '@/models/NewsletterSubscriber';

function canManageNewsletterSubscribers(session) {
  return Boolean(session && ['Admin', 'Author', 'Manager'].includes(session.user?.role));
}

function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase();
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim());
}

export async function subscribeToNewsletter(emailInput) {
  await dbConnect();

  try {
    const email = normalizeEmail(emailInput);
    if (!email) return { ok: false, error: 'Email is required' };
    if (!isValidEmail(email)) return { ok: false, error: 'Enter a valid email address' };

    const existing = await NewsletterSubscriber.findOne({ normalizedEmail: email }).select('_id');
    if (existing) {
      return { ok: true, message: 'This email is already subscribed' };
    }

    await NewsletterSubscriber.create({
      email,
      normalizedEmail: email,
    });

    return { ok: true, message: 'Subscription successful' };
  } catch (error) {
    if (error?.code === 11000) {
      return { ok: true, message: 'This email is already subscribed' };
    }
    return { ok: false, error: error?.message || 'Subscription failed' };
  }
}

export async function getNewsletterSubscribers({ page = 1, limit = 100 } = {}) {
  const session = await auth();
  if (!canManageNewsletterSubscribers(session)) return { subscribers: [], total: 0, pages: 0 };

  await dbConnect();

  const safeLimit = Math.max(1, Number(limit) || 100);
  const skip = (Math.max(1, Number(page) || 1) - 1) * safeLimit;

  const [subscribers, total] = await Promise.all([
    NewsletterSubscriber.find()
      .sort({ subscribedAt: -1, createdAt: -1 })
      .skip(skip)
      .limit(safeLimit)
      .lean(),
    NewsletterSubscriber.countDocuments(),
  ]);

  return {
    subscribers: JSON.parse(JSON.stringify(subscribers)),
    total,
    pages: Math.ceil(total / safeLimit),
  };
}
