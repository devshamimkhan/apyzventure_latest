'use client';
import Icon from '@/components/Icon';
import { useState, useTransition } from 'react';
import {
  generateInvestmentDisbursement,
  getPendingInvestmentDisbursementApprovals,
  markInvestmentDisbursementPaid,
  approveInvestmentDisbursement,
  rejectInvestmentDisbursement,
  getInvestmentDisbursementHistory,
} from '@/actions/disbursements';
import toast from 'react-hot-toast';

function statusLabel(status) {
  if (status === 'Disbursed') return 'Paid';
  if (status === 'pending_admin_approval' || status === 'PendingAdminApproval') return 'Pending Admin Approval';
  return status || 'Pending';
}

function statusBadgeClass(status) {
  if (status === 'Disbursed') return 'badge-paid';
  if (status === 'pending_admin_approval' || status === 'PendingAdminApproval') return 'badge-pending-admin-approval';
  return `badge-${String(status || 'pending').toLowerCase()}`;
}

export default function InvestmentDisbursementClient({
  projects,
  investors = [],
  initialHistory = [],
  initialPendingApprovals = [],
  userRole = '',
}) {
  const [isPending, startTransition] = useTransition();
  const [selectedProject, setSelectedProject] = useState(projects[0]?._id || '');
  const [rows, setRows] = useState([]);

  const [historyRows, setHistoryRows] = useState(initialHistory || []);
  const [pendingRows, setPendingRows] = useState(initialPendingApprovals || []);
  const [historyProject, setHistoryProject] = useState('');
  const [historyInvestor, setHistoryInvestor] = useState('');

  const currentProject = projects.find((x) => String(x._id) === String(selectedProject));

  async function refreshHistory(projectId, investorId) {
    const history = await getInvestmentDisbursementHistory({
      projectId: projectId || '',
      investorId: investorId || '',
      page: 1,
      limit: 100,
    });
    setHistoryRows(history.records || []);
  }

  async function refreshPending() {
    const pending = await getPendingInvestmentDisbursementApprovals({ page: 1, limit: 100 });
    setPendingRows(pending.records || []);
  }

  function handleGenerate() {
    startTransition(async () => {
      const result = await generateInvestmentDisbursement(selectedProject);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      setRows(result.rows || []);
      toast.success('Disbursement list generated');
      await refreshHistory(historyProject, historyInvestor);
    });
  }

  function handleMarkPaid(id) {
    startTransition(async () => {
      const res = await markInvestmentDisbursementPaid(id);
      if (res?.error) {
        toast.error(res.error);
        return;
      }
      setRows((prev) =>
        prev.filter((r) => r._id !== id)
      );
      toast.success('Sent for admin approval');
      await refreshPending();
      await refreshHistory(historyProject, historyInvestor);
    });
  }

  function handleApprove(id) {
    startTransition(async () => {
      const res = await approveInvestmentDisbursement(id);
      if (res?.error) {
        toast.error(res.error);
        return;
      }
      setRows((prev) => prev.map((r) => (r._id === id ? { ...r, status: res.status || 'Disbursed' } : r)));
      setPendingRows((prev) => prev.filter((r) => r._id !== id));
      toast.success('Disbursement approved and marked as paid');
      await refreshHistory(historyProject, historyInvestor);
    });
  }

  function handleReject(id) {
    startTransition(async () => {
      const res = await rejectInvestmentDisbursement(id);
      if (res?.error) {
        toast.error(res.error);
        return;
      }
      setPendingRows((prev) => prev.filter((r) => r._id !== id));
      if (selectedProject) handleGenerate();
      toast.success('Disbursement approval rejected');
      await refreshPending();
      await refreshHistory(historyProject, historyInvestor);
    });
  }

  function applyHistoryFilter() {
    startTransition(async () => {
      await refreshHistory(historyProject, historyInvestor);
    });
  }

  function clearHistoryFilter() {
    setHistoryProject('');
    setHistoryInvestor('');
    startTransition(async () => {
      await refreshHistory('', '');
    });
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-[#103456]">Investment Disbursement</h1>
      </div>

      <div className="mb-5">
        <label className="block text-sm font-medium text-blue-800 mb-2">Select Project</label>
        <div className="flex gap-3 flex-wrap">
          <select
            value={selectedProject}
            onChange={(e) => {
              setSelectedProject(e.target.value);
              setRows([]);
            }}
            className="form-input"
            style={{ maxWidth: 340 }}
          >
            {projects.map((p) => (
              <option key={p._id} value={p._id}>
                {p.title}
              </option>
            ))}
          </select>
          <button onClick={handleGenerate} disabled={isPending} className="btn-primary">
            <Icon className="fas fa-bolt"></Icon> {isPending ? 'Generating...' : 'Generate Disbursement List'}
          </button>
        </div>
      </div>

      {currentProject && (
        <div className="project-info-card mb-5 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="info-label">Project</p>
            <p className="info-value">{currentProject.title}</p>
          </div>
          <div>
            <p className="info-label">Duration</p>
            <p className="info-value">{currentProject.duration} months</p>
          </div>
          <div>
            <p className="info-label">Investment Return Cycle</p>
            <p className="info-value">{currentProject.investmentDisbursementCycle}</p>
          </div>
          <div>
            <p className="info-label">Type</p>
            <p className="info-value">{currentProject.projectType}</p>
          </div>
        </div>
      )}

      <div className="card">
        <div className="px-6 py-4 border-b border-blue-100">
          <p className="text-sm text-blue-600 font-medium">
            Formula: (Investment Amount / Duration Months) x Cycle Months
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Investor</th>
                <th>Cycle</th>
                <th>Due Amount</th>
                <th>Due Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center text-gray-400 py-10">
                    Select a project and generate the disbursement list
                  </td>
                </tr>
              )}
              {rows.map((r, i) => {
                const canSubmitByManager = userRole === 'Manager' && (r.status === 'Pending' || !r.status);
                const canReviewByAdmin = userRole === 'Admin' && (r.status === 'pending_admin_approval' || r.status === 'PendingAdminApproval');
                return (
                  <tr key={r._id || i}>
                    <td className="font-medium">{typeof r.investor === 'object' ? r.investor.name : r.investor}</td>
                    <td>#{Number(r.cycleNumber || 1)}</td>
                    <td className="font-bold text-blue-700">Tk {Number(r.amount || 0).toLocaleString()}</td>
                    <td>{r.dueDate ? new Date(r.dueDate).toLocaleDateString() : '-'}</td>
                    <td>
                      <span className={`badge ${statusBadgeClass(r.status)}`}>{statusLabel(r.status)}</span>
                    </td>
                    <td>
                      <div className="flex gap-1">
                        {canSubmitByManager && (
                          <button onClick={() => handleMarkPaid(r._id)} className="action-btn action-paid">
                            <Icon className="fas fa-check-circle"></Icon> Mark Paid
                          </button>
                        )}
                        {canReviewByAdmin && (
                          <button onClick={() => handleApprove(r._id)} className="action-btn action-approve">
                            <Icon className="fas fa-check-circle"></Icon> Approve
                          </button>
                        )}
                        {canReviewByAdmin && (
                          <button onClick={() => handleReject(r._id)} className="action-btn action-reject">
                            <Icon className="fas fa-times-circle"></Icon> Reject
                          </button>
                        )}
                        {r.status === 'Disbursed' && <span className="badge badge-paid">Paid</span>}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {rows.length > 0 && (
          <div className="px-6 py-4 border-t border-blue-100">
            <span className="text-sm text-gray-500">{rows.length} records generated</span>
          </div>
        )}
      </div>

      <div className="card mt-6">
        <div className="px-6 py-4 border-b border-blue-100">
          <h3 className="text-base font-semibold text-[#1a304c]">Pending Admin Approval</h3>
          <p className="text-xs text-blue-400 mt-1">Items marked paid by Manager and waiting for Admin decision.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Project</th>
                <th>Investor</th>
                <th>Amount</th>
                <th>Cycle</th>
                <th>Marked By</th>
                <th>Marked Date</th>
                <th>Status</th>
                <th>Admin Actions</th>
              </tr>
            </thead>
            <tbody>
              {pendingRows.length === 0 && (
                <tr><td colSpan={8} className="text-center text-gray-400 py-10">No items pending admin approval</td></tr>
              )}
              {pendingRows.map((row) => (
                <tr key={row._id}>
                  <td>{row.project?.title || '-'}</td>
                  <td>{row.investor?.name || '-'}</td>
                  <td className="text-blue-700 font-medium">Tk {Number(row.amount || 0).toLocaleString()}</td>
                  <td>#{Number(row.cycleNumber || 1)}</td>
                  <td>{row.markedBy?.name || '-'}</td>
                  <td>{row.markedAt ? new Date(row.markedAt).toLocaleDateString() : '-'}</td>
                  <td><span className={`badge ${statusBadgeClass(row.status)}`}>{statusLabel(row.status)}</span></td>
                  <td>
                    {userRole === 'Admin' ? (
                      <div className="flex gap-1">
                        <button onClick={() => handleApprove(row._id)} className="action-btn action-approve">
                          <Icon className="fas fa-check-circle"></Icon> Approve
                        </button>
                        <button onClick={() => handleReject(row._id)} className="action-btn action-reject">
                          <Icon className="fas fa-times-circle"></Icon> Reject
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-gray-400">Admin review required</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card mt-6">
        <div className="px-6 py-4 border-b border-blue-100">
          <h3 className="text-base font-semibold text-[#1a304c]">Investment Disbursement History</h3>
          <p className="text-xs text-blue-400 mt-1">Filter by project and investor to review paid return records.</p>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-4 gap-3">
          <div>
            <label className="settings-label">Project</label>
            <select className="form-input" value={historyProject} onChange={(e) => setHistoryProject(e.target.value)}>
              <option value="">All Projects</option>
              {projects.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="settings-label">Investor</label>
            <select className="form-input" value={historyInvestor} onChange={(e) => setHistoryInvestor(e.target.value)}>
              <option value="">All Investors</option>
              {investors.map((inv) => (
                <option key={inv._id} value={inv._id}>
                  {inv.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-end gap-2 md:col-span-2">
            <button type="button" className="btn-primary" onClick={applyHistoryFilter} disabled={isPending}>
              <Icon className="fas fa-filter"></Icon> Apply Filter
            </button>
            <button type="button" className="btn-outline" onClick={clearHistoryFilter} disabled={isPending}>
              Clear
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Paid Date</th>
                <th>Project</th>
                <th>Investor</th>
                <th>Investment</th>
                <th>Cycle</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {historyRows.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center text-gray-400 py-10">
                    No disbursement history found
                  </td>
                </tr>
              )}
              {historyRows.map((row) => (
                <tr key={row._id}>
                  <td>{row.paidAt ? new Date(row.paidAt).toLocaleDateString() : '-'}</td>
                  <td>{row.project?.title || '-'}</td>
                  <td>{row.investor?.name || '-'}</td>
                  <td>Tk {Number(row.investment?.amount || 0).toLocaleString()}</td>
                  <td>#{Number(row.cycleNumber || 1)}</td>
                  <td className="text-blue-700 font-medium">Tk {Number(row.amount || 0).toLocaleString()}</td>
                  <td>
                    <span className={`badge ${statusBadgeClass(row.status)}`}>{statusLabel(row.status)}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
