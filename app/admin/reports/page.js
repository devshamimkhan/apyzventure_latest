import { getProjects } from '@/actions/projects';
import { getInvestors } from '@/actions/investors';
import ReportsClient from '@/components/ReportsClient';

export default async function ReportsPage() {
  const [{ projects }, { investors }] = await Promise.all([
    getProjects({ limit: 500 }),
    getInvestors({ limit: 500 }),
  ]);
  return <ReportsClient projects={projects} investors={investors} />;
}
