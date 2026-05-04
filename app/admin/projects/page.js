import Icon from '@/components/Icon';
import { getProjects } from '@/actions/projects';
import Link from 'next/link';
import ProjectDeleteButton from '@/components/ProjectDeleteButton';

export default async function ProjectsPage({ searchParams }) {
  const params = await searchParams;
  const search = params.search || '';
  const type = params.type || '';
  const status = params.status || '';
  const page = Number(params.page || 1);
  const { projects, total, pages } = await getProjects({
    search,
    type,
    status,
    page,
  });

  const hasFilters = Boolean(search || type || status);
  const buildQuery = (overrides = {}) => {
    const q = new URLSearchParams();
    const next = {
      search,
      type,
      status,
      ...overrides,
    };
    Object.entries(next).forEach(([key, value]) => {
      if (value !== undefined && value !== null && String(value) !== '') q.set(key, String(value));
    });
    return `?${q.toString()}`;
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-[#103456]">Project List</h1>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/admin/projects/new" className="btn-primary">
            <Icon className="fas fa-plus-circle"></Icon> New Project
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4 mb-6">
        <form method="GET" className="grid grid-cols-1 md:grid-cols-[1fr_180px_170px_auto_auto] gap-3 items-end">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-blue-500 mb-1">Search</label>
            <div className="relative">
              <Icon className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-blue-300 text-xs"></Icon>
              <input name="search" defaultValue={search} placeholder="Search by project name..." className="form-input pl-9" />
            </div>
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-blue-500 mb-1">Project Type</label>
            <select name="type" defaultValue={type} className="form-input">
              <option value="">All Types</option>
              <option value="Murabaha">Murabaha</option>
              <option value="Mudaraba">Mudaraba</option>
              <option value="Musharaka">Musharaka</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-blue-500 mb-1">Status</label>
            <select name="status" defaultValue={status} className="form-input">
              <option value="">All Status</option>
              <option value="Draft">Draft</option>
              <option value="Active">Active</option>
              <option value="Completed">Completed</option>
              <option value="Suspended">Suspended</option>
            </select>
          </div>
          <button type="submit" className="btn-primary h-[42px] px-5">
            <Icon className="fas fa-filter"></Icon> Apply
          </button>
          <Link href="/admin/projects" className="btn-outline h-[42px] px-5 flex items-center justify-center">
            <Icon className="fas fa-rotate-left"></Icon> Reset
          </Link>
        </form>
        {hasFilters && (
          <div className="mt-3 pt-3 border-t border-blue-100 flex flex-wrap gap-2 text-xs">
            <span className="text-blue-500 font-semibold uppercase tracking-wide">Active Filters:</span>
            {search && <span className="badge badge-upcoming">Search: {search}</span>}
            {type && <span className="badge badge-upcoming">Type: {type}</span>}
            {status && <span className="badge badge-upcoming">Status: {status}</span>}
          </div>
        )}
      </div>

      {/* Table */}
      <div className="card">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Project Name</th>
                <th>Type</th>
                <th>Target</th>
                <th>Collected</th>
                <th>Progress</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {projects.length === 0 && (
                <tr><td colSpan={7} className="text-center text-gray-400 py-10">No projects found</td></tr>
              )}
              {projects.map((p) => {
                const pct = p.targetAmount > 0 ? ((p.collectedAmount / p.targetAmount) * 100).toFixed(1) : 0;
                return (
                  <tr key={p._id}>
                    <td className="font-medium">{p.title}</td>
                    <td>{p.projectType}</td>
                    <td>৳{p.targetAmount?.toLocaleString()}</td>
                    <td>৳{p.collectedAmount?.toLocaleString()}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <span className="text-xs">{pct}%</span>
                        <div className="progress-bg"><div className="progress-fill" style={{ width: `${Math.min(pct, 100)}%` }}></div></div>
                      </div>
                    </td>
                    <td><span className={`badge badge-${p.status?.toLowerCase()}`}>{p.status}</span></td>
                    <td>
                      <div className="flex items-center gap-1">
                        <Link href={`/admin/projects/${p._id}/edit`} className="action-btn action-edit">
                          <Icon className="fas fa-edit"></Icon> Edit
                        </Link>
                        <ProjectDeleteButton projectId={p._id} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {/* Pagination */}
        <div className="px-6 py-4 border-t border-blue-100 flex items-center justify-between">
          <span className="text-sm text-gray-500">Showing {projects.length} of {total} projects</span>
          <div className="flex gap-2">
            {Array.from({ length: pages }, (_, i) => i + 1).map((pg) => (
              <Link key={pg} href={buildQuery({ page: pg })}
                className={`px-3 py-1.5 rounded-xl text-sm border ${page === pg ? 'bg-blue-600 text-white border-blue-600' : 'border-blue-200 text-blue-700 hover:bg-blue-50'}`}>
                {pg}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}


