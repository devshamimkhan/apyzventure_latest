import Image from 'next/image';
import Link from 'next/link';
import {
  FaArrowRight,
  FaBuilding,
  FaChevronLeft,
  FaChevronRight,
  FaDiagramProject,
  FaHandshake,
  FaMagnifyingGlass,
  FaSeedling,
} from 'react-icons/fa6';

import NewsletterSection from '@/components/home/NewsletterSection';
import { shouldBypassImageOptimization } from '@/lib/next-image';

const PAGE_SIZE = 9;

const FILTER_BUTTONS = [
  { key: 'all', label: 'All Projects' },
  { key: 'active', label: 'Active' },
  { key: 'completed', label: 'Completed' },
  { key: 'upcoming', label: 'Upcoming' },
];

const SORT_OPTIONS = [
  { value: 'latest', label: 'Sort by: Latest' },
  { value: 'roi-high', label: 'Sort by: Highest ROI' },
  { value: 'min-low', label: 'Sort by: Lowest Investment' },
  { value: 'ending-soon', label: 'Sort by: Ending Soon' },
];

const STATUS_STYLES = {
  active: 'bg-green-100 text-green-700',
  completed: 'bg-blue-100 text-blue-700',
  upcoming: 'bg-amber-100 text-amber-700',
};

const STATUS_CARD_STYLES = {
  active: { gradient: 'from-emerald-400 to-green-600' },
  completed: { gradient: 'from-blue-500 to-indigo-600' },
  upcoming: { gradient: 'from-amber-400 to-orange-500' },
};

function formatCurrency(value) {
  return `\u09F3${Number(value || 0).toLocaleString('en-US')}`;
}

