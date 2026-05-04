import { auth } from '@/lib/auth';
import dbConnect from '@/lib/db';
import Project from '@/models/Project';
import BankAccount from '@/models/BankAccount';
import User from '@/models/User';
import { redirect } from 'next/navigation';
import InvestmentProjectsClient from '@/components/investor/InvestmentProjectsClient';

export default async function InvestorInvestmentProjectsPage({ searchParams }) {
  const session = await auth();
  if (!session || session.user.role !== 'Investor') redirect('/login');
  const params = await searchParams;
  const requestedProjectId = String(params?.projectId || '').trim();

  await dbConnect();
  const investorId = session.user.id;

  const [investor, activeProjects, bankAccounts] = await Promise.all([
    User.findById(investorId).select('name phone address email isActive'),
    Project.find({ status: 'Active' })
      .select('title projectType targetAmount collectedAmount minInvestment duration profitPercent status createdAt')
      .sort({ createdAt: -1 }),
    BankAccount.find({ isActive: true })
      .select('bankName bankHolder bankAccount bankBranch bankRoutingNumber bankType createdAt')
      .sort({ createdAt: -1 }),
  ]);

  if (!investor || !investor.isActive) redirect('/login');

  return (
    <InvestmentProjectsClient
      investor={JSON.parse(JSON.stringify(investor))}
      activeProjects={JSON.parse(JSON.stringify(activeProjects))}
      bankAccounts={JSON.parse(JSON.stringify(bankAccounts))}
      initialSelectedProjectId={requestedProjectId}
    />
  );
}
