import { auth } from '@/lib/auth';
import { redirect, notFound } from 'next/navigation';
import dbConnect from '@/lib/db';
import Investment from '@/models/Investment';
import '@/models/Project';
import BankAccount from '@/models/BankAccount';
import RejectedInvestmentEditClient from '@/components/investor/RejectedInvestmentEditClient';

export default async function InvestorRejectedInvestmentEditPage({ params }) {
  const session = await auth();
  if (!session || session.user.role !== 'Investor') redirect('/login');

  const { id } = await params;
  await dbConnect();

  const investment = await Investment.findById(id).populate('project', 'title projectType minInvestment status');
  if (!investment) notFound();
  if (String(investment.investor) !== String(session.user.id)) notFound();

  if (investment.status !== 'Rejected') {
    redirect('/investor/dashboard');
  }

  const bankAccounts = await BankAccount.find({ isActive: true })
    .select('bankName bankHolder bankAccount bankBranch bankRoutingNumber bankType createdAt')
    .sort({ createdAt: -1 });

  return (
    <RejectedInvestmentEditClient
      investment={JSON.parse(JSON.stringify(investment))}
      project={JSON.parse(JSON.stringify(investment.project))}
      bankAccounts={JSON.parse(JSON.stringify(bankAccounts))}
    />
  );
}

