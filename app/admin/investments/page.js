import Icon from '@/components/Icon';
import { getInvestments } from '@/actions/investments';
import { approveInvestment, rejectInvestment } from '@/actions/investments';
import RejectInvestmentWithCommentButton from '@/components/admin/RejectInvestmentWithCommentButton';
import InvestmentDeleteButton from '@/components/admin/InvestmentDeleteButton';
import Link from 'next/link';
import { auth } from '@/lib/auth';

export default async function InvestmentsPage({ searchParams }) {
  const session = await auth();
  const isAdmin = session?.user?.role === 'Admin';
  const params = await searchParams;
  const rawPage = Number(params.page || 1);
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
  const limit = 10;
  const { investments, total, pages } = await getInvestments({
    page,
    limit,
    status: params.status || '',
  });
  const start = investments.length > 0 ? (page - 1) * limit + 1 : 0;
  const end = investments.length > 0 ? start + investments.length - 1 : 0;

  const buildQuery = (overrides = {}) => {
    const q = new URLSearchParams();
    const next = {
      status: params.status || '',
      page,
      ...overrides,
    };
    Object.entries(next).forEach(([key, value]) => {
      if (value !== undefined && value !== null && String(value) !== '') q.set(key, String(value));
    });
    return `?${q.toString()}`;
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-[#103456]">Investment Management</h1>
        <Link href="/admin/investments/new" className="btn-primary">
          <Icon className="fas fa-plus-circle"></Icon> Add Investment
        </Link>
      </div>

      {/* Status filter */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {['', 'Pending', 'Approved', 'Rejected'].map(s => (
          <Link key={s} href={buildQuery({ status: s, page: 1 })}
            className={`px-4 py-2 rounded-xl text-sm border font-medium ${(params.status || '') === s ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-blue-700 border-blue-200 hover:bg-blue-50'}`}>
            {s || 'All'}
          </Link>
        ))}
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Investor</th>
                <th>Project</th>
                <th>Amount</th>
                <th>Join Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {investments.length === 0 && (
                <tr><td colSpan={6} className="text-center text-gray-400 py-10">No investments found</td></tr>
              )}
              {investments.map((inv) => (
                <tr key={inv._id}>
                  <td className="font-medium">{inv.investor?.name}</td>
                  <td>{inv.project?.title}</td>
                  <td>৳{inv.amount?.toLocaleString()}</td>
                  <td>{new Date(inv.investmentDate || inv.createdAt).toLocaleDateString()}</td>
                  <td><span className={`badge badge-${inv.status?.toLowerCase()}`}>{inv.status}</span></td>
                  <td>
                    <div className="flex items-center gap-1 flex-wrap">
                      <Link href={`/admin/investments/${inv._id}`} className="action-btn action-view">
                        <Icon className="fas fa-eye"></Icon> View
                      </Link>
                      {isAdmin && (
                        <Link href={`/admin/investments/${inv._id}/edit`} className="action-btn action-edit">
                          <Icon className="fas fa-edit"></Icon> Edit
                        </Link>
                      )}
                      {inv.status === 'Pending' && (
                        <>
                          <form action={async () => { 'use server'; await approveInvestment(inv._id); }}>
                            <button type="submit" className="action-btn action-approve">
                              <Icon className="fas fa-check"></Icon> Approve
                            </button>
                          </form>
                          <RejectInvestmentWithCommentButton
                            action={async (formData) => {
                              'use server';
                              const reason = String(formData.get('reason') || '').trim();
                              return rejectInvestment(inv._id, reason);
                            }}
                          />
                        </>
                      )}
                      {isAdmin && <InvestmentDeleteButton investmentId={inv._id} status={inv.status} />}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-6 py-4 border-t border-blue-100">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm text-gray-500">
              Showing {start}-{end} of {total} investments
            </span>
            {pages > 1 && (
              <div className="flex gap-2">
                {Array.from({ length: pages }, (_, i) => i + 1).map((pg) => (
                  <Link
                    key={pg}
                    href={buildQuery({ page: pg })}
                    className={`px-3 py-1.5 rounded-xl text-sm border ${page === pg ? 'bg-blue-600 text-white border-blue-600' : 'border-blue-200 text-blue-700 hover:bg-blue-50'}`}
                  >
                    {pg}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}


