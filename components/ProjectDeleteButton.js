'use client';
import Icon from '@/components/Icon';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { deleteProject } from '@/actions/projects';
import toast from 'react-hot-toast';

export default function ProjectDeleteButton({ projectId }) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleDelete() {
    if (!confirm('Delete this project?')) return;
    startTransition(async () => {
      const result = await deleteProject(projectId);
      if (result?.error) {
        toast.error(result.error);
        return;
      }
      toast.success('Project deleted');
      router.refresh();
    });
  }

  return (
    <button
      type="button"
      className="action-btn action-delete"
      onClick={handleDelete}
      disabled={isPending}
      aria-label="Delete project"
      title="Delete project"
    >
      <Icon className="fas fa-trash"></Icon>
    </button>
  );
}





