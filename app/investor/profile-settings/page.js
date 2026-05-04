import { auth } from '@/lib/auth';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import Investment from '@/models/Investment';
import { redirect } from 'next/navigation';
import InvestorProfileClient from '@/components/investor/InvestorProfileClient';

export default async function InvestorProfileSettingsPage() {
  const session = await auth();
  if (!session || session.user.role !== 'Investor') redirect('/login');

  await dbConnect();
  const investorId = session.user.id;

  const [investor, approvedInvestments] = await Promise.all([
    User.findById(investorId).select('name email phone address createdAt isActive'),
    Investment.find({ investor: investorId, status: 'Approved' }).select('amount'),
  ]);

  if (!investor || !investor.isActive) redirect('/login');

  const totalInvested = approvedInvestments.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const memberSince = new Date(investor.createdAt).toLocaleDateString();

  return (
    <InvestorProfileClient
      investor={JSON.parse(JSON.stringify(investor))}
      stats={{
        approvedInvestments: approvedInvestments.length,
        totalInvested,
        memberSince,
      }}
    />
  );
}