function stripHtml(value) {
  return String(value || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function projectStatusKey(project) {
  const status = String(project.status || '').toLowerCase();
  if (status === 'active') return 'active';
  if (status === 'completed') return 'completed';
  return 'upcoming';
}

function projectStatusLabel(project) {
  const key = projectStatusKey(project);
  if (key === 'active') return 'Active';
  if (key === 'completed') return 'Completed';
  return 'Upcoming';
}

function expectedReturnLabel(project) {
  if (Number.isFinite(Number(project.profitPercent)) && Number(project.profitPercent) > 0) {
    return `${Number(project.profitPercent).toFixed(2)}%`;
  }
  return projectStatusKey(project) === 'completed' ? 'Completed' : 'Flexible';
}

function durationLabel(project) {
  const duration = Number(project.duration || 0);
  if (!duration) return 'N/A';
  if (duration === 1) return '1 month';
  return `${duration} months`;
}

function progressValue(project) {
  if (projectStatusKey(project) === 'upcoming') return 0;
  const target = Number(project.targetAmount || 0);
  const raised = Number(project.collectedAmount || 0);
  if (!target) return 0;
  return Math.max(0, Math.min(100, Math.round((raised / target) * 100)));
}

function iconForProjectType(projectType) {
  const type = String(projectType || '').toLowerCase();
  if (type === 'murabaha') return <FaHandshake className="text-6xl text-white/90" />;
  if (type === 'mudaraba') return <FaSeedling className="text-6xl text-white/90" />;
  return <FaBuilding className="text-6xl text-white/90" />;
}

function createProjectsHref(filters) {
  const params = new URLSearchParams();
  if (filters.filter && filters.filter !== 'all') params.set('filter', filters.filter);
  if (filters.sort && filters.sort !== 'latest') params.set('sort', filters.sort);
  if (filters.search) params.set('search', filters.search);
  if (filters.page && Number(filters.page) > 1) params.set('page', String(filters.page));
  const query = params.toString();
  return query ? `/projects?${query}` : '/projects';
}

function ProjectCard({ project }) {
  const statusKey = projectStatusKey(project);
  const statusStyle = STATUS_STYLES[statusKey] || STATUS_STYLES.upcoming;
  const cardStyle = STATUS_CARD_STYLES[statusKey] || STATUS_CARD_STYLES.upcoming;
  const detailsHref = project.slug ? `/projects/${project.slug}` : '/projects';
  const progress = progressValue(project);
  const title = stripHtml(project.title) || 'Untitled Project';

  return (
    <article className="overflow-hidden rounded-2xl border border-blue-100 bg-white transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_30px_45px_-20px_rgba(37,99,235,0.3)]">
      <Link href={detailsHref} className={`relative flex h-[200px] items-center justify-center overflow-hidden bg-gradient-to-br ${cardStyle.gradient}`}>
        {project.thumbnail ? (
          <div className="relative h-full w-full">
            <Image
              src={project.thumbnail}
              alt={title}
              fill
              unoptimized={shouldBypassImageOptimization(project.thumbnail)}
              sizes="(min-width: 1024px) 22rem, (min-width: 768px) 45vw, 100vw"
              className="object-cover transition-transform duration-500 hover:scale-105"
            />
          </div>
        ) : (
          iconForProjectType(project.projectType)
        )}
      </Link>

      <div className="p-6">
        <div className="mb-3 flex items-start justify-between gap-4">
          <h3 className="line-clamp-2 text-lg font-semibold text-[#103456]">{title}</h3>
          <span className={`inline-block rounded-full px-4 py-1 text-[0.7rem] font-semibold ${statusStyle}`}>{projectStatusLabel(project)}</span>
        </div>

        <div className="mb-4 space-y-2 text-sm">
          <div className="flex justify-between gap-4"><span className="text-gray-500">Target:</span><span className="font-semibold">{formatCurrency(project.targetAmount)}</span></div>
          <div className="flex justify-between gap-4"><span className="text-gray-500">{statusKey === 'upcoming' ? 'Projected Raise:' : 'Raised:'}</span><span className="font-semibold text-blue-600">{statusKey === 'upcoming' ? formatCurrency(project.targetAmount) : formatCurrency(project.collectedAmount)}</span></div>
          <div className="flex justify-between gap-4"><span className="text-gray-500">Project Type:</span><span className="font-semibold">{project.projectType || 'N/A'}</span></div>
          <div className="flex justify-between gap-4"><span className="text-gray-500">Min Investment:</span><span className="font-semibold">{formatCurrency(project.minInvestment)}</span></div>
          <div className="flex justify-between gap-4"><span className="text-gray-500">Duration:</span><span className="font-semibold">{durationLabel(project)}</span></div>
          <div className="flex justify-between gap-4"><span className="text-gray-500">{statusKey === 'completed' ? 'Achieved ROI:' : 'Expected profit:'}</span><span className={`font-semibold ${statusKey === 'upcoming' ? 'text-amber-600' : 'text-green-600'}`}>{expectedReturnLabel(project)}</span></div>
        </div>

        <div className="mb-4">
          <div className="mb-1 flex justify-between text-sm">
            <span className="text-gray-500">Progress</span>
            <span className="font-semibold text-blue-600">{statusKey === 'upcoming' ? 'Coming Soon' : `${progress}%`}</span>
          </div>
          <div className="h-2 w-full rounded-full bg-gray-200">
            <div className="h-2 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600" style={{ width: `${statusKey === 'upcoming' ? 0 : progress}%` }} />
          </div>
        </div>

        <Link href={detailsHref} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700">
          View Details
          <FaArrowRight className="text-sm" />
        </Link>
      </div>
    </article>
  );
}

function Pagination({ totalPages, currentPage, filters }) {
  if (totalPages <= 1) return null;

  return (
    <div className="mt-12 flex items-center justify-center gap-2">
      <Link href={createProjectsHref({ ...filters, page: Math.max(1, currentPage - 1) })} aria-disabled={currentPage === 1} className={`flex h-10 w-10 items-center justify-center rounded-xl border border-[#d4e2fc] bg-white text-[#1e2f4a] transition ${currentPage === 1 ? 'pointer-events-none opacity-50' : 'hover:border-blue-600 hover:bg-[#f0f7ff] hover:text-blue-600'}`}><FaChevronLeft /></Link>
      {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
        <Link key={pageNumber} href={createProjectsHref({ ...filters, page: pageNumber })} className={`flex h-10 w-10 items-center justify-center rounded-xl border transition ${currentPage === pageNumber ? 'border-blue-600 bg-blue-600 text-white' : 'border-[#d4e2fc] bg-white text-[#1e2f4a] hover:border-blue-600 hover:bg-[#f0f7ff] hover:text-blue-600'}`}>{pageNumber}</Link>
      ))}
      <Link href={createProjectsHref({ ...filters, page: Math.min(totalPages, currentPage + 1) })} aria-disabled={currentPage === totalPages} className={`flex h-10 w-10 items-center justify-center rounded-xl border border-[#d4e2fc] bg-white text-[#1e2f4a] transition ${currentPage === totalPages ? 'pointer-events-none opacity-50' : 'hover:border-blue-600 hover:bg-[#f0f7ff] hover:text-blue-600'}`}><FaChevronRight /></Link>
    </div>
  );
}

