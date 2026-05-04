import { auth } from '@/lib/auth';
import dbConnect from '@/lib/db';
import Project from '@/models/Project';
import BankAccount from '@/models/BankAccount';
import User from '@/models/User';
import { redirect } from 'next/navigation';
import InvestmentProjectsClient from '@/components/investor/InvestmentProjectsClient';

export default async function AdminCreateInvestmentPage({ searchParams }) {
  const session = await auth();
  if (!session || session.user.role !== 'Admin') redirect('/login');
  const params = await searchParams;
  const requestedProjectId = String(params?.projectId || '').trim();
  const requestedInvestorId = String(params?.investorId || '').trim();

  await dbConnect();

  const [activeProjects, bankAccounts, investors] = await Promise.all([
    Project.find({ status: 'Active' })
      .select('title projectType targetAmount collectedAmount minInvestment duration profitPercent status createdAt')
      .sort({ createdAt: -1 }),
    BankAccount.find({ isActive: true })
      .select('bankName bankHolder bankAccount bankBranch bankRoutingNumber bankType createdAt')
      .sort({ createdAt: -1 }),
    User.find({ role: 'Investor', isActive: true })
      .select('name phone address email isActive')
      .sort({ createdAt: -1 }),
  ]);

  return (
    <InvestmentProjectsClient
      isAdmin
      investors={JSON.parse(JSON.stringify(investors))}
      activeProjects={JSON.parse(JSON.stringify(activeProjects))}
      bankAccounts={JSON.parse(JSON.stringify(bankAccounts))}
      initialSelectedProjectId={requestedProjectId}
      initialSelectedInvestorId={requestedInvestorId}
    />
  );
}
