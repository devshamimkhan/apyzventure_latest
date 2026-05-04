import { notFound } from 'next/navigation';
import { headers } from 'next/headers';

import { auth } from '@/lib/auth';
import dbConnect from '@/lib/db';
import CMSPage from '@/models/CMSPage';
import Project from '@/models/Project';
import ProjectDetailPage from '@/components/projects/ProjectDetailPage';
import { normalizeHomePageContent } from '@/lib/home-page-content';

function toPlain(value) {
  return JSON.parse(JSON.stringify(value));
}

async function getNewsletterContent() {
  const page = await CMSPage.findOne({ pageKey: 'home' }).select('content').lean();
  return normalizeHomePageContent(page?.content).newsletter;
}

function buildAbsoluteUrl(slug, headersList) {
  const host = headersList.get('x-forwarded-host') || headersList.get('host') || 'localhost:3000';
  const protocol = headersList.get('x-forwarded-proto') || (host.includes('localhost') ? 'http' : 'https');
  return `${protocol}://${host}/projects/${slug}`;
}

export default async function ProjectDetailRoute({ params }) {
  await dbConnect();
  const { slug } = await params;

  const projectDoc = await Project.findOne({
    slug,
    status: { $in: ['Active', 'Completed', 'Suspended'] },
  }).lean();

  if (!projectDoc) notFound();

  const project = toPlain(projectDoc);
  const [session, newsletter] = await Promise.all([auth(), getNewsletterContent()]);
  const absoluteUrl = buildAbsoluteUrl(slug, await headers());
  const selectedProjectUrl = `/investor/investment-projects?projectId=${encodeURIComponent(String(project._id))}`;
  const investHref = session ? selectedProjectUrl : `/login?callbackUrl=${encodeURIComponent(selectedProjectUrl)}`;

  return <ProjectDetailPage project={project} newsletter={newsletter} absoluteUrl={absoluteUrl} investHref={investHref} />;
}