export default function ProjectsPage({ projects, newsletter, filters, totalCount }) {
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const hasFilters = filters.filter !== 'all' || filters.search || filters.sort !== 'latest';

  return (
    <div className="bg-white">
      <section className="bg-gradient-to-b from-blue-50/30 to-white px-4 pb-10 pt-26 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl text-center">
          <div className="mb-6 inline-block rounded-full bg-blue-50 px-4 py-2">
            <span className="text-sm font-semibold text-blue-600"><FaDiagramProject className="mr-2 inline-block" />Investment Projects</span>
          </div>
          <h1 className="mb-3 text-balance text-2xl font-bold tracking-tight text-slate-950 sm:text-4xl [&_span]:bg-linear-to-r [&_span]:from-blue-600 [&_span]:to-indigo-500 [&_span]:bg-clip-text [&_span]:text-transparent">Investment <span>Projects</span></h1>
          <p className="mx-auto max-w-3xl text-lg text-gray-600">Explore Shariah-compliant investment opportunities across various sectors</p>
        </div>
      </section>

      <section className="sticky top-18 z-40 border-b border-blue-100 bg-white px-4 py-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {FILTER_BUTTONS.map((item) => (
              <Link key={item.key} href={createProjectsHref({ ...filters, filter: item.key, page: 1 })} className={`rounded-full border px-6 py-2.5 text-sm font-medium transition ${filters.filter === item.key ? 'border-blue-600 bg-blue-600 text-white' : 'border-[#d4e2fc] bg-white text-[#1e2f4a] hover:border-blue-600 hover:bg-[#f0f7ff] hover:text-blue-600'}`}>{item.label}</Link>
            ))}
          </div>

          <form action="/projects" className="flex flex-wrap items-center justify-end gap-3 md:flex-1">
            {filters.filter !== 'all' ? <input type="hidden" name="filter" value={filters.filter} /> : null}
            <select name="sort" defaultValue={filters.sort} className="rounded-full border border-blue-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300">
              {SORT_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
            <div className="relative">
              <input type="text" name="search" defaultValue={filters.search} placeholder="Search projects..." className="w-full rounded-full border border-blue-200 py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 sm:w-64" />
              <FaMagnifyingGlass className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-blue-300" />
            </div>
            <button type="submit" className="rounded-full bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700">Apply</button>
          </form>
        </div>
      </section>

      <section className="px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div><p className="text-md text-slate-600">{totalCount} Project{totalCount === 1 ? '' : 's'} found</p></div>
            {hasFilters ? <Link href="/projects" className="rounded-full border border-[#d4e2fc] px-5 py-2 text-sm font-medium text-[#1e2f4a] transition hover:border-blue-600 hover:bg-[#f0f7ff] hover:text-blue-600">Clear Filters</Link> : null}
          </div>

          {projects.length ? (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((project) => <ProjectCard key={project._id} project={project} />)}
            </div>
          ) : (
            <div className="rounded-2xl border border-blue-100 bg-blue-50/40 px-8 py-16 text-center text-slate-500">
              <p className="text-lg font-semibold text-[#103456]">No projects matched your current filter.</p>
              <p className="mt-2 text-sm text-slate-500">Try a different status, search term, or sorting option.</p>
            </div>
          )}

          <Pagination totalPages={totalPages} currentPage={filters.page} filters={filters} />
        </div>
      </section>

      <NewsletterSection newsletter={newsletter} />
    </div>
  );
}
