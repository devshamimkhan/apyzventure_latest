'use client';

import Icon from '@/components/Icon';

function downloadCsv(rows) {
  const headers = ['Email', 'Source', 'Subscribed At'];
  const lines = rows.map((row) => [
    row.email,
    row.source || 'home-newsletter',
    row.subscribedAt ? new Date(row.subscribedAt).toISOString() : '',
  ]);

  const csv = [headers, ...lines]
    .map((line) => line.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `newsletter-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function NewsletterSubscribersClient({ subscribers, total }) {
  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#103456]">Newsletter Subscribers</h1>
          <p className="mt-1 text-sm text-slate-500">Collected from the Home page newsletter form.</p>
        </div>
        <button type="button" onClick={() => downloadCsv(subscribers)} className="btn-primary">
          <Icon className="fas fa-download"></Icon> Export Emails
        </button>
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Email Address</th>
                <th>Source</th>
                <th>Subscribed</th>
              </tr>
            </thead>
            <tbody>
              {subscribers.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-gray-400">No subscribers yet</td>
                </tr>
              )}
              {subscribers.map((subscriber, index) => (
                <tr key={subscriber._id}>
                  <td>{index + 1}</td>
                  <td className="font-medium">{subscriber.email}</td>
                  <td>{subscriber.source || 'home-newsletter'}</td>
                  <td>{new Date(subscriber.subscribedAt || subscriber.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="border-t border-blue-100 px-6 py-4">
          <span className="text-sm text-gray-500">Total: {total} subscribers</span>
        </div>
      </div>
    </div>
  );
}
