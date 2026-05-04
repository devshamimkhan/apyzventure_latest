'use server';

import dbConnect from '@/lib/db';
import Project from '@/models/Project';
import Investment from '@/models/Investment';
import User from '@/models/User';
import TransactionLog from '@/models/TransactionLog';
import { auth } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

export async function getDashboardStats() {
  await dbConnect();
  const [totalProjects, totalInvestors, activeProjects, completedProjects, investments, recentLogs] = await Promise.all([
    Project.countDocuments(),
    User.countDocuments({ role: 'Investor' }),
    Project.countDocuments({ status: 'Active' }),
    Project.countDocuments({ status: 'Completed' }),
    Investment.find({ status: 'Approved' }).select('amount'),
    TransactionLog.find().sort({ createdAt: -1 }).limit(10)
      .populate('investor', 'name')
      .populate('project', 'title'),
  ]);
  const totalInvestment = investments.reduce((sum, inv) => sum + inv.amount, 0);
  const projectTypeDist = await Project.aggregate([
    { $group: { _id: '$projectType', count: { $sum: 1 } } },
  ]);
  // Monthly investment aggregation (last 6 months)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
  const monthlyInvestment = await Investment.aggregate([
    { $match: { status: 'Approved', createdAt: { $gte: sixMonthsAgo } } },
    { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, total: { $sum: '$amount' } } },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);
  return {
    totalProjects,
    totalInvestors,
    activeProjects,
    completedProjects,
    totalInvestment,
    projectTypeDist,
    monthlyInvestment,
    recentLogs: JSON.parse(JSON.stringify(recentLogs)),
  };
}
