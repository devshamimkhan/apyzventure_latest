'use server';

import dbConnect from '@/lib/db';
import Blog from '@/models/Blog';
import Job from '@/models/Job';
import CMSPage from '@/models/CMSPage';
import { auth } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

function slug(title) {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Date.now();
}

// ─── BLOG ─────────────────────────────────────────────────────────────────────

export async function getBlogs({ page = 1, limit = 10, status = '' } = {}) {
  await dbConnect();
  const query = {};
  if (status) query.status = status;
  const skip = (page - 1) * limit;
  const [blogs, total] = await Promise.all([
    Blog.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('author', 'name'),
    Blog.countDocuments(query),
  ]);
  return { blogs: JSON.parse(JSON.stringify(blogs)), total, pages: Math.ceil(total / limit) };
}

export async function getBlog(id) {
  await dbConnect();
  const blog = await Blog.findById(id).populate('author', 'name');
  return blog ? JSON.parse(JSON.stringify(blog)) : null;
}

export async function saveBlog(id, formData) {
  const session = await auth();
  if (!session || !['Admin', 'Author'].includes(session.user.role)) return { error: 'Unauthorized' };
  await dbConnect();
  const statusEnum = Blog?.schema?.path('status')?.enumValues || [];
  const requestedStatus = String(formData.get('status') || '').toLowerCase() === 'published' ? 'published' : 'draft';
  const status = statusEnum.includes(requestedStatus)
    ? requestedStatus
    : (statusEnum.find((v) => String(v || '').toLowerCase() === requestedStatus) || requestedStatus);

  const data = {
    title: formData.get('title'),
    description: formData.get('description'),
    content: formData.get('content'),
    featuredImage: formData.get('featuredImage') || '',
    seoTitle: formData.get('seoTitle') || '',
    seoDescription: formData.get('seoDescription') || '',
    status,
    author: session.user.id,
  };
  if (id) {
    await Blog.findByIdAndUpdate(id, data);
  } else {
    data.slug = slug(formData.get('title'));
    await Blog.create(data);
  }
  revalidatePath('/admin/blog');
  return { success: true };
}

export async function deleteBlog(id) {
  const session = await auth();
  if (!session || !['Admin', 'Author'].includes(session.user.role)) return { error: 'Unauthorized' };
  await dbConnect();
  await Blog.findByIdAndDelete(id);
  revalidatePath('/admin/blog');
  return { success: true };
}

// ─── JOBS ─────────────────────────────────────────────────────────────────────

export async function getJobs({ page = 1, limit = 10 } = {}) {
  await dbConnect();
  const skip = (page - 1) * limit;
  const [jobs, total] = await Promise.all([
    Job.find().sort({ createdAt: -1 }).skip(skip).limit(limit).populate('createdBy', 'name'),
    Job.countDocuments(),
  ]);
  return { jobs: JSON.parse(JSON.stringify(jobs)), total, pages: Math.ceil(total / limit) };
}

export async function getJob(id) {
  await dbConnect();
  const job = await Job.findById(id).populate('createdBy', 'name');
  return job ? JSON.parse(JSON.stringify(job)) : null;
}

export async function saveJob(id, formData) {
  const session = await auth();
  if (!session || !['Admin', 'Author'].includes(session.user.role)) return { error: 'Unauthorized' };
  await dbConnect();
  const data = {
    title: formData.get('title'),
    description: formData.get('description'),
    deadline: formData.get('deadline') ? new Date(formData.get('deadline')) : null,
    status: formData.get('status') || 'Open',
    createdBy: session.user.id,
  };
  if (id) {
    await Job.findByIdAndUpdate(id, data);
  } else {
    await Job.create(data);
  }
  revalidatePath('/admin/jobs');
  return { success: true };
}

export async function deleteJob(id) {
  const session = await auth();
  if (!session || !['Admin', 'Author'].includes(session.user.role)) return { error: 'Unauthorized' };
  await dbConnect();
  await Job.findByIdAndDelete(id);
  revalidatePath('/admin/jobs');
  return { success: true };
}

// ─── CMS ─────────────────────────────────────────────────────────────────────

export async function getCMSPages() {
  await dbConnect();
  const pages = await CMSPage.find().sort({ pageKey: 1 });
  return JSON.parse(JSON.stringify(pages));
}

export async function getCMSPage(pageKey) {
  await dbConnect();
  const page = await CMSPage.findOne({ pageKey });
  return page ? JSON.parse(JSON.stringify(page)) : null;
}

export async function saveCMSPage(formData) {
  const session = await auth();
  if (!session || !['Admin', 'Manager', 'Author'].includes(session.user.role)) return { error: 'Unauthorized' };
  await dbConnect();
  const pageKey = formData.get('pageKey');
  await CMSPage.findOneAndUpdate(
    { pageKey },
    {
      title: formData.get('title'),
      content: formData.get('content'),
      status: formData.get('status') || 'Published',
      updatedBy: session.user.id,
    },
    { upsert: true, new: true }
  );
  revalidatePath('/admin/cms');
  if (pageKey === 'home') {
    revalidatePath('/');
    revalidatePath('/home');
    revalidatePath('/(frontend)', 'layout');
  }
  if (pageKey === 'footer') {
    revalidatePath('/');
    revalidatePath('/(frontend)', 'layout');
  }
  if (pageKey === 'contact') {
    revalidatePath('/contact');
    revalidatePath('/contact-us');
  }
  if (pageKey === 'about') {
    revalidatePath('/about');
    revalidatePath('/about-us');
  }
  if (pageKey === 'career') {
    revalidatePath('/career');
  }
  if (pageKey === 'business') {
    revalidatePath('/business');
  }
  return { success: true };
}
