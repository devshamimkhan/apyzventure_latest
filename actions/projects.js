'use server';

import dbConnect from '@/lib/db';
import Project from '@/models/Project';
import { auth } from '@/lib/auth';
import { validateExpectedProfitPercent } from '@/lib/profit-percent';
import { revalidatePath } from 'next/cache';

function canManageProjects(session) {
  return Boolean(session && ['Admin', 'Manager', 'Author'].includes(session.user?.role));
}

function generateSlug(title) {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Date.now();
}

export async function getProjects({ search = '', type = '', status = '', page = 1, limit = 10 } = {}) {
  await dbConnect();
  const query = {};
  if (search) query.title = { $regex: search, $options: 'i' };
  if (type) query.projectType = type;
  if (status) query.status = status;
  const skip = (page - 1) * limit;
  const [projects, total] = await Promise.all([
    Project.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('createdBy', 'name'),
    Project.countDocuments(query),
  ]);
  return { projects: JSON.parse(JSON.stringify(projects)), total, pages: Math.ceil(total / limit) };
}

export async function getProject(id) {
  await dbConnect();
  const project = await Project.findById(id).populate('createdBy', 'name');
  if (!project) return null;
  return JSON.parse(JSON.stringify(project));
}

export async function createProject(formData) {
  const session = await auth();
  if (!canManageProjects(session)) {
    return { error: 'Unauthorized' };
  }
  await dbConnect();
  const rawFaq = formData.get('faq');
  let faq = [];
  try { faq = JSON.parse(rawFaq || '[]'); } catch {}
  const gallery = formData.getAll('gallery').filter(Boolean);
  const projectType = String(formData.get('projectType') || '');
  const isMaturityOnlyType = projectType === 'Mudaraba' || projectType === 'Musharaka';
  let profitPercent = null;
  if (!isMaturityOnlyType) {
    const parsed = validateExpectedProfitPercent(formData.get('profitPercent'));
    if (!parsed.ok) return { error: parsed.error };
    profitPercent = parsed.value;
  }
  try {
    const project = await Project.create({
      title: formData.get('title'),
      slug: generateSlug(formData.get('title')),
      description: formData.get('description'),
      longDescription: formData.get('longDescription'),
      projectType,
      duration: Number(formData.get('duration')),
      profitPercent,
      profitDisbursementCycle: isMaturityOnlyType ? 'At maturity' : formData.get('profitDisbursementCycle'),
      investmentDisbursementCycle: isMaturityOnlyType ? 'At maturity' : formData.get('investmentDisbursementCycle'),
      targetAmount: Number(formData.get('targetAmount')),
      minInvestment: Number(formData.get('minInvestment')),
      thumbnail: formData.get('thumbnail') || '',
      gallery,
      videoUrl: formData.get('videoUrl') || '',
      pdf: formData.get('pdf') || '',
      faq,
      status: formData.get('status') || 'Draft',
      createdBy: session.user.id,
    });
    revalidatePath('/admin/projects');
    return { success: true, id: project._id.toString() };
  } catch (err) {
    return { error: err.message };
  }
}

export async function updateProject(id, formData) {
  const session = await auth();
  if (!canManageProjects(session)) {
    return { error: 'Unauthorized' };
  }
  await dbConnect();
  const rawFaq = formData.get('faq');
  let faq = [];
  try { faq = JSON.parse(rawFaq || '[]'); } catch {}
  const gallery = formData.getAll('gallery').filter(Boolean);
  const projectType = String(formData.get('projectType') || '');
  const isMaturityOnlyType = projectType === 'Mudaraba' || projectType === 'Musharaka';
  let profitPercent = null;
  if (!isMaturityOnlyType) {
    const parsed = validateExpectedProfitPercent(formData.get('profitPercent'));
    if (!parsed.ok) return { error: parsed.error };
    profitPercent = parsed.value;
  }
  try {
    await Project.findByIdAndUpdate(id, {
      title: formData.get('title'),
      description: formData.get('description'),
      longDescription: formData.get('longDescription'),
      projectType,
      duration: Number(formData.get('duration')),
      profitPercent,
      profitDisbursementCycle: isMaturityOnlyType ? 'At maturity' : formData.get('profitDisbursementCycle'),
      investmentDisbursementCycle: isMaturityOnlyType ? 'At maturity' : formData.get('investmentDisbursementCycle'),
      targetAmount: Number(formData.get('targetAmount')),
      minInvestment: Number(formData.get('minInvestment')),
      thumbnail: formData.get('thumbnail') || '',
      gallery,
      videoUrl: formData.get('videoUrl') || '',
      pdf: formData.get('pdf') || '',
      faq,
      status: formData.get('status'),
    });
    revalidatePath('/admin/projects');
    revalidatePath(`/admin/projects/${id}/edit`);
    return { success: true };
  } catch (err) {
    return { error: err.message };
  }
}

export async function deleteProject(id) {
  const session = await auth();
  if (!canManageProjects(session)) return { error: 'Unauthorized' };
  await dbConnect();
  await Project.findByIdAndDelete(id);
  revalidatePath('/admin/projects');
  return { success: true };
}
