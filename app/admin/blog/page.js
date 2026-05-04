import { getBlogs } from '@/actions/blogs';
import BlogClient from '@/components/BlogClient';

export default async function BlogPage({ searchParams }) {
  const params = await searchParams;
  const { blogs, total } = await getBlogs({ page: Number(params.page || 1) });
  return <BlogClient blogs={blogs} total={total} />;
}
