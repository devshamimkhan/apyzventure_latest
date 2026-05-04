import { headers } from 'next/headers';
import { notFound } from 'next/navigation';

import dbConnect from '@/lib/db';
import JobDetailPage from '@/components/career/JobDetailPage';
import Job from '@/models/Job';

function toPlain(value) {
  return JSON.parse(JSON.stringify(value));
}

function buildAbsoluteUrl(slug, headersList) {
  const host = headersList.get('x-forwarded-host') || headersList.get('host') || 'localhost:3000';
  const protocol = headersList.get('x-forwarded-proto') || (host.includes('localhost') ? 'http' : 'https');
  return `${protocol}://${host}/career/${slug}`;
}

export default async function CareerJobDetailRoute({ params }) {
  await dbConnect();
  const { slug } = await params;

  const jobDoc = await Job.findOne({
    slug,
    status: 'published',
  }).lean();

  if (!jobDoc) notFound();

  const job = toPlain(jobDoc);
  const absoluteUrl = buildAbsoluteUrl(slug, await headers());

  return <JobDetailPage job={job} absoluteUrl={absoluteUrl} />;
}
