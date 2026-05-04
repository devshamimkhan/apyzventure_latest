'use client';
import Icon from '@/components/Icon';
import { useMemo, useState, useTransition } from 'react';
import { getReportInvestorsByProject, getReports } from '@/actions/reports';

function toSafeNumber(value) {
  const num = Number(value);
  return Number.isFinite(num) ? num : 0;
}

function formatCurrency(value) {
  return `BDT ${toSafeNumber(value).toLocaleString()}`;
}

function toCsvCell(value) {
  const raw = value === null || value === undefined ? '' : String(value);
  if (raw.includes(',') || raw.includes('"') || raw.includes('\n')) {
    return `"${raw.replace(/"/g, '""')}"`;
  }
  return raw;
}

export default function ReportsClient({ projects, investors }) {
  const [isPending, startTransition] = useTransition();
  const [isInvestorPending, startInvestorTransition] = useTransition();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [filterValues, setFilterValues] = useState({
    projectId: '',
    investorId: '',
  });
  const [filteredInvestors, setFilteredInvestors] = useState(investors || []);
  const [appliedFilters, setAppliedFilters] = useState({
    projectId: '',
    investorId: '',
  });

  function handleProjectChange(e) {
    const projectId = String(e.target.value || '');
    setFilterValues({
      projectId,
      investorId: '',
    });
    setError('');

    if (!projectId) {
      setFilteredInvestors(investors || []);
      return;
    }

    startInvestorTransition(async () => {
      const result = await getReportInvestorsByProject(projectId);
      if (result?.error) {
        setFilteredInvestors([]);
        setError(result.error);
        return;
      }
      setFilteredInvestors(Array.isArray(result?.investors) ? result.investors : []);
    });
  }

  function handleInvestorChange(e) {
    const investorId = String(e.target.value || '');
    setFilterValues((prev) => ({
      ...prev,
      investorId,
    }));
  }

  function handleFilter(e) {
    e.preventDefault();
    const nextFilters = {
      projectId: filterValues.projectId,
      investorId: filterValues.investorId,
    };
    setAppliedFilters(nextFilters);
    setError('');

    startTransition(async () => {
      const result = await getReports(nextFilters);
      if (result?.error) {
        setData(null);
        setError(result.error);
        return;
      }
      setData(result);
    });
  }

  const selectedProjectName = useMemo(() => {
    if (!appliedFilters.projectId) return 'All Projects';
    const project = (projects || []).find((item) => String(item._id) === appliedFilters.projectId);
    return project?.title || 'Selected Project';
  }, [appliedFilters.projectId, projects]);

  const mergedRows = useMemo(() => {
    if (!data) return [];
    const profitRows = (data.profitRecords || []).map((r) => ({
      key: `profit-${r._id}`,
      type: r.disbursementType,
      investor: r.investor?.name || '-',
      project: r.project?.title || '-',
      amount: toSafeNumber(r.profitAmount || 0),
      status: r.status === 'Disbursed' ? 'Paid' : (r.status || '-'),
      date: r.createdAt,
      amountClass: toSafeNumber(r.profitAmount || 0) < 0 ? 'text-red-500' : 'text-green-600',
    }));

    const invRows = (data.invDisbRecords || []).map((r) => ({
      key: `inv-${r._id}`,
      type: 'Investment Return',
      investor: r.investor?.name || '-',
      project: r.project?.title || '-',
      amount: toSafeNumber(r.amount || 0),
      status: r.status || '-',
      date: r.createdAt,
      amountClass: 'text-blue-700',
    }));

    return [...profitRows, ...invRows].sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [data]);

  function exportCSV() {
    if (!data) return;

    const summaryRows = [
      ['Metric', 'Value'],
      ['Selected Project', selectedProjectName],
      ['Total Invested Amount', toSafeNumber(data.summary?.totalInvestedAmount || 0)],
      ['Profit Paid', toSafeNumber(data.summary?.profitPaidTotal || 0)],
      ['Profit Due', toSafeNumber(data.summary?.profitDueTotal || 0)],
      ['Loss Recorded', toSafeNumber(data.summary?.lossTotal || 0)],
      ['Investment Returned', toSafeNumber(data.summary?.investmentReturnedTotal || 0)],
      ['Investment Due', toSafeNumber(data.summary?.investmentDueTotal || 0)],
      ['Active Investments', toSafeNumber(data.summary?.activeInvestments || 0)],
      ['Investors In Report', toSafeNumber(data.summary?.investorCount || 0)],
    ];

    const investorRows = [
      [],
      ['Investor Financial Overview'],
      ['Investor', 'Total Invested', 'Investment Paid', 'Investment Due', 'Total Profit Earned', 'Profit Paid', 'Profit Due', 'Completed Profit Cycles'],
      ...(data.investorSummaries || []).map((r) => [
        r.investorName || '-',
        toSafeNumber(r.totalInvestedAmount || 0),
        toSafeNumber(r.investmentPaidAmount || 0),
        toSafeNumber(r.investmentDueAmount || 0),
        toSafeNumber(r.totalProfitEarned || 0),
        toSafeNumber(r.profitPaidAmount || 0),
        toSafeNumber(r.profitDueAmount || 0),
        toSafeNumber(r.completedProfitPaymentCycles || 0),
      ]),
    ];

    const transactionRows = [
      [],
      ['Transactions'],
      ['Type', 'Investor', 'Project', 'Amount', 'Status', 'Date'],
      ...mergedRows.map((r) => [
        r.type,
        r.investor,
        r.project,
        toSafeNumber(r.amount || 0),
        r.status,
        new Date(r.date).toLocaleDateString(),
      ]),
    ];

    const rows = [...summaryRows, ...investorRows, ...transactionRows];
    const csv = rows.map((row) => row.map(toCsvCell).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'reports-analytics.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-[#103456]">Reports & Analytics</h1>
        {data && (
          <button onClick={exportCSV} className="btn-outline">
            <Icon className="fas fa-download"></Icon> Export CSV
          </button>
        )}
      </div>

      <form onSubmit={handleFilter} className="meta-box mb-6">
        <h3 className="meta-title">Filters</h3>
        <div className="grid grid-cols-1 md:grid-cols-[minmax(240px,1fr)_minmax(240px,1fr)_auto] gap-4 items-end">
          <div>
            <label className="block text-xs text-blue-500 mb-1">Project</label>
            <select
              name="projectId"
              className="form-input"
              value={filterValues.projectId}
              onChange={handleProjectChange}
            >
              <option value="">Select Projects</option>
              {(projects || []).map((p) => <option key={p._id} value={p._id}>{p.title}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-blue-500 mb-1">Investor</label>
            <select
              name="investorId"
              className="form-input"
              value={filterValues.investorId}
              onChange={handleInvestorChange}
              disabled={isInvestorPending}
            >
              <option value="">All Investors</option>
              {(filteredInvestors || []).map((i) => <option key={i._id} value={i._id}>{i.name}</option>)}
            </select>
          </div>
          <div>
            <button type="submit" disabled={isPending || isInvestorPending} className="btn-primary w-full md:w-auto">
              <Icon className="fas fa-search"></Icon> {isPending ? 'Loading...' : 'Generate Report'}
            </button>
          </div>
        </div>
      </form>

      {error && (
        <div className="card mb-6 border border-red-200">
          <div className="px-5 py-4 text-red-600 text-sm">{error}</div>
        </div>
      )}

      {data && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="stat-card">
              <p className="stat-label">Total Invested</p>
              <p className="stat-value text-slate-700">{formatCurrency(data.summary.totalInvestedAmount)}</p>
            </div>
            <div className="stat-card">
              <p className="stat-label">Profit Paid</p>
              <p className="stat-value text-green-600">{formatCurrency(data.summary.profitPaidTotal)}</p>
            </div>
            <div className="stat-card">
              <p className="stat-label">Profit Due</p>
              <p className="stat-value text-orange-600">{formatCurrency(data.summary.profitDueTotal)}</p>
            </div>
            <div className="stat-card">
              <p className="stat-label">Loss Recorded</p>
              <p className="stat-value text-red-500">{formatCurrency(data.summary.lossTotal)}</p>
            </div>
            <div className="stat-card">
              <p className="stat-label">Investment Returned</p>
              <p className="stat-value text-blue-600">{formatCurrency(data.summary.investmentReturnedTotal)}</p>
            </div>
            <div className="stat-card">
              <p className="stat-label">Investment Due</p>
              <p className="stat-value text-orange-600">{formatCurrency(data.summary.investmentDueTotal)}</p>
            </div>
            <div className="stat-card">
              <p className="stat-label">Active Investments</p>
              <p className="stat-value">{data.summary.activeInvestments}</p>
            </div>
            <div className="stat-card">
              <p className="stat-label">Investors In Report</p>
              <p className="stat-value">{data.summary.investorCount}</p>
            </div>
          </div>

          <div className="card mb-6">
            <div className="px-6 py-4 border-b border-blue-100 flex items-center justify-between gap-3">
              <h3 className="font-semibold text-[#1a304c]">Investor Financial Overview</h3>
              <span className="text-xs text-blue-600 bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-full">
                Project: {selectedProjectName}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Investor</th>
                    <th>Total Invested</th>
                    <th>Investment Paid</th>
                    <th>Investment Due</th>
                    <th>Total Profit Earned</th>
                    <th>Profit Paid</th>
                    <th>Profit Due</th>
                    <th>Completed Profit Cycles</th>
                  </tr>
                </thead>
                <tbody>
                  {(data.investorSummaries || []).length === 0 && (
                    <tr><td colSpan={8} className="text-center text-gray-400 py-8">No investor records found for this filter</td></tr>
                  )}
                  {(data.investorSummaries || []).map((row) => (
                    <tr key={row.investorId}>
                      <td className="font-medium">{row.investorName || '-'}</td>
                      <td>{formatCurrency(row.totalInvestedAmount)}</td>
                      <td className="text-blue-700">{formatCurrency(row.investmentPaidAmount)}</td>
                      <td className="text-orange-600">{formatCurrency(row.investmentDueAmount)}</td>
                      <td className="text-green-700">{formatCurrency(row.totalProfitEarned)}</td>
                      <td className="text-green-600">{formatCurrency(row.profitPaidAmount)}</td>
                      <td className="text-orange-600">{formatCurrency(row.profitDueAmount)}</td>
                      <td>{toSafeNumber(row.completedProfitPaymentCycles || 0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <div className="px-6 py-4 border-b border-blue-100">
              <h3 className="font-semibold text-[#1a304c]">Transactions</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Investor</th>
                    <th>Project</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {mergedRows.length === 0 && (
                    <tr><td colSpan={6} className="text-center text-gray-400 py-8">No records found</td></tr>
                  )}
                  {mergedRows.map((r) => (
                    <tr key={r.key}>
                      <td><span className={`badge ${r.type === 'Loss' ? 'badge-loss' : (r.type === 'Investment Return' ? 'badge-upcoming' : 'badge-paid')}`}>{r.type}</span></td>
                      <td>{r.investor}</td>
                      <td>{r.project}</td>
                      <td className={r.amountClass}>{formatCurrency(Math.abs(toSafeNumber(r.amount || 0)))}</td>
                      <td><span className={`badge badge-${String(r.status || '').toLowerCase()}`}>{r.status}</span></td>
                      <td>{new Date(r.date).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
