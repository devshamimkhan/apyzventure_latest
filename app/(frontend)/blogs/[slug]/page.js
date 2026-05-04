import { notFound } from 'next/navigation';

import dbConnect from '@/lib/db';
import CMSPage from '@/models/CMSPage';
import Blog from '@/models/Blog';
import '@/models/BlogCategory';
import '@/models/BlogTag';
import '@/models/User';
import BlogDetailPage from '@/components/blog/BlogDetailPage';
import { normalizeHomePageContent } from '@/lib/home-page-content';

function toPlain(value) {
  return JSON.parse(JSON.stringify(value));
}

async function getNewsletterContent() {
  const page = await CMSPage.findOne({ pageKey: 'home' }).select('content').lean();
  return normalizeHomePageContent(page?.content).newsletter;
}

export default async function BlogDetailRoute({ params }) {
  await dbConnect();
  const { slug } = await params;

  const postDoc = await Blog.findOne({ slug, status: 'published' })
    .populate('categories', 'name slug')
    .populate('author', 'name')
    .lean();

  if (!postDoc) notFound();

  const post = toPlain(postDoc);

  const relatedQuery = post.categories?.length
    ? { _id: { $ne: post._id }, status: 'published', categories: { $in: post.categories.map((item) => item._id) } }
    : { _id: { $ne: post._id }, status: 'published' };

  const [relatedDocs, newsletter] = await Promise.all([
    Blog.find(relatedQuery)
      .sort({ publishDate: -1, createdAt: -1 })
      .limit(3)
      .populate('categories', 'name slug')
      .lean(),
    getNewsletterContent(),
  ]);

  const relatedPosts = toPlain(relatedDocs);
  const absoluteUrl = `/blog/${post.slug}`;

  return <BlogDetailPage post={post} relatedPosts={relatedPosts} newsletter={newsletter} absoluteUrl={absoluteUrl} />;
}
