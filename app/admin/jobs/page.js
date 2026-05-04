import { getJobs } from '@/actions/jobs';
import JobsClient from '@/components/JobsClient';

export default async function JobsPage() {
  const { jobs, total } = await getJobs({ limit: 50 });
  return <JobsClient jobs={jobs} total={total} />;
}
