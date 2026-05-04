import { getProject } from '@/actions/projects';
import EditProjectClient from '@/components/EditProjectClient';
import { notFound } from 'next/navigation';

export default async function EditProjectPage({ params }) {
  const { id } = await params;
  const project = await getProject(id);
  if (!project) notFound();
  return <EditProjectClient project={project} projectId={id} />;
}
