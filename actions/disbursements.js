'use server';

import dbConnect from '@/lib/db';
import ProfitDisbursementList from '@/models/ProfitDisbursementList';
import InvestmentDisbursementList from '@/models/InvestmentDisbursementList';
import Project from '@/models/Project';
import TransactionLog from '@/models/TransactionLog';
import { auth } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import { calculateMudarabaProfit } from '@/lib/calculations';
import { ensureProfitDisbursementCyclesForApprovedInvestments } from '@/lib/profit-disbursement-list';
import { ensureInvestmentDisbursementCyclesForApprovedInvestments } from '@/lib/investment-disbursement-list';

const PENDING_ADMIN_APPROVAL = 'pending_admin_approval';

function isAdminOrManager(session) {
  return Boolean(session && ['Admin', 'Manager'].includes(session.user?.role));
}

function isAdmin(session) {
  return Boolean(session && session.user?.role === 'Admin');
}

function isManager(session) {
  return Boolean(session && session.user?.role === 'Manager');
}

function isPendingAdminApprovalStatus(status) {
  return status === PENDING_ADMIN_APPROVAL || status === 'PendingAdminApproval';
}

function mapProfitRow(row, project) {
  const rawAmount = Number(row.actualProfitOrLoss ?? row.expectedProfit ?? 0);
  return {
    _id: row._id,
    investor: row.investorId,
    investment: row.investmentId,
    cycleNumber: row.cycleNumber,
    profitAmount: rawAmount,
    profitPercent: Number(project?.profitPercent || 0),
    status: row.status,
    projectType: row.projectType,
    cycleStartDate: row.cycleStartDate,
    cycleEndDate: row.cycleEndDate,
    expectedProfit: row.expectedProfit,
    actualProfitOrLoss: row.actualProfitOrLoss,
    pendingFromStatus: row.pendingFromStatus || null,
    markedBy: row.markedBy || null,
    markedAt: row.markedAt || null,
    approvedBy: row.approvedBy || null,
    approvedAt: row.approvedAt || null,
  };
}

