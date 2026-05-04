import dbConnect from '@/lib/db';
import CareerPage from '@/components/career/CareerPage';
import { normalizeCareerPageContent } from '@/lib/career-page-content';
import CMSPage from '@/models/CMSPage';
import Job from '@/models/Job';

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

function excerpt(value, limit = 220) {
  const text = stripHtml(value);
  if (text.length <= limit) return text;
  return `${text.slice(0, limit).trimEnd()}...`;
}

function formatPublishDate(value) {
  if (!value) return 'Recently published';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Recently published';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

async function getPublishedJobs() {
  const jobs = await Job.find({ status: 'published' })
    .select('title description applicationFormUrl publishDate slug')
    .sort({ publishDate: -1, createdAt: -1 })
    .lean();

  return jobs.map((job) => ({
    _id: String(job._id),
    title: job.title || 'Untitled Role',
    description: excerpt(job.description),
    applicationFormUrl: String(job.applicationFormUrl || '').trim(),
    publishDate: formatPublishDate(job.publishDate),
    slug: String(job.slug || '').trim(),
  }));
}

export default async function CareerRoute() {
  await dbConnect();
  const [page, jobs] = await Promise.all([
    CMSPage.findOne({ pageKey: 'career' }).lean(),
    getPublishedJobs(),
  ]);

  const content = normalizeCareerPageContent(page?.content);

  return <CareerPage content={content} jobs={jobs} />;
}
