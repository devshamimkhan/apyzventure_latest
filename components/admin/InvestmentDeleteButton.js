'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import Icon from '@/components/Icon';
import { deleteInvestmentByAdmin } from '@/actions/investments';

export default function InvestmentDeleteButton({ investmentId, status }) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleDelete() {
    const isApproved = String(status || '') === 'Approved';
    const message = isApproved
      ? 'Delete this approved investment? This will also remove generated disbursement schedules.'
      : 'Delete this investment?';

    if (!confirm(message)) return;

    startTransition(async () => {
      const result = await deleteInvestmentByAdmin(investmentId);
      if (result?.error) {
        toast.error(result.error);
        return;
      }
      toast.success('Investment deleted');
      router.refresh();
    });
  }

  return (
    <button
      type="button"
      className="action-btn action-delete"
      onClick={handleDelete}
      disabled={isPending}
      title="Delete investment"
      aria-label="Delete investment"
    >
      <Icon className="fas fa-trash"></Icon> Delete
    </button>
  );
}
