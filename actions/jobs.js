'use server';

import dbConnect from '@/lib/db';
import Job from '@/models/Job';
import { auth } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

function canManageJobs(session) {
  return Boolean(session && ['Admin', 'Author', 'Manager'].includes(session.user?.role));
}

function slugify(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function sanitizeHtml(input) {
  let html = String(input || '');
  html = html.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '');
  html = html.replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, '');
  html = html.replace(/<(iframe|object|embed|meta|link)[^>]*?>[\s\S]*?<\/\1>/gi, '');
  html = html.replace(/<(iframe|object|embed|meta|link)[^>]*\/?>/gi, '');
  html = html.replace(/\son\w+=(["']).*?\1/gi, '');
  html = html.replace(/\son\w+=([^\s>]+)/gi, '');
  html = html.replace(/(href|src)\s*=\s*(['"])\s*javascript:[\s\S]*?\2/gi, '$1="#"');
  return html.trim();
}

function normalizeApplicationFormUrl(value) {
  const raw = String(value || '').trim();
  if (!raw) return { value: '' };
  const normalizedInput = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  let url;
  try {
    url = new URL(normalizedInput);
  } catch {
    return { error: 'Application form link must be a valid URL (or leave it empty)' };
  }

  if (!['http:', 'https:'].includes(url.protocol)) {
    return { error: 'Application form URL must start with http:// or https://' };
  }

  return { value: url.toString() };
}

function normalizeStatus(status) {
  const requested = String(status || '').toLowerCase() === 'published' ? 'published' : 'draft';
  const enumValues = Job?.schema?.path('status')?.enumValues || [];
  if (!enumValues.length) return requested;
  if (enumValues.includes(requested)) return requested;
  const matched = enumValues.find((value) => String(value || '').toLowerCase() === requested);
  return matched || enumValues[0];
}

async function makeUniqueSlug(baseSlug, excludeId = null) {
  const normalized = slugify(baseSlug) || `job-${Date.now()}`;
  let candidate = normalized;
  let n = 2;
  while (true) {
    const existing = await Job.findOne({
      slug: candidate,
      ...(excludeId ? { _id: { $ne: excludeId } } : {}),
    }).select('_id');
    if (!existing) return candidate;
    candidate = `${normalized}-${n++}`;
  }
}

function parseDocuments(jsonValue) {
  const parsed = (() => {
    try {
      return JSON.parse(String(jsonValue || '[]'));
    } catch {
      return [];
    }
  })();

  if (!Array.isArray(parsed)) return [];

  return parsed
    .map((doc) => ({
      name: String(doc?.name || '').trim(),
      url: String(doc?.url || '').trim(),
      size: Number(doc?.size || 0),
      uploadedAt: doc?.uploadedAt ? new Date(doc.uploadedAt) : new Date(),
    }))
    .filter((doc) => {
      if (!doc.name || !doc.url) return false;
      if (!/^https?:\/\//i.test(doc.url)) return false;
      if (!Number.isFinite(doc.size) || doc.size < 0) doc.size = 0;
      if (Number.isNaN(doc.uploadedAt.getTime())) doc.uploadedAt = new Date();
      return true;
    });
}

function applyJobPopulates(query) {
  if (Job?.schema?.path('createdBy')) {
    query = query.populate('createdBy', 'name');
  }
  return query;
}

export async function getJobs({ page = 1, limit = 10, status = '', search = '' } = {}) {
  await dbConnect();
  const query = {};
  if (status) query.status = normalizeStatus(status);
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { slug: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [jobs, total] = await Promise.all([
    applyJobPopulates(
      Job.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit))
    ),
    Job.countDocuments(query),
  ]);

  return {
    jobs: JSON.parse(JSON.stringify(jobs)),
    total,
    pages: Math.ceil(total / Number(limit)),
  };
}

export async function getJobById(id) {
  await dbConnect();
  const job = await applyJobPopulates(Job.findById(id));
  if (!job) return null;
  return JSON.parse(JSON.stringify(job));
}

export async function createJob(formData) {
  const session = await auth();
  if (!canManageJobs(session)) return { ok: false, error: 'Unauthorized' };

  await dbConnect();
  try {
    const title = String(formData.get('title') || '').trim();
    const description = sanitizeHtml(formData.get('description'));
    const location = String(formData.get('location') || '').trim();
    const employmentType = String(formData.get('employmentType') || '').trim();
    const experience = String(formData.get('experience') || '').trim();
    const requestedSlug = String(formData.get('slug') || '').trim();
    const slug = await makeUniqueSlug(requestedSlug || title);
    const status = normalizeStatus(formData.get('status'));
    const applicationFormUrlResult = normalizeApplicationFormUrl(formData.get('applicationFormUrl'));
    if (applicationFormUrlResult.error) return { ok: false, error: applicationFormUrlResult.error };
    const applicationFormUrl = applicationFormUrlResult.value;
    const publishDateRaw = String(formData.get('publishDate') || '').trim();
    const publishDate = publishDateRaw
      ? new Date(publishDateRaw)
      : (status === 'published' ? new Date() : null);
    const applicationDeadlineRaw = String(formData.get('applicationDeadline') || '').trim();
    const applicationDeadline = applicationDeadlineRaw ? new Date(applicationDeadlineRaw) : null;
    const documents = parseDocuments(formData.get('documentsJson'));

    if (!title) return { ok: false, error: 'Title is required' };
    if (!description) return { ok: false, error: 'Description is required' };

    await Job.create({
      title,
      slug,
      description,
      location,
      employmentType,
      experience,
      applicationDeadline,
      applicationFormUrl,
      documents,
      status,
      publishDate,
      createdBy: session.user.id,
    });

    revalidatePath('/admin/jobs');
    revalidatePath('/admin/jobs/new');
    return { ok: true, message: 'Job created successfully' };
  } catch (error) {
    if (error?.code === 11000 && String(error?.message || '').includes('slug')) {
      return { ok: false, error: 'Slug already exists. Try a different slug.' };
    }
    return { ok: false, error: error?.message || 'Failed to create job' };
  }
}

export async function updateJob(id, formData) {
  const session = await auth();
  if (!canManageJobs(session)) return { ok: false, error: 'Unauthorized' };

  await dbConnect();
  try {
    const job = await Job.findById(id);
    if (!job) return { ok: false, error: 'Job not found' };

    const title = String(formData.get('title') || '').trim();
    const description = sanitizeHtml(formData.get('description'));
    const location = String(formData.get('location') || '').trim();
    const employmentType = String(formData.get('employmentType') || '').trim();
    const experience = String(formData.get('experience') || '').trim();
    const requestedSlug = String(formData.get('slug') || '').trim();
    const slug = await makeUniqueSlug(requestedSlug || title, job._id);
    const status = normalizeStatus(formData.get('status'));
    const applicationFormUrlResult = normalizeApplicationFormUrl(formData.get('applicationFormUrl'));
    if (applicationFormUrlResult.error) return { ok: false, error: applicationFormUrlResult.error };
    const applicationFormUrl = applicationFormUrlResult.value;
    const publishDateRaw = String(formData.get('publishDate') || '').trim();
    const publishDate = publishDateRaw
      ? new Date(publishDateRaw)
      : (status === 'published' ? (job.publishDate || new Date()) : null);
    const applicationDeadlineRaw = String(formData.get('applicationDeadline') || '').trim();
    const applicationDeadline = applicationDeadlineRaw ? new Date(applicationDeadlineRaw) : null;
    const documents = parseDocuments(formData.get('documentsJson'));

    if (!title) return { ok: false, error: 'Title is required' };
    if (!description) return { ok: false, error: 'Description is required' };

    await Job.findByIdAndUpdate(
      id,
      {
        title,
        slug,
        description,
        location,
        employmentType,
        experience,
        applicationDeadline,
        applicationFormUrl,
        documents,
        status,
        publishDate,
      },
      { new: true }
    );

    revalidatePath('/admin/jobs');
    revalidatePath(`/admin/jobs/${id}/edit`);
    return { ok: true, message: 'Job updated successfully' };
  } catch (error) {
    if (error?.code === 11000 && String(error?.message || '').includes('slug')) {
      return { ok: false, error: 'Slug already exists. Try a different slug.' };
    }
    return { ok: false, error: error?.message || 'Failed to update job' };
  }
}

export async function deleteJob(id) {
  const session = await auth();
  if (!canManageJobs(session)) return { ok: false, error: 'Unauthorized' };

  await dbConnect();
  await Job.findByIdAndDelete(id);
  revalidatePath('/admin/jobs');
  return { ok: true };
}
