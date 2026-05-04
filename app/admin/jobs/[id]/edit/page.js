import { notFound } from 'next/navigation';
import { getJobById } from '@/actions/jobs';
import JobEditorClient from '@/components/JobEditorClient';

export default async function EditJobPage({ params }) {
  const { id } = await params;
  const job = await getJobById(id);
  if (!job) notFound();
  return <JobEditorClient mode="edit" job={job} />;
}
