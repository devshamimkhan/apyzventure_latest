'use server';

import { revalidatePath } from 'next/cache';

import { auth } from '@/lib/auth';
import dbConnect from '@/lib/db';
import InvestorSuccessStory from '@/models/InvestorSuccessStory';

function canManageInvestorSuccessStories(session) {
  return Boolean(session && ['Admin', 'Author', 'Manager'].includes(session.user?.role));
}

function normalizeStatus(status) {
  return String(status || '').toLowerCase() === 'published' ? 'published' : 'draft';
}

function normalizePayload(formData) {
  return {
    content: String(formData.get('content') || '').trim(),
    authorName: String(formData.get('authorName') || '').trim(),
    designation: String(formData.get('designation') || '').trim(),
    imageUrl: String(formData.get('imageUrl') || '').trim(),
    status: normalizeStatus(formData.get('status')),
    sortOrder: Number(formData.get('sortOrder') || 0) || 0,
  };
}

function revalidateInvestorSuccessStoryPaths(id = '') {
  revalidatePath('/');
  revalidatePath('/home');
  revalidatePath('/admin/investor-success-stories');
  revalidatePath('/admin/investor-success-stories/new');
  if (id) {
    revalidatePath(`/admin/investor-success-stories/${id}/edit`);
  }
}

export async function getInvestorSuccessStories({ page = 1, limit = 10, status = '' } = {}) {
  await dbConnect();

  const query = {};
  if (status) query.status = normalizeStatus(status);

  const skip = (Math.max(1, Number(page) || 1) - 1) * Math.max(1, Number(limit) || 10);
  const safeLimit = Math.max(1, Number(limit) || 10);

  const [stories, total] = await Promise.all([
    InvestorSuccessStory.find(query)
      .sort({ sortOrder: 1, createdAt: -1 })
      .skip(skip)
      .limit(safeLimit)
      .lean(),
    InvestorSuccessStory.countDocuments(query),
  ]);

  return {
    stories: JSON.parse(JSON.stringify(stories)),
    total,
    pages: Math.ceil(total / safeLimit),
  };
}

export async function getPublishedInvestorSuccessStories(limit = 12) {
  await dbConnect();

  const stories = await InvestorSuccessStory.find({ status: 'published' })
    .sort({ sortOrder: 1, createdAt: -1 })
    .limit(Math.max(1, Number(limit) || 12))
    .lean();

  return JSON.parse(JSON.stringify(stories));
}

export async function getInvestorSuccessStoryById(id) {
  await dbConnect();
  const story = await InvestorSuccessStory.findById(id).lean();
  return story ? JSON.parse(JSON.stringify(story)) : null;
}

export async function createInvestorSuccessStory(formData) {
  const session = await auth();
  if (!canManageInvestorSuccessStories(session)) return { ok: false, error: 'Unauthorized' };

  await dbConnect();

  try {
    const payload = normalizePayload(formData);

    if (!payload.content) return { ok: false, error: 'Story content is required' };
    if (!payload.authorName) return { ok: false, error: 'Author name is required' };

    await InvestorSuccessStory.create({
      ...payload,
      createdBy: session.user.id,
    });

    revalidateInvestorSuccessStoryPaths();
    return { ok: true, message: 'Investor success story created successfully' };
  } catch (error) {
    return { ok: false, error: error?.message || 'Failed to create investor success story' };
  }
}

export async function updateInvestorSuccessStory(id, formData) {
  const session = await auth();
  if (!canManageInvestorSuccessStories(session)) return { ok: false, error: 'Unauthorized' };

  await dbConnect();

  try {
    const payload = normalizePayload(formData);

    if (!payload.content) return { ok: false, error: 'Story content is required' };
    if (!payload.authorName) return { ok: false, error: 'Author name is required' };

    const story = await InvestorSuccessStory.findById(id);
    if (!story) return { ok: false, error: 'Investor success story not found' };

    await InvestorSuccessStory.findByIdAndUpdate(id, payload, { new: true });

    revalidateInvestorSuccessStoryPaths(id);
    return { ok: true, message: 'Investor success story updated successfully' };
  } catch (error) {
    return { ok: false, error: error?.message || 'Failed to update investor success story' };
  }
}

export async function deleteInvestorSuccessStory(id) {
  const session = await auth();
  if (!canManageInvestorSuccessStories(session)) return { ok: false, error: 'Unauthorized' };

  await dbConnect();
  await InvestorSuccessStory.findByIdAndDelete(id);
  revalidateInvestorSuccessStoryPaths(id);
  return { ok: true };
}
