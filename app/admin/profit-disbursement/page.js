import { getProjects } from '@/actions/projects';
import { getInvestors } from '@/actions/investors';
import { getPendingProfitDisbursementApprovals, getProfitDisbursementHistory } from '@/actions/disbursements';
import ProfitDisbursementClient from '@/components/ProfitDisbursementClient';
import { auth } from '@/lib/auth';

export default async function ProfitDisbursementPage() {
  const [session, { projects }, { investors }, history, pendingApprovals] = await Promise.all([
    auth(),
    getProjects({ status: 'Active', limit: 100 }),
    getInvestors({ page: 1, limit: 500 }),
    getProfitDisbursementHistory({ page: 1, limit: 50 }),
    getPendingProfitDisbursementApprovals({ page: 1, limit: 100 }),
  ]);

  return (
    <ProfitDisbursementClient
      projects={projects}
      investors={investors}
      initialHistory={history.records}
      initialPendingApprovals={pendingApprovals.records}
      userRole={session?.user?.role || ''}
    />
  );
}
