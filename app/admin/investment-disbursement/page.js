import { getProjects } from '@/actions/projects';
import { getInvestors } from '@/actions/investors';
import { getInvestmentDisbursementHistory, getPendingInvestmentDisbursementApprovals } from '@/actions/disbursements';
import InvestmentDisbursementClient from '@/components/InvestmentDisbursementClient';
import { auth } from '@/lib/auth';

export default async function InvestmentDisbursementPage() {
  const [session, { projects }, { investors }, history, pendingApprovals] = await Promise.all([
    auth(),
    getProjects({ status: 'Active', limit: 100 }),
    getInvestors({ page: 1, limit: 500 }),
    getInvestmentDisbursementHistory({ page: 1, limit: 50 }),
    getPendingInvestmentDisbursementApprovals({ page: 1, limit: 100 }),
  ]);

  return (
    <InvestmentDisbursementClient
      projects={projects}
      investors={investors}
      initialHistory={history.records}
      initialPendingApprovals={pendingApprovals.records}
      userRole={session?.user?.role || ''}
    />
  );
}
