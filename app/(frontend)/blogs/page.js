import dbConnect from '@/lib/db';
import CMSPage from '@/models/CMSPage';
import Blog from '@/models/Blog';
import BlogCategory from '@/models/BlogCategory';
import '@/models/BlogCategory';
import '@/models/BlogTag';
import '@/models/User';
import BlogListPage from '@/components/blog/BlogListPage';
import { normalizeHomePageContent } from '@/lib/home-page-content';

const PAGE_SIZE = 9;

function toPlain(value) {
  return JSON.parse(JSON.stringify(value));
}

function normalizeBlogFilters(searchParams = {}) {
  const category = String(searchParams.category || 'all').trim().toLowerCase() || 'all';
  const search = String(searchParams.search || '').trim();
  const page = Math.max(1, Number.parseInt(String(searchParams.page || '1'), 10) || 1);
  return { category, search, page };
}

async function getCategoryButtons() {
  const categoryIds = await Blog.distinct('categories', { status: 'published' });
  const categories = await BlogCategory.find({ _id: { $in: categoryIds } })
    .select('name slug')
    .sort({ name: 1 })
    .lean();

  return [{ key: 'all', label: 'All Posts' }, ...categories.map((category) => ({ key: category.slug, label: category.name }))];
}

async function getBlogs(filters) {
  const query = { status: 'published' };

  if (filters.category !== 'all') {
    const category = await BlogCategory.findOne({ slug: filters.category }).select('_id').lean();
    query.categories = category?._id || null;
  }

  if (filters.search) {
    query.$or = [
      { title: { $regex: filters.search, $options: 'i' } },
      { content: { $regex: filters.search, $options: 'i' } },
    ];
  }

  const [blogs, totalCount] = await Promise.all([
    Blog.find(query)
      .sort({ publishDate: -1, createdAt: -1 })
      .populate('categories', 'name slug')
      .populate('author', 'name')
      .skip((filters.page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE),
    Blog.countDocuments(query),
  ]);

  return { blogs: toPlain(blogs), totalCount };
}

async function getNewsletterContent() {
  const page = await CMSPage.findOne({ pageKey: 'home' }).select('content').lean();
  return normalizeHomePageContent(page?.content).newsletter;
}

export default async function BlogsRoute({ searchParams }) {
  await dbConnect();
  const filters = normalizeBlogFilters(await searchParams);
  const [{ blogs, totalCount }, newsletter, categoryButtons] = await Promise.all([
    getBlogs(filters),
    getNewsletterContent(),
    getCategoryButtons(),
  ]);

  return (
    <BlogListPage
      blogs={blogs}
      newsletter={newsletter}
      filters={filters}
      totalCount={totalCount}
      categoryButtons={categoryButtons}
    />
  );
}
