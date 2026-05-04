import { notFound } from 'next/navigation';
import { getBlogById, getBlogTaxonomy } from '@/actions/blogs';
import BlogEditorClient from '@/components/BlogEditorClient';

export default async function EditBlogPage({ params }) {
  const { id } = await params;
  const [blog, taxonomy] = await Promise.all([
    getBlogById(id),
    getBlogTaxonomy(),
  ]);

  if (!blog) notFound();

  return (
    <BlogEditorClient
      mode="edit"
      blog={blog}
      initialCategories={taxonomy.categories}
      initialTags={taxonomy.tags}
    />
  );
}
