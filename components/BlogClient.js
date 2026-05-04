'use client';
import Icon from '@/components/Icon';
import { useState, useTransition } from 'react';
import { deleteBlog } from '@/actions/blogs';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function BlogClient({ blogs, total }) {
  const [isPending, startTransition] = useTransition();
  const [rows, setRows] = useState(blogs || []);
  const [count, setCount] = useState(Number(total) || 0);

  function handleDelete(id) {
    if (!confirm('Delete this post?')) return;
    startTransition(async () => {
      const res = await deleteBlog(id);
      if (!res?.ok) {
        toast.error(res?.error || 'Delete failed');
        return;
      }
      setRows((prev) => prev.filter((b) => String(b._id) !== String(id)));
      setCount((prev) => Math.max(0, Number(prev || 0) - 1));
      toast.success('Post deleted');
    });
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-[#103456]">Blog Posts</h1>
        <Link href="/admin/blog/new" className="btn-primary">
          <Icon className="fas fa-plus"></Icon> Add New Post
        </Link>
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead><tr><th>Title</th><th>Slug</th><th>Status</th><th>Author</th><th>Date</th><th>Actions</th></tr></thead>
            <tbody>
              {rows.length === 0 && <tr><td colSpan={6} className="text-center text-gray-400 py-8">No posts yet</td></tr>}
              {rows.map((b) => {
                const normalizedStatus = String(b.status || '').toLowerCase();
                return (
                <tr key={b._id}>
                  <td className="font-medium">{b.title}</td>
                  <td>{b.slug}</td>
                  <td><span className={`badge badge-${normalizedStatus}`}>{normalizedStatus === 'published' ? 'Published' : 'Draft'}</span></td>
                  <td>{b.author?.name || '-'}</td>
                  <td>{new Date(b.createdAt).toLocaleDateString()}</td>
                  <td>
                    <div className="flex gap-1">
                      <Link href={`/admin/blog/${b._id}/edit`} className="action-btn action-edit"><Icon className="fas fa-edit"></Icon></Link>
                      <button onClick={() => handleDelete(b._id)} disabled={isPending} className="action-btn action-delete"><Icon className="fas fa-trash"></Icon></button>
                    </div>
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="px-6 py-4 border-t border-blue-100">
          <span className="text-sm text-gray-500">Total: {count} posts</span>
        </div>
      </div>
    </div>
  );
}
