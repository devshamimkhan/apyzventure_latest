import { getBlogTaxonomy } from '@/actions/blogs';
import BlogEditorClient from '@/components/BlogEditorClient';

export default async function NewBlogPage() {
  const { categories, tags } = await getBlogTaxonomy();
  return <BlogEditorClient mode="create" initialCategories={categories} initialTags={tags} />;
}
