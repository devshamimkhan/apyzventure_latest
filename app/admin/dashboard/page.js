import { getDashboardStats } from '@/actions/dashboard';
import DashboardCharts from '@/components/DashboardCharts';

export default async function DashboardPage() {
  const stats = await getDashboardStats();

  return (
    <div>
      {/* Header */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-4 mb-6 items-start">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold text-[#103456]">Dashboard Overview</h1>
          <p className="text-sm text-blue-400 mt-1">Welcome back. Here&apos;s your investment system at a glance.</p>
        </div>
        <div className="card px-5 py-4 min-w-[300px] max-w-full">
          <p className="stat-label">Total Investment</p>
          <p className="font-bold text-[#1e2f4a] leading-none mt-1 text-[clamp(0.8rem,2.5vw,1.5rem)] whitespace-nowrap">
            ৳ {Number(stats.totalInvestment || 0).toLocaleString()}
          </p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="stat-card">
          <p className="stat-label">Total Projects</p>
          <p className="stat-value">{stats.totalProjects}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Total Investors</p>
          <p className="stat-value">{stats.totalInvestors}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Active Projects</p>
          <p className="stat-value">{stats.activeProjects}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Completed</p>
          <p className="stat-value">{stats.completedProjects}</p>
        </div>
      </div>

      {/* Charts */}
      <DashboardCharts
        projectTypeDist={stats.projectTypeDist}
        monthlyInvestment={stats.monthlyInvestment}
      />

      {/* Recent Activity */}
      <div className="card mt-6">
        <div className="px-6 py-4 border-b border-blue-100 flex items-center justify-between">
          <h3 className="text-base font-semibold text-[#1a304c]">Recent Activity</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Investor</th>
                <th>Action</th>
                <th>Project</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentLogs.length === 0 && (
                <tr><td colSpan={5} className="text-center text-gray-400 py-8">No recent activity</td></tr>
              )}
              {stats.recentLogs.map((log) => (
                <tr key={log._id}>
                  <td className="font-mono text-xs">{new Date(log.createdAt).toLocaleString()}</td>
                  <td className="font-medium">{log.investor?.name || '-'}</td>
                  <td>{log.type?.replace(/([A-Z])/g, ' $1').trim()}</td>
                  <td>{log.project?.title || '-'}</td>
                  <td>{log.amount ? `৳ ${Number(log.amount).toLocaleString()}` : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
