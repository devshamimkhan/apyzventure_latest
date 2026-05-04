'use server';

import { auth } from '@/lib/auth';
import dbConnect from '@/lib/db';
import ProfitDisbursementList from '@/models/ProfitDisbursementList';
import { revalidatePath } from 'next/cache';
import {
  ensureProfitDisbursementCyclesForApprovedInvestments,
  processDueProfitDisbursementCalculations,
} from '@/lib/profit-disbursement-list';

function isAdminOrManager(session) {
  return Boolean(session && ['Admin', 'Manager'].includes(session.user?.role));
}

export async function getProfitDisbursementList({
  projectId = '',
  investorId = '',
  status = '',
  page = 1,
  limit = 20,
} = {}) {
  await dbConnect();
  const query = {};
  if (projectId) query.projectId = projectId;
  if (investorId) query.investorId = investorId;
  if (status) query.status = status;

  const skip = (Number(page) - 1) * Number(limit);
  const [records, total] = await Promise.all([
    ProfitDisbursementList.find(query)
      .sort({ cycleEndDate: -1, createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .populate('projectId', 'title projectType')
      .populate('investorId', 'name email')
      .populate('investmentId', 'amount approvedAt'),
    ProfitDisbursementList.countDocuments(query),
  ]);

  return {
    records: JSON.parse(JSON.stringify(records)),
    total,
    pages: Math.ceil(total / Number(limit)),
  };
}

export async function markProfitDisbursementAsDisbursed(id) {
  const session = await auth();
  if (!isAdminOrManager(session)) return { error: 'Unauthorized' };

  await dbConnect();
  const record = await ProfitDisbursementList.findById(id);
  if (!record) return { error: 'Record not found' };
  if (record.status !== 'Calculated') {
    return { error: 'Only calculated profit records can be marked as disbursed' };
  }

  record.status = 'Disbursed';
  await record.save();

  revalidatePath('/admin/profit-disbursement');
  return { success: true };
}

export async function backfillProfitDisbursementCycles({ projectId = '' } = {}) {
  const session = await auth();
  if (!isAdminOrManager(session)) return { error: 'Unauthorized' };

  const result = await ensureProfitDisbursementCyclesForApprovedInvestments({ projectId });
  revalidatePath('/admin/profit-disbursement');
  return result;
}

export async function runDueProfitCalculationJob({ projectProfitOrLossById = {}, limit = 500 } = {}) {
  const session = await auth();
  if (!isAdminOrManager(session)) return { error: 'Unauthorized' };

  const result = await processDueProfitDisbursementCalculations({
    projectProfitOrLossById,
    limit,
  });
  revalidatePath('/admin/profit-disbursement');
  return result;
}

