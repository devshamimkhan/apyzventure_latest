'use client';

import Link from 'next/link';
import { useState, useTransition } from 'react';
import toast from 'react-hot-toast';

import { deleteInvestorSuccessStory } from '@/actions/investor-success-stories';
import Icon from '@/components/Icon';

function truncate(value, max = 90) {
  const text = String(value || '').trim();
  if (text.length <= max) return text;
  return `${text.slice(0, max).trim()}...`;
}

export default function InvestorSuccessStoriesClient({ stories, total }) {
  const [isPending, startTransition] = useTransition();
  const [rows, setRows] = useState(stories || []);
  const [count, setCount] = useState(Number(total) || 0);

  function handleDelete(id) {
    if (!confirm('Delete this investor success story?')) return;

    startTransition(async () => {
      const result = await deleteInvestorSuccessStory(id);
      if (!result?.ok) {
        toast.error(result?.error || 'Delete failed');
        return;
      }

      setRows((prev) => prev.filter((story) => String(story._id) !== String(id)));
      setCount((prev) => Math.max(0, Number(prev || 0) - 1));
      toast.success('Investor success story deleted');
    });
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-[#103456]">Investor Success Stories</h1>
        <Link href="/admin/investor-success-stories/new" className="btn-primary">
          <Icon className="fas fa-plus"></Icon> Add New Story
        </Link>
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Investor</th>
                <th>Story</th>
                <th>Status</th>
                <th>Order</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center text-gray-400 py-8">No investor success stories yet</td>
                </tr>
              )}
              {rows.map((story) => {
                const normalizedStatus = String(story.status || '').toLowerCase();

                return (
                  <tr key={story._id}>
                    <td>
                      <div className="font-medium text-[#103456]">{story.authorName}</div>
                      <div className="text-xs text-gray-500 mt-1">{story.designation || '-'}</div>
                    </td>
                    <td className="max-w-[380px]">{truncate(story.content)}</td>
                    <td>
                      <span className={`badge badge-${normalizedStatus}`}>
                        {normalizedStatus === 'published' ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td>{Number(story.sortOrder || 0)}</td>
                    <td>{new Date(story.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div className="flex gap-1">
                        <Link href={`/admin/investor-success-stories/${story._id}/edit`} className="action-btn action-edit">
                          <Icon className="fas fa-edit"></Icon>
                        </Link>
                        <button onClick={() => handleDelete(story._id)} disabled={isPending} className="action-btn action-delete">
                          <Icon className="fas fa-trash"></Icon>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="px-6 py-4 border-t border-blue-100">
          <span className="text-sm text-gray-500">Total: {count} stories</span>
        </div>
      </div>
    </div>
  );
}