// Profit Disbursement
export async function getProfitDisbursements({ projectId = '', status = '', page = 1, limit = 20 } = {}) {
  await dbConnect();
  const query = {};
  if (projectId) query.projectId = projectId;
  if (status) query.status = status;
  const skip = (Number(page) - 1) * Number(limit);

  const [records, total] = await Promise.all([
    ProfitDisbursementList.find(query)
      .sort({ cycleEndDate: -1, createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .populate('investorId', 'name email')
      .populate('projectId', 'title projectType profitPercent')
      .populate('investmentId', 'amount'),
    ProfitDisbursementList.countDocuments(query),
  ]);

  const mapped = records.map((r) => mapProfitRow(r, r.projectId));
  return { records: JSON.parse(JSON.stringify(mapped)), total, pages: Math.ceil(total / Number(limit)) };
}

export async function generateProfitDisbursement(projectId, poolAmountOrNull) {
  const session = await auth();
  if (!isAdminOrManager(session)) return { error: 'Unauthorized' };

  await dbConnect();
  const project = await Project.findById(projectId).select('projectType profitPercent duration profitDisbursementCycle targetAmount');
  if (!project) return { error: 'Project not found' };

  // Idempotent backfill: ensure schedule exists for all approved investments.
  await ensureProfitDisbursementCyclesForApprovedInvestments({ projectId });

  const now = new Date();
  const dueQuery = {
    projectId,
    cycleEndDate: { $lte: now },
    status: { $in: ['Pending', 'Calculated'] },
  };

  const dueRows = await ProfitDisbursementList.find(dueQuery)
    .populate('investorId', 'name email')
    .populate('investmentId', 'amount');

  if (!dueRows.length) {
    return { error: 'No completed cycle found yet for this project' };
  }

  // Murabaha: no new calculations here, just return previously stored rows.
  if (project.projectType === 'Murabaha') {
    const mapped = dueRows
      .sort((a, b) => (a.cycleNumber - b.cycleNumber) || (new Date(a.cycleEndDate) - new Date(b.cycleEndDate)))
      .map((row) => mapProfitRow(row, project));
    return { success: true, count: mapped.length, rows: JSON.parse(JSON.stringify(mapped)) };
  }

  // Musharaka / Mudaraba: calculate only for due rows that are not calculated yet.
  const rowsNeedingCalc = dueRows.filter((row) => row.actualProfitOrLoss === null);
  if (rowsNeedingCalc.length) {
    if (poolAmountOrNull === null || poolAmountOrNull === undefined || Number.isNaN(Number(poolAmountOrNull))) {
      return { error: `Pool amount is required for ${project.projectType} calculation` };
    }

    // Cycle-scoped calculation:
    // calculate only the oldest pending due cycle and distribute by investor ratio.
    const targetCycleNumber = Math.min(...rowsNeedingCalc.map((row) => Number(row.cycleNumber || 1)));
    const cycleRows = rowsNeedingCalc.filter((row) => Number(row.cycleNumber || 1) === targetCycleNumber);
    if (!cycleRows.length) {
      return { error: 'No pending rows found for selected cycle' };
    }

    const targetedAmount = Number(project.targetAmount || 0);
    if (targetedAmount <= 0) {
      return { error: 'Project target amount must be greater than zero' };
    }

    const totalProfitAmount = Number(poolAmountOrNull);
    const bulkOps = [];
    for (const row of cycleRows) {
      const investorInvestment = Number(row.investmentId?.amount || 0);
      const actual = calculateMudarabaProfit(investorInvestment, targetedAmount, totalProfitAmount);
      bulkOps.push({
        updateOne: {
          filter: { _id: row._id, actualProfitOrLoss: null },
          update: {
            $set: {
              actualProfitOrLoss: actual,
              status: 'Calculated',
            },
          },
        },
      });
    }

    if (bulkOps.length) {
      await ProfitDisbursementList.bulkWrite(bulkOps, { ordered: false });
    }
  }

  const refreshedRows = await ProfitDisbursementList.find(dueQuery)
    .sort({ cycleNumber: 1, cycleEndDate: 1 })
    .populate('investorId', 'name email')
    .populate('investmentId', 'amount');

  const mapped = refreshedRows.map((row) => mapProfitRow(row, project));
  revalidatePath('/admin/profit-disbursement');
  return { success: true, count: mapped.length, rows: JSON.parse(JSON.stringify(mapped)) };
}

export async function markProfitPaid(id) {
  const session = await auth();
  if (!isManager(session)) return { error: 'Only Manager can mark as paid' };

  await dbConnect();
  const record = await ProfitDisbursementList.findById(id);
  if (!record) return { error: 'Record not found' };
  if (!['Pending', 'Calculated'].includes(record.status)) {
    return { error: 'Only pending/calculated records can be submitted for approval' };
  }

  await ProfitDisbursementList.findByIdAndUpdate(record._id, {
    status: PENDING_ADMIN_APPROVAL,
    pendingFromStatus: record.status,
    markedBy: session.user.id,
    markedAt: new Date(),
    approvedBy: null,
    approvedAt: null,
    rejectedBy: null,
    rejectedAt: null,
  });

  revalidatePath('/admin/profit-disbursement');
  return { success: true, status: PENDING_ADMIN_APPROVAL };
}

export async function markProfitLoss(id) {
  // Keep for UI compatibility: negative-cycle disbursement confirmation
  return markProfitPaid(id);
}

export async function approveProfitDisbursement(id) {
  const session = await auth();
  if (!isAdmin(session)) return { error: 'Only Admin can approve payment' };

  await dbConnect();
  const record = await ProfitDisbursementList.findById(id);
  if (!record) return { error: 'Record not found' };
  if (!isPendingAdminApprovalStatus(record.status)) {
    return { error: 'Record is not pending admin approval' };
  }

  const amount = Number(record.actualProfitOrLoss ?? record.expectedProfit ?? 0);
  await ProfitDisbursementList.findByIdAndUpdate(record._id, {
    status: 'Disbursed',
    pendingFromStatus: null,
    approvedBy: session.user.id,
    approvedAt: new Date(),
  });

  await TransactionLog.create({
    type: amount >= 0 ? 'ProfitDisbursement' : 'LossDisbursement',
    referenceId: record._id,
    investor: record.investorId,
    project: record.projectId,
    amount,
    description: amount >= 0 ? `Profit of ${amount} disbursed` : `Loss of ${Math.abs(amount)} recorded`,
    performedBy: session.user.id,
  });

  revalidatePath('/admin/profit-disbursement');
  return { success: true, status: 'Disbursed' };
}

export async function rejectProfitDisbursement(id) {
  const session = await auth();
  if (!isAdmin(session)) return { error: 'Only Admin can reject payment' };

  await dbConnect();
  const record = await ProfitDisbursementList.findById(id);
  if (!record) return { error: 'Record not found' };
  if (!isPendingAdminApprovalStatus(record.status)) {
    return { error: 'Record is not pending admin approval' };
  }

  const fallbackStatus = record.pendingFromStatus || 'Pending';
  await ProfitDisbursementList.findByIdAndUpdate(record._id, {
    status: fallbackStatus,
    pendingFromStatus: null,
    rejectedBy: session.user.id,
    rejectedAt: new Date(),
    approvedBy: null,
    approvedAt: null,
  });

  revalidatePath('/admin/profit-disbursement');
  return { success: true, status: fallbackStatus };
}

export async function getPendingProfitDisbursementApprovals({ projectId = '', investorId = '', page = 1, limit = 50 } = {}) {
  await dbConnect();
  const query = { status: { $in: [PENDING_ADMIN_APPROVAL, 'PendingAdminApproval'] } };
  if (projectId) query.projectId = projectId;
  if (investorId) query.investorId = investorId;

  const skip = (Number(page) - 1) * Number(limit);
  const [records, total] = await Promise.all([
    ProfitDisbursementList.find(query)
      .sort({ markedAt: -1, updatedAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .populate('investorId', 'name email')
      .populate('projectId', 'title projectType')
      .populate('investmentId', 'amount')
      .populate('markedBy', 'name email')
      .populate('approvedBy', 'name email'),
    ProfitDisbursementList.countDocuments(query),
  ]);

  const mapped = records.map((row) => ({
    _id: row._id,
    project: row.projectId,
    investor: row.investorId,
    investment: row.investmentId,
    cycleNumber: row.cycleNumber,
    amount: Number(row.actualProfitOrLoss ?? row.expectedProfit ?? 0),
    status: PENDING_ADMIN_APPROVAL,
    markedBy: row.markedBy || null,
    markedAt: row.markedAt || row.updatedAt,
    pendingFromStatus: row.pendingFromStatus || null,
  }));

  return {
    records: JSON.parse(JSON.stringify(mapped)),
    total,
    pages: Math.ceil(total / Number(limit)),
  };
}

export async function getProfitDisbursementHistory({
  projectId = '',
  investorId = '',
  status = '',
  page = 1,
  limit = 20,
} = {}) {
  await dbConnect();
  const query = { status: 'Disbursed' };
  if (projectId) query.projectId = projectId;
  if (investorId) query.investorId = investorId;
  if (status) query.status = status;

  const skip = (Number(page) - 1) * Number(limit);
  const [records, total] = await Promise.all([
    ProfitDisbursementList.find(query)
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .populate('investorId', 'name email')
      .populate('projectId', 'title projectType profitPercent')
      .populate('investmentId', 'amount'),
    ProfitDisbursementList.countDocuments(query),
  ]);

  const mapped = records.map((row) => ({
    _id: row._id,
    paidAt: row.updatedAt,
    project: row.projectId,
    investor: row.investorId,
    investment: row.investmentId,
    cycleNumber: row.cycleNumber,
    profitAmount: Number(row.actualProfitOrLoss ?? row.expectedProfit ?? 0),
    status: row.status,
    paidBy: null,
  }));

  return {
    records: JSON.parse(JSON.stringify(mapped)),
    total,
    pages: Math.ceil(total / Number(limit)),
  };
}

// Investment Disbursement
export async function getInvestmentDisbursements({ projectId = '', status = '', page = 1, limit = 20 } = {}) {
  await dbConnect();
  const query = {};
  if (projectId) query.projectId = projectId;
  if (status) query.status = status;
  const skip = (Number(page) - 1) * Number(limit);

  const [records, total] = await Promise.all([
    InvestmentDisbursementList.find(query)
      .sort({ cycleEndDate: -1, createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .populate('investorId', 'name email')
      .populate('projectId', 'title')
      .populate('investmentId', 'amount'),
    InvestmentDisbursementList.countDocuments(query),
  ]);

  const mapped = records.map((row) => ({
    _id: row._id,
    investor: row.investorId,
    project: row.projectId,
    investment: row.investmentId,
    amount: Number(row.disbursementAmount || 0),
    cycleNumber: row.cycleNumber,
    dueDate: row.cycleEndDate,
    status: row.status,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  }));

  return { records: JSON.parse(JSON.stringify(mapped)), total, pages: Math.ceil(total / Number(limit)) };
}

export async function generateInvestmentDisbursement(projectId) {
  const session = await auth();
  if (!isAdminOrManager(session)) return { error: 'Unauthorized' };

  await dbConnect();
  const project = await Project.findById(projectId).select('title');
  if (!project) return { error: 'Project not found' };

  await ensureInvestmentDisbursementCyclesForApprovedInvestments({ projectId });

  const now = new Date();
  const rows = await InvestmentDisbursementList.find({
    projectId,
    status: 'Pending',
    cycleEndDate: { $lte: now },
  })
    .sort({ cycleNumber: 1, cycleEndDate: 1 })
    .populate('investorId', 'name email')
    .populate('investmentId', 'amount');

  if (!rows.length) return { error: 'No completed investment disbursement cycle found yet' };

  const mapped = rows.map((row) => ({
    _id: row._id,
    investor: row.investorId,
    investment: row.investmentId,
    amount: Number(row.disbursementAmount || 0),
    cycleNumber: row.cycleNumber,
    dueDate: row.cycleEndDate,
    status: row.status,
  }));

  revalidatePath('/admin/investment-disbursement');
  return { success: true, count: mapped.length, rows: JSON.parse(JSON.stringify(mapped)) };
}

export async function markInvestmentDisbursementPaid(id) {
  const session = await auth();
  if (!isManager(session)) return { error: 'Only Manager can mark as paid' };

  await dbConnect();
  const record = await InvestmentDisbursementList.findById(id);
  if (!record) return { error: 'Record not found' };
  if (record.status !== 'Pending') {
    return { error: 'Only pending records can be submitted for approval' };
  }

  await InvestmentDisbursementList.findByIdAndUpdate(record._id, {
    status: PENDING_ADMIN_APPROVAL,
    pendingFromStatus: record.status,
    markedBy: session.user.id,
    markedAt: new Date(),
    approvedBy: null,
    approvedAt: null,
    rejectedBy: null,
    rejectedAt: null,
  });

  revalidatePath('/admin/investment-disbursement');
  return { success: true, status: PENDING_ADMIN_APPROVAL };
}

export async function approveInvestmentDisbursement(id) {
  const session = await auth();
  if (!isAdmin(session)) return { error: 'Only Admin can approve payment' };

  await dbConnect();
  const record = await InvestmentDisbursementList.findById(id);
  if (!record) return { error: 'Record not found' };
  if (!isPendingAdminApprovalStatus(record.status)) {
    return { error: 'Record is not pending admin approval' };
  }

  await InvestmentDisbursementList.findByIdAndUpdate(record._id, {
    status: 'Disbursed',
    pendingFromStatus: null,
    approvedBy: session.user.id,
    approvedAt: new Date(),
  });

  await TransactionLog.create({
    type: 'InvestmentDisbursement',
    referenceId: record._id,
    investor: record.investorId,
    project: record.projectId,
    amount: Number(record.disbursementAmount || 0),
    description: `Investment return of ${record.disbursementAmount} disbursed`,
    performedBy: session.user.id,
  });

  revalidatePath('/admin/investment-disbursement');
  return { success: true, status: 'Disbursed' };
}

export async function rejectInvestmentDisbursement(id) {
  const session = await auth();
  if (!isAdmin(session)) return { error: 'Only Admin can reject payment' };

  await dbConnect();
  const record = await InvestmentDisbursementList.findById(id);
  if (!record) return { error: 'Record not found' };
  if (!isPendingAdminApprovalStatus(record.status)) {
    return { error: 'Record is not pending admin approval' };
  }

  const fallbackStatus = record.pendingFromStatus || 'Pending';
  await InvestmentDisbursementList.findByIdAndUpdate(record._id, {
    status: fallbackStatus,
    pendingFromStatus: null,
    rejectedBy: session.user.id,
    rejectedAt: new Date(),
    approvedBy: null,
    approvedAt: null,
  });

  revalidatePath('/admin/investment-disbursement');
  return { success: true, status: fallbackStatus };
}

export async function getPendingInvestmentDisbursementApprovals({ projectId = '', investorId = '', page = 1, limit = 50 } = {}) {
  await dbConnect();
  const query = { status: { $in: [PENDING_ADMIN_APPROVAL, 'PendingAdminApproval'] } };
  if (projectId) query.projectId = projectId;
  if (investorId) query.investorId = investorId;

  const skip = (Number(page) - 1) * Number(limit);
  const [records, total] = await Promise.all([
    InvestmentDisbursementList.find(query)
      .sort({ markedAt: -1, updatedAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .populate('investorId', 'name email')
      .populate('projectId', 'title')
      .populate('investmentId', 'amount')
      .populate('markedBy', 'name email')
      .populate('approvedBy', 'name email'),
    InvestmentDisbursementList.countDocuments(query),
  ]);

  const mapped = records.map((row) => ({
    _id: row._id,
    project: row.projectId,
    investor: row.investorId,
    investment: row.investmentId,
    cycleNumber: row.cycleNumber,
    amount: Number(row.disbursementAmount || 0),
    status: PENDING_ADMIN_APPROVAL,
    markedBy: row.markedBy || null,
    markedAt: row.markedAt || row.updatedAt,
    pendingFromStatus: row.pendingFromStatus || null,
  }));

  return {
    records: JSON.parse(JSON.stringify(mapped)),
    total,
    pages: Math.ceil(total / Number(limit)),
  };
}

export async function getInvestmentDisbursementHistory({
  projectId = '',
  investorId = '',
  page = 1,
  limit = 20,
} = {}) {
  await dbConnect();
  const query = { status: 'Disbursed' };
  if (projectId) query.projectId = projectId;
  if (investorId) query.investorId = investorId;

  const skip = (Number(page) - 1) * Number(limit);
  const [records, total] = await Promise.all([
    InvestmentDisbursementList.find(query)
      .sort({ updatedAt: -1, cycleEndDate: -1 })
      .skip(skip)
      .limit(Number(limit))
      .populate('investorId', 'name email')
      .populate('projectId', 'title')
      .populate('investmentId', 'amount'),
    InvestmentDisbursementList.countDocuments(query),
  ]);

  const mapped = records.map((row) => ({
    _id: row._id,
    paidAt: row.updatedAt,
    investor: row.investorId,
    project: row.projectId,
    investment: row.investmentId,
    amount: Number(row.disbursementAmount || 0),
    cycleNumber: row.cycleNumber,
    status: row.status,
  }));

  return {
    records: JSON.parse(JSON.stringify(mapped)),
    total,
    pages: Math.ceil(total / Number(limit)),
  };
}
