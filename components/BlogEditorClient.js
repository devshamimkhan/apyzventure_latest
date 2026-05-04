'use client';

import { useMemo, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Icon from '@/components/Icon';
import RichTextQuill from '@/components/RichTextQuill';
import MediaPickerModal from '@/components/media/MediaPickerModal';
import {
  createBlog,
  updateBlog,
  createBlogCategory,
  updateBlogCategory,
  deleteBlogCategory,
  createBlogTag,
  updateBlogTag,
  deleteBlogTag,
} from '@/actions/blogs';
import toast from 'react-hot-toast';

function slugify(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function toDatetimeLocal(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function SectionCard({ title, children }) {
  return (
    <div className="meta-box">
      <h3 className="meta-title">{title}</h3>
      {children}
    </div>
  );
}

export default function BlogEditorClient({
  mode = 'create',
  blog = null,
  initialCategories = [],
  initialTags = [],
}) {
  const router = useRouter();
  const formRef = useRef(null);
  const [isPending, startTransition] = useTransition();
  const initialStatus = String(blog?.status || 'draft').toLowerCase() === 'published' ? 'published' : 'draft';

  const [title, setTitle] = useState(blog?.title || '');
  const [slug, setSlug] = useState(blog?.slug || '');
  const [slugTouched, setSlugTouched] = useState(Boolean(blog?.slug));
  const [status, setStatus] = useState(initialStatus);
  const [featuredImage, setFeaturedImage] = useState(blog?.featuredImage || '');
  const [showLibrary, setShowLibrary] = useState(false);

  const [categories, setCategories] = useState(initialCategories);
  const [tags, setTags] = useState(initialTags);
  const [categorySearch, setCategorySearch] = useState('');
  const [tagSearch, setTagSearch] = useState('');

  const [selectedCategories, setSelectedCategories] = useState(
    (blog?.categories || []).map((x) => String(x._id || x))
  );
  const [selectedTags, setSelectedTags] = useState(
    (blog?.tags || []).map((x) => String(x._id || x))
  );

  const computedSlug = useMemo(() => (slugTouched ? slug : slugify(title)), [slugTouched, slug, title]);
  const filteredCategories = useMemo(() => {
    const q = categorySearch.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter((cat) => String(cat.name || '').toLowerCase().includes(q));
  }, [categories, categorySearch]);
  const filteredTags = useMemo(() => {
    const q = tagSearch.trim().toLowerCase();
    if (!q) return tags;
    return tags.filter((tag) => String(tag.name || '').toLowerCase().includes(q));
  }, [tags, tagSearch]);

  function toggleFromArray(arr, value) {
    const val = String(value);
    return arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val];
  }

  function submitWithStatus(nextStatus) {
    const formData = new FormData(formRef.current);
    formData.set('status', nextStatus);
    formData.set('slug', computedSlug);
    formData.set('featuredImage', featuredImage);
    for (const id of selectedCategories) formData.append('categories', id);
    for (const id of selectedTags) formData.append('tags', id);

    startTransition(async () => {
      const result = mode === 'edit'
        ? await updateBlog(blog._id, formData)
        : await createBlog(formData);

      if (!result?.ok) {
        toast.error(result?.error || 'Failed to save post');
        return;
      }
      toast.success(result?.message || 'Saved');
      router.push('/admin/blog');
    });
  }

  function handleCreateCategory() {
    const name = prompt('Category name');
    if (!name) return;
    startTransition(async () => {
      const res = await createBlogCategory(name);
      if (!res?.ok) return toast.error(res?.error || 'Failed to create category');
      setCategories((prev) => [...prev, res.category].sort((a, b) => a.name.localeCompare(b.name)));
      setSelectedCategories((prev) => [...new Set([...prev, String(res.category._id)])]);
      toast.success('Category created');
    });
  }

  function handleEditCategory(category) {
    const name = prompt('Update category name', category.name);
    if (!name) return;
    startTransition(async () => {
      const res = await updateBlogCategory(category._id, name);
      if (!res?.ok) return toast.error(res?.error || 'Failed to update category');
      setCategories((prev) => prev.map((x) => (String(x._id) === String(category._id) ? res.category : x)));
      toast.success('Category updated');
    });
  }

  function handleDeleteCategory(category) {
    if (!confirm(`Delete category "${category.name}"?`)) return;
    startTransition(async () => {
      const res = await deleteBlogCategory(category._id);
      if (!res?.ok) return toast.error(res?.error || 'Failed to delete category');
      setCategories((prev) => prev.filter((x) => String(x._id) !== String(category._id)));
      setSelectedCategories((prev) => prev.filter((id) => id !== String(category._id)));
      toast.success('Category deleted');
    });
  }

  function handleCreateTag() {
    const name = prompt('Tag name');
    if (!name) return;
    startTransition(async () => {
      const res = await createBlogTag(name);
      if (!res?.ok) return toast.error(res?.error || 'Failed to create tag');
      setTags((prev) => [...prev, res.tag].sort((a, b) => a.name.localeCompare(b.name)));
      setSelectedTags((prev) => [...new Set([...prev, String(res.tag._id)])]);
      toast.success('Tag created');
    });
  }

  function handleEditTag(tag) {
    const name = prompt('Update tag name', tag.name);
    if (!name) return;
    startTransition(async () => {
      const res = await updateBlogTag(tag._id, name);
      if (!res?.ok) return toast.error(res?.error || 'Failed to update tag');
      setTags((prev) => prev.map((x) => (String(x._id) === String(tag._id) ? res.tag : x)));
      toast.success('Tag updated');
    });
  }

  function handleDeleteTag(tag) {
    if (!confirm(`Delete tag "${tag.name}"?`)) return;
    startTransition(async () => {
      const res = await deleteBlogTag(tag._id);
      if (!res?.ok) return toast.error(res?.error || 'Failed to delete tag');
      setTags((prev) => prev.filter((x) => String(x._id) !== String(tag._id)));
      setSelectedTags((prev) => prev.filter((id) => id !== String(tag._id)));
      toast.success('Tag deleted');
    });
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-[#103456]">{mode === 'edit' ? 'Edit Post' : 'Add New Post'}</h1>
        <button type="button" onClick={() => router.push('/admin/blog')} className="btn-outline">
          <Icon className="fas fa-arrow-left"></Icon> Back
        </button>
      </div>

      <form ref={formRef} onSubmit={(e) => e.preventDefault()}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="meta-box">
              <label className="block text-xs text-blue-500 mb-1">Blog Title *</label>
              <input
                name="title"
                required
                className="title-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter title"
              />

              <div className="mt-3">
                <label className="block text-xs text-blue-500 mb-1">Slug</label>
                <div className="flex gap-2">
                  <input
                    name="slug"
                    className="form-input"
                    value={computedSlug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setSlug(slugify(e.target.value));
                    }}
                    placeholder="post-slug"
                  />
                  <button
                    type="button"
                    className="btn-outline whitespace-nowrap"
                    onClick={() => {
                      setSlugTouched(false);
                      setSlug('');
                    }}
                  >
                    Regenerate
                  </button>
                </div>
              </div>
            </div>

            <div className="meta-box !p-0 overflow-hidden">
              <div className="px-6 pt-4 pb-1 border-b border-blue-100">
                <span className="meta-title" style={{ borderBottom: 'none', paddingBottom: 0 }}>Content *</span>
              </div>
              <div className="p-4">
                <RichTextQuill
                  name="content"
                  placeholder="Write your post content..."
                  defaultValue={blog?.content || ''}
                />
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <SectionCard title="Publish">
              <div className="space-y-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Status:</span>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="font-medium text-blue-600 bg-blue-50 px-3 py-1 rounded-full text-xs border-0 cursor-pointer"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Visibility:</span>
                  <span>Public <Icon className="fas fa-chevron-down ml-1 text-xs"></Icon></span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Publish:</span>
                  <span>Immediately <Icon className="fas fa-chevron-down ml-1 text-xs"></Icon></span>
                </div>
                <button
                  type="button"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-xl flex items-center justify-center gap-2 text-sm font-medium mt-3 transition"
                  disabled={isPending}
                  onClick={() => submitWithStatus('published')}
                >
                  <Icon className="fas fa-cloud-upload-alt"></Icon> {isPending ? 'Publishing...' : 'Publish Blog'}
                </button>
                <button
                  type="button"
                  className="w-full border border-blue-300 hover:bg-blue-50 py-2.5 rounded-xl flex items-center justify-center gap-2 text-sm font-medium transition"
                  disabled={isPending}
                  onClick={() => submitWithStatus('draft')}
                >
                  <Icon className="fas fa-save"></Icon> Save Draft
                </button>
              </div>
            </SectionCard>
            <SectionCard title="Featured Image">
              <input type="hidden" name="featuredImage" value={featuredImage} />
              <label className="block text-xs text-blue-500 mb-2">Blog Thumbnail</label>
              <div
                onClick={() => setShowLibrary(true)}
                className="border-2 border-dashed border-blue-300 rounded-xl p-5 text-center bg-blue-50/30 cursor-pointer hover:bg-blue-50 transition"
              >
                {featuredImage ? (
                  <>
                    <img src={featuredImage} alt="" className="h-28 object-cover mx-auto rounded-lg mb-2" />
                    <p className="text-xs text-green-600 font-medium">File uploaded</p>
                    <p className="text-[10px] text-blue-400 mt-1 break-all">{featuredImage.split('/').pop()}</p>
                  </>
                ) : (
                  <>
                    <Icon className="fas fa-cloud-upload-alt text-xl text-blue-400 mx-auto mb-1 block"></Icon>
                    <p className="text-sm text-blue-500">Click to upload</p>
                    <p className="text-xs text-gray-400 mt-1">JPG, PNG, GIF up to 50MB</p>
                  </>
                )}
              </div>
              {featuredImage && (
                <button
                  type="button"
                  className="btn-outline text-red-600 border-red-200 hover:bg-red-50 mt-3"
                  onClick={() => setFeaturedImage('')}
                >
                  Remove
                </button>
              )}
            </SectionCard>

            <SectionCard title="Categories">
              <input
                type="text"
                className="form-input mb-3"
                value={categorySearch}
                onChange={(e) => setCategorySearch(e.target.value)}
                placeholder="Search categories..."
              />
              <div className="space-y-2 max-h-48 overflow-auto border border-blue-100 rounded-xl p-3">
                {categories.length === 0 && <p className="text-sm text-gray-400">No categories</p>}
                {categories.length > 0 && filteredCategories.length === 0 && (
                  <p className="text-sm text-gray-400">No categories match your search</p>
                )}
                {filteredCategories.map((cat) => (
                  <div key={cat._id} className="flex items-center justify-between gap-2">
                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={selectedCategories.includes(String(cat._id))}
                        onChange={() => setSelectedCategories((prev) => toggleFromArray(prev, cat._id))}
                      />
                      {cat.name}
                    </label>
                    <div className="flex items-center gap-1">
                      <button type="button" className="text-blue-500 hover:text-blue-700" onClick={() => handleEditCategory(cat)}><Icon className="fas fa-edit" /></button>
                      <button type="button" className="text-red-500 hover:text-red-700" onClick={() => handleDeleteCategory(cat)}><Icon className="fas fa-trash" /></button>
                    </div>
                  </div>
                ))}
              </div>
              <button type="button" className="btn-outline mt-3" onClick={handleCreateCategory}>
                <Icon className="fas fa-plus"></Icon> Add Category
              </button>
            </SectionCard>

            <SectionCard title="Tags">
              <div className="flex flex-wrap gap-2 mb-3">
                {selectedTags.map((id) => {
                  const tag = tags.find((x) => String(x._id) === String(id));
                  if (!tag) return null;
                  return (
                    <span key={id} className="inline-flex items-center gap-2 text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                      {tag.name}
                      <button type="button" onClick={() => setSelectedTags((prev) => prev.filter((x) => x !== id))}>
                        <Icon className="fas fa-times" />
                      </button>
                    </span>
                  );
                })}
              </div>
              <input
                type="text"
                className="form-input mb-3"
                value={tagSearch}
                onChange={(e) => setTagSearch(e.target.value)}
                placeholder="Search tags..."
              />
              <div className="space-y-2 max-h-40 overflow-auto border border-blue-100 rounded-xl p-3">
                {tags.length === 0 && <p className="text-sm text-gray-400">No tags</p>}
                {tags.length > 0 && filteredTags.length === 0 && (
                  <p className="text-sm text-gray-400">No tags match your search</p>
                )}
                {filteredTags.map((tag) => (
                  <div key={tag._id} className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      className={`text-sm text-left ${selectedTags.includes(String(tag._id)) ? 'text-blue-700 font-medium' : 'text-gray-700'}`}
                      onClick={() => setSelectedTags((prev) => toggleFromArray(prev, tag._id))}
                    >
                      {tag.name}
                    </button>
                    <div className="flex items-center gap-1">
                      <button type="button" className="text-blue-500 hover:text-blue-700" onClick={() => handleEditTag(tag)}><Icon className="fas fa-edit" /></button>
                      <button type="button" className="text-red-500 hover:text-red-700" onClick={() => handleDeleteTag(tag)}><Icon className="fas fa-trash" /></button>
                    </div>
                  </div>
                ))}
              </div>
              <button type="button" className="btn-outline mt-3" onClick={handleCreateTag}>
                <Icon className="fas fa-plus"></Icon> Add Tag
              </button>
            </SectionCard>


          </div>
        </div>
      </form>

      <MediaPickerModal
        open={showLibrary}
        mediaType="image"
        currentUrl={featuredImage}
        onClose={() => setShowLibrary(false)}
        onSelect={(item) => setFeaturedImage(item.url)}
      />

      <style>{`
        .title-input { width: 100%; padding: 0.6rem 1rem; border-radius: 0.75rem; border: 1px solid #d7e6ff; background: white; font-size: 1rem; outline: none; transition: border-color 0.15s, box-shadow 0.15s; }
        .title-input:focus { border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59,130,246,0.1); }
      `}</style>
    </div>
  );
}
