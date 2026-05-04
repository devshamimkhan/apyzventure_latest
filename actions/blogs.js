'use server';

import dbConnect from '@/lib/db';
import Blog from '@/models/Blog';
import BlogCategory from '@/models/BlogCategory';
import BlogTag from '@/models/BlogTag';
import { auth } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

function canManageBlogs(session) {
  return Boolean(session && ['Admin', 'Author', 'Manager'].includes(session.user?.role));
}

function slugify(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function normalizeTaxonomyName(value) {
  return String(value || '').trim().toLowerCase();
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

function asObjectIdArray(values) {
  return (values || []).map((v) => String(v || '').trim()).filter(Boolean);
}

async function makeUniqueSlug(baseSlug, excludeId = null) {
  const normalized = slugify(baseSlug) || `post-${Date.now()}`;
  let candidate = normalized;
  let n = 2;
  while (true) {
    const existing = await Blog.findOne({
      slug: candidate,
      ...(excludeId ? { _id: { $ne: excludeId } } : {}),
    }).select('_id');
    if (!existing) return candidate;
    candidate = `${normalized}-${n++}`;
  }
}

function applyBlogPopulates(query, mode = 'list') {
  const hasPath = (path) => Boolean(Blog?.schema?.path(path));
  if (hasPath('author')) {
    query = query.populate('author', 'name');
  }
  if (hasPath('categories')) {
    query = query.populate('categories', mode === 'detail' ? 'name slug' : 'name');
  }
  if (hasPath('tags')) {
    query = query.populate('tags', mode === 'detail' ? 'name slug' : 'name');
  }
  return query;
}

export async function getBlogs({ page = 1, limit = 10, status = '', search = '' } = {}) {
  await dbConnect();
  const query = {};
  if (status) query.status = status;
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { slug: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [blogs, total] = await Promise.all([
    applyBlogPopulates(
      Blog.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
      'list'
    ),
    Blog.countDocuments(query),
  ]);

  return {
    blogs: JSON.parse(JSON.stringify(blogs)),
    total,
    pages: Math.ceil(total / Number(limit)),
  };
}

export async function getBlogById(id) {
  await dbConnect();
  const blog = await applyBlogPopulates(Blog.findById(id), 'detail');
  if (!blog) return null;
  return JSON.parse(JSON.stringify(blog));
}

export async function getBlogTaxonomy() {
  await dbConnect();
  const [categories, tags] = await Promise.all([
    BlogCategory.find().sort({ name: 1 }),
    BlogTag.find().sort({ name: 1 }),
  ]);
  return {
    categories: JSON.parse(JSON.stringify(categories)),
    tags: JSON.parse(JSON.stringify(tags)),
  };
}

function normalizeStatus(status) {
  const requested = String(status || '').toLowerCase() === 'published' ? 'published' : 'draft';
  const enumValues = Blog?.schema?.path('status')?.enumValues || [];
  if (!enumValues.length) return requested;

  if (enumValues.includes(requested)) return requested;

  const matched = enumValues.find((value) => String(value || '').toLowerCase() === requested);
  return matched || enumValues[0];
}

export async function createBlog(formData) {
  const session = await auth();
  if (!canManageBlogs(session)) return { ok: false, error: 'Unauthorized' };

  await dbConnect();
  try {
    const title = String(formData.get('title') || '').trim();
    const content = sanitizeHtml(formData.get('content'));
    const requestedSlug = String(formData.get('slug') || '').trim();
    const slug = await makeUniqueSlug(requestedSlug || title);
    const status = normalizeStatus(formData.get('status'));
    const featuredImage = String(formData.get('featuredImage') || '').trim();
    const publishDateRaw = String(formData.get('publishDate') || '').trim();
    const publishDate = publishDateRaw ? new Date(publishDateRaw) : null;
    const categories = asObjectIdArray(formData.getAll('categories'));
    const tags = asObjectIdArray(formData.getAll('tags'));

    if (!title) return { ok: false, error: 'Title is required' };
    if (!content) return { ok: false, error: 'Content is required' };

    await Blog.create({
      title,
      slug,
      content,
      featuredImage,
      categories,
      tags,
      status,
      publishDate,
      author: session.user.id,
    });

    revalidatePath('/admin/blog');
    revalidatePath('/admin/blog/new');
    return { ok: true, message: 'Blog created successfully' };
  } catch (error) {
    if (error?.code === 11000 && String(error?.message || '').includes('slug')) {
      return { ok: false, error: 'Slug already exists. Try a different slug.' };
    }
    return { ok: false, error: error?.message || 'Failed to create blog' };
  }
}

export async function updateBlog(id, formData) {
  const session = await auth();
  if (!canManageBlogs(session)) return { ok: false, error: 'Unauthorized' };

  await dbConnect();
  try {
    const blog = await Blog.findById(id);
    if (!blog) return { ok: false, error: 'Blog not found' };

    const title = String(formData.get('title') || '').trim();
    const content = sanitizeHtml(formData.get('content'));
    const requestedSlug = String(formData.get('slug') || '').trim();
    const status = normalizeStatus(formData.get('status'));
    const featuredImage = String(formData.get('featuredImage') || '').trim();
    const publishDateRaw = String(formData.get('publishDate') || '').trim();
    const publishDate = publishDateRaw ? new Date(publishDateRaw) : null;
    const categories = asObjectIdArray(formData.getAll('categories'));
    const tags = asObjectIdArray(formData.getAll('tags'));

    if (!title) return { ok: false, error: 'Title is required' };
    if (!content) return { ok: false, error: 'Content is required' };

    const slug = await makeUniqueSlug(requestedSlug || title, blog._id);

    await Blog.findByIdAndUpdate(
      id,
      {
        title,
        slug,
        content,
        featuredImage,
        categories,
        tags,
        status,
        publishDate,
      },
      { new: true }
    );

    revalidatePath('/admin/blog');
    revalidatePath(`/admin/blog/${id}/edit`);
    return { ok: true, message: 'Blog updated successfully' };
  } catch (error) {
    if (error?.code === 11000 && String(error?.message || '').includes('slug')) {
      return { ok: false, error: 'Slug already exists. Try a different slug.' };
    }
    return { ok: false, error: error?.message || 'Failed to update blog' };
  }
}

export async function deleteBlog(id) {
  const session = await auth();
  if (!canManageBlogs(session)) return { ok: false, error: 'Unauthorized' };

  await dbConnect();
  await Blog.findByIdAndDelete(id);
  revalidatePath('/admin/blog');
  return { ok: true };
}

async function makeUniqueTaxonomySlug(Model, name, excludeId = null) {
  const base = slugify(name) || `item-${Date.now()}`;
  let candidate = base;
  let i = 2;
  while (true) {
    const existing = await Model.findOne({
      slug: candidate,
      ...(excludeId ? { _id: { $ne: excludeId } } : {}),
    }).select('_id');
    if (!existing) return candidate;
    candidate = `${base}-${i++}`;
  }
}

export async function createBlogCategory(name) {
  const session = await auth();
  if (!canManageBlogs(session)) return { ok: false, error: 'Unauthorized' };
  await dbConnect();
  try {
    const value = String(name || '').trim();
    const normalizedName = normalizeTaxonomyName(value);
    if (!value) return { ok: false, error: 'Category name is required' };
    const existing = await BlogCategory.findOne({ normalizedName }).select('_id');
    if (existing) return { ok: false, error: 'Category already exists' };
    const slug = await makeUniqueTaxonomySlug(BlogCategory, value);
    const row = await BlogCategory.create({ name: value, normalizedName, slug });
    revalidatePath('/admin/blog');
    return { ok: true, category: JSON.parse(JSON.stringify(row)) };
  } catch (error) {
    if (error?.code === 11000) return { ok: false, error: 'Category already exists' };
    return { ok: false, error: error?.message || 'Failed to create category' };
  }
}

export async function updateBlogCategory(id, name) {
  const session = await auth();
  if (!canManageBlogs(session)) return { ok: false, error: 'Unauthorized' };
  await dbConnect();
  try {
    const value = String(name || '').trim();
    const normalizedName = normalizeTaxonomyName(value);
    if (!value) return { ok: false, error: 'Category name is required' };
    const existing = await BlogCategory.findOne({ normalizedName, _id: { $ne: id } }).select('_id');
    if (existing) return { ok: false, error: 'Category already exists' };
    const slug = await makeUniqueTaxonomySlug(BlogCategory, value, id);
    const row = await BlogCategory.findByIdAndUpdate(id, { name: value, normalizedName, slug }, { new: true });
    if (!row) return { ok: false, error: 'Category not found' };
    revalidatePath('/admin/blog');
    return { ok: true, category: JSON.parse(JSON.stringify(row)) };
  } catch (error) {
    if (error?.code === 11000) return { ok: false, error: 'Category already exists' };
    return { ok: false, error: error?.message || 'Failed to update category' };
  }
}

export async function deleteBlogCategory(id) {
  const session = await auth();
  if (!canManageBlogs(session)) return { ok: false, error: 'Unauthorized' };
  await dbConnect();
  await BlogCategory.findByIdAndDelete(id);
  await Blog.updateMany({}, { $pull: { categories: id } });
  revalidatePath('/admin/blog');
  return { ok: true };
}

export async function createBlogTag(name) {
  const session = await auth();
  if (!canManageBlogs(session)) return { ok: false, error: 'Unauthorized' };
  await dbConnect();
  try {
    const value = String(name || '').trim();
    const normalizedName = normalizeTaxonomyName(value);
    if (!value) return { ok: false, error: 'Tag name is required' };
    const existing = await BlogTag.findOne({ normalizedName }).select('_id');
    if (existing) return { ok: false, error: 'Tag already exists' };
    const slug = await makeUniqueTaxonomySlug(BlogTag, value);
    const row = await BlogTag.create({ name: value, normalizedName, slug });
    revalidatePath('/admin/blog');
    return { ok: true, tag: JSON.parse(JSON.stringify(row)) };
  } catch (error) {
    if (error?.code === 11000) return { ok: false, error: 'Tag already exists' };
    return { ok: false, error: error?.message || 'Failed to create tag' };
  }
}

export async function updateBlogTag(id, name) {
  const session = await auth();
  if (!canManageBlogs(session)) return { ok: false, error: 'Unauthorized' };
  await dbConnect();
  try {
    const value = String(name || '').trim();
    const normalizedName = normalizeTaxonomyName(value);
    if (!value) return { ok: false, error: 'Tag name is required' };
    const existing = await BlogTag.findOne({ normalizedName, _id: { $ne: id } }).select('_id');
    if (existing) return { ok: false, error: 'Tag already exists' };
    const slug = await makeUniqueTaxonomySlug(BlogTag, value, id);
    const row = await BlogTag.findByIdAndUpdate(id, { name: value, normalizedName, slug }, { new: true });
    if (!row) return { ok: false, error: 'Tag not found' };
    revalidatePath('/admin/blog');
    return { ok: true, tag: JSON.parse(JSON.stringify(row)) };
  } catch (error) {
    if (error?.code === 11000) return { ok: false, error: 'Tag already exists' };
    return { ok: false, error: error?.message || 'Failed to update tag' };
  }
}

export async function deleteBlogTag(id) {
  const session = await auth();
  if (!canManageBlogs(session)) return { ok: false, error: 'Unauthorized' };
  await dbConnect();
  await BlogTag.findByIdAndDelete(id);
  await Blog.updateMany({}, { $pull: { tags: id } });
  revalidatePath('/admin/blog');
  return { ok: true };
}
