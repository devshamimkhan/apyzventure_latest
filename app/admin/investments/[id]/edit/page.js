import { auth } from '@/lib/auth';
import dbConnect from '@/lib/db';
import Investment from '@/models/Investment';
import Project from '@/models/Project';
import BankAccount from '@/models/BankAccount';
import User from '@/models/User';
import InvestmentProjectsClient from '@/components/investor/InvestmentProjectsClient';
import { notFound, redirect } from 'next/navigation';

export default async function AdminEditInvestmentPage({ params }) {
  const session = await auth();
  if (!session || session.user.role !== 'Admin') redirect('/login');

  const { id } = await params;
  await dbConnect();

  const investment = await Investment.findById(id)
    .populate('investor', 'name phone address email isActive role')
    .populate('project', 'title projectType targetAmount collectedAmount minInvestment duration profitPercent status createdAt');
  if (!investment) notFound();

  const currentInvestorId = String(investment.investor?._id || investment.investor || '');
  const currentProjectId = String(investment.project?._id || investment.project || '');

  const [activeProjects, bankAccounts, investors] = await Promise.all([
    Project.find({
      $or: [
        { status: 'Active' },
        { _id: currentProjectId },
      ],
    })
      .select('title projectType targetAmount collectedAmount minInvestment duration profitPercent status createdAt')
      .sort({ createdAt: -1 }),
    BankAccount.find({ isActive: true })
      .select('bankName bankHolder bankAccount bankBranch bankRoutingNumber bankType createdAt')
      .sort({ createdAt: -1 }),
    User.find({
      role: 'Investor',
      $or: [
        { isActive: true },
        { _id: currentInvestorId },
      ],
    })
      .select('name phone address email isActive role')
      .sort({ createdAt: -1 }),
  ]);

  return (
    <InvestmentProjectsClient
      isAdmin
      investors={JSON.parse(JSON.stringify(investors))}
      activeProjects={JSON.parse(JSON.stringify(activeProjects))}
      bankAccounts={JSON.parse(JSON.stringify(bankAccounts))}
      initialSelectedProjectId={currentProjectId}
      initialSelectedInvestorId={currentInvestorId}
      initialInvestmentId={String(id)}
      initialInvestment={JSON.parse(JSON.stringify(investment))}
    />
  );
}
