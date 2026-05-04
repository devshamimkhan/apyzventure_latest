import dbConnect from '@/lib/db';
import CMSPage from '@/models/CMSPage';
import Project from '@/models/Project';
import ProjectsPage from '@/components/projects/ProjectsPage';
import { normalizeHomePageContent } from '@/lib/home-page-content';

const PAGE_SIZE = 9;

function toPlain(value) {
  return JSON.parse(JSON.stringify(value));
}

function normalizeProjectFilters(searchParams = {}) {
  const filter = ['all', 'active', 'completed', 'upcoming'].includes(String(searchParams.filter || '').toLowerCase())
    ? String(searchParams.filter).toLowerCase()
    : 'all';
  const sort = ['latest', 'roi-high', 'min-low', 'ending-soon'].includes(String(searchParams.sort || '').toLowerCase())
    ? String(searchParams.sort).toLowerCase()
    : 'latest';
  const search = String(searchParams.search || '').trim();
  const page = Math.max(1, Number.parseInt(String(searchParams.page || '1'), 10) || 1);
  return { filter, sort, search, page };
}

function buildProjectQuery(filters) {
  const query = { status: { $in: ['Active', 'Completed', 'Suspended'] } };

  if (filters.filter === 'active') query.status = 'Active';
  if (filters.filter === 'completed') query.status = 'Completed';
  if (filters.filter === 'upcoming') query.status = 'Suspended';

  if (filters.search) {
    query.$or = [
      { title: { $regex: filters.search, $options: 'i' } },
      { description: { $regex: filters.search, $options: 'i' } },
      { projectType: { $regex: filters.search, $options: 'i' } },
      { status: { $regex: filters.search, $options: 'i' } },
    ];
  }

  return query;
}

function buildProjectSort(sort) {
  if (sort === 'roi-high') return { profitPercent: -1, createdAt: -1 };
  if (sort === 'min-low') return { minInvestment: 1, createdAt: -1 };
  if (sort === 'ending-soon') return { duration: 1, createdAt: -1 };
  return { createdAt: -1 };
}

async function getProjects(filters) {
  const query = buildProjectQuery(filters);
  const [projects, totalCount] = await Promise.all([
    Project.find(query)
      .sort(buildProjectSort(filters.sort))
      .skip((filters.page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .lean(),
    Project.countDocuments(query),
  ]);

  return { projects: toPlain(projects), totalCount };
}

async function getNewsletterContent() {
  const page = await CMSPage.findOne({ pageKey: 'home' }).select('content').lean();
  return normalizeHomePageContent(page?.content).newsletter;
}

export default async function ProjectsRoute({ searchParams }) {
  await dbConnect();
  const filters = normalizeProjectFilters(await searchParams);
  const [{ projects, totalCount }, newsletter] = await Promise.all([
    getProjects(filters),
    getNewsletterContent(),
  ]);

  return <ProjectsPage projects={projects} newsletter={newsletter} filters={filters} totalCount={totalCount} />;
}
