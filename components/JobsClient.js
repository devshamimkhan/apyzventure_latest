'use client';

import Icon from '@/components/Icon';
import { useState, useTransition } from 'react';
import { deleteJob } from '@/actions/jobs';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function JobsClient({ jobs, total }) {
  const [isPending, startTransition] = useTransition();
  const [rows, setRows] = useState(jobs || []);
  const [count, setCount] = useState(Number(total) || 0);

  function handleDelete(id) {
    if (!confirm('Delete this job?')) return;
    startTransition(async () => {
      const res = await deleteJob(id);
      if (!res?.ok) {
        toast.error(res?.error || 'Delete failed');
        return;
      }
      setRows((prev) => prev.filter((job) => String(job._id) !== String(id)));
      setCount((prev) => Math.max(0, Number(prev || 0) - 1));
      toast.success('Job deleted');
    });
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-[#103456]">Job Posts</h1>
        <Link href="/admin/jobs/new" className="btn-primary">
          <Icon className="fas fa-plus"></Icon> Add New Job
        </Link>
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead><tr><th>Title</th><th>Slug</th><th>Status</th><th>Documents</th><th>Date</th><th>Actions</th></tr></thead>
            <tbody>
              {rows.length === 0 && <tr><td colSpan={6} className="text-center text-gray-400 py-8">No jobs yet</td></tr>}
              {rows.map((job) => {
                const normalizedStatus = String(job.status || '').toLowerCase();
                return (
                  <tr key={job._id}>
                    <td className="font-medium">{job.title}</td>
                    <td>{job.slug}</td>
                    <td><span className={`badge badge-${normalizedStatus}`}>{normalizedStatus === 'published' ? 'Published' : 'Draft'}</span></td>
                    <td>{Array.isArray(job.documents) ? job.documents.length : 0}</td>
                    <td>{new Date(job.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div className="flex gap-1">
                        <Link href={`/admin/jobs/${job._id}/edit`} className="action-btn action-edit"><Icon className="fas fa-edit"></Icon></Link>
                        <button onClick={() => handleDelete(job._id)} disabled={isPending} className="action-btn action-delete"><Icon className="fas fa-trash"></Icon></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="px-6 py-4 border-t border-blue-100">
          <span className="text-sm text-gray-500">Total: {count} jobs</span>
        </div>
      </div>
    </div>
  );
}
