'use server';

import dbConnect from '@/lib/db';
import Investment from '@/models/Investment';
import ProfitDisbursementList from '@/models/ProfitDisbursementList';
import InvestmentDisbursementList from '@/models/InvestmentDisbursementList';
import User from '@/models/User';
import { auth } from '@/lib/auth';

function toSafeNumber(value) {
  const num = Number(value);
  return Number.isFinite(num) ? num : 0;
}

function roundCurrency(value) {
  return Math.round((toSafeNumber(value) + Number.EPSILON) * 100) / 100;
}

function getRefId(ref) {
  if (!ref) return '';
  if (typeof ref === 'string') return ref;
  if (typeof ref === 'object' && ref._id) return String(ref._id);
  return String(ref);
}

function getRefName(ref, fallback = '-') {
  if (!ref) return fallback;
  if (typeof ref === 'string') return fallback;
  return String(ref.name || ref.title || fallback);
}

export async function getReportInvestorsByProject(projectId = '') {
  await dbConnect();
  const session = await auth();
  if (!session || !['Admin', 'Manager'].includes(session.user.role)) return { error: 'Unauthorized' };

  const normalizedProjectId = String(projectId || '').trim();
  if (!normalizedProjectId) return { investors: [] };

  const investorIds = await Investment.distinct('investor', {
    project: normalizedProjectId,
    status: 'Approved',
  });

  if (!investorIds.length) return { investors: [] };

  const investors = await User.find({
    _id: { $in: investorIds },
    role: 'Investor',
    isActive: true,
  })
    .select('name email phone')
    .sort({ name: 1 });

  return {
    investors: JSON.parse(JSON.stringify(investors)),
  };
}

export async function getReports({ startDate = '', endDate = '', projectId = '', investorId = '' } = {}) {
  await dbConnect();
  const session = await auth();
  if (!session || !['Admin', 'Manager'].includes(session.user.role)) return { error: 'Unauthorized' };

  const dateFilter = {};
  if (startDate) dateFilter.$gte = new Date(startDate);
  if (endDate) {
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);
    dateFilter.$lte = end;
  }

  const profitQuery = {};
  if (projectId) profitQuery.projectId = projectId;
  if (investorId) profitQuery.investorId = investorId;
  if (startDate || endDate) profitQuery.cycleEndDate = dateFilter;

  const invDisbQuery = {};
  if (projectId) invDisbQuery.projectId = projectId;
  if (investorId) invDisbQuery.investorId = investorId;
  if (startDate || endDate) invDisbQuery.cycleEndDate = dateFilter;

  const investmentQuery = {
    status: 'Approved',
    ...(projectId ? { project: projectId } : {}),
    ...(investorId ? { investor: investorId } : {}),
  };
  if (startDate || endDate) investmentQuery.investmentDate = dateFilter;

  const [profitRecordsRaw, invDisbRecordsRaw, approvedInvestments] = await Promise.all([
    ProfitDisbursementList.find(profitQuery)
      .populate('investorId', 'name')
      .populate('projectId', 'title')
      .populate('investmentId', 'amount')
      .sort({ cycleEndDate: -1, createdAt: -1 }),
    InvestmentDisbursementList.find(invDisbQuery)
      .populate('investorId', 'name')
      .populate('projectId', 'title')
      .populate('investmentId', 'amount')
      .sort({ cycleEndDate: -1, createdAt: -1 }),
    Investment.find(investmentQuery)
      .populate('investor', 'name email')
      .populate('project', 'title projectType profitPercent')
      .sort({ investmentDate: -1, createdAt: -1 }),
  ]);

  const profitRecords = profitRecordsRaw.map((row) => {
    const amount = toSafeNumber(row.actualProfitOrLoss ?? row.expectedProfit ?? 0);
    const disbursementType = amount < 0 ? 'Loss' : 'Profit';
    return {
      _id: row._id,
      disbursementType,
      investor: row.investorId,
      project: row.projectId,
      investment: row.investmentId,
      cycleNumber: row.cycleNumber,
      profitAmount: amount,
      status: row.status,
      createdAt: row.cycleEndDate || row.createdAt,
    };
  });

  const profitPaidTotal = profitRecords
    .filter((r) => r.status === 'Disbursed' && r.profitAmount > 0)
    .reduce((sum, r) => roundCurrency(sum + toSafeNumber(r.profitAmount)), 0);

  const lossTotal = profitRecords
    .filter((r) => r.status === 'Disbursed' && r.profitAmount < 0)
    .reduce((sum, r) => roundCurrency(sum + Math.abs(toSafeNumber(r.profitAmount))), 0);

  const invDisbRecords = invDisbRecordsRaw.map((row) => ({
    _id: row._id,
    investor: row.investorId,
    project: row.projectId,
    investment: row.investmentId,
    amount: toSafeNumber(row.disbursementAmount || 0),
    cycleNumber: row.cycleNumber,
    status: row.status === 'Disbursed' ? 'Paid' : row.status,
    createdAt: row.cycleEndDate || row.createdAt,
  }));

  const investmentReturnedTotal = invDisbRecords
    .filter((r) => r.status === 'Paid')
    .reduce((sum, r) => roundCurrency(sum + toSafeNumber(r.amount || 0)), 0);

  const investorMap = new Map();
  const ensureInvestorSummary = (investorRef) => {
    const id = getRefId(investorRef);
    if (!id) return null;
    if (!investorMap.has(id)) {
      investorMap.set(id, {
        investorId: id,
        investorName: getRefName(investorRef, '-'),
        totalInvestedAmount: 0,
        investmentPaidAmount: 0,
        investmentDueAmount: 0,
        totalProfitEarned: 0,
        profitPaidAmount: 0,
        profitDueAmount: 0,
        completedProfitPaymentCycles: 0,
        _completedCycleKeys: new Set(),
      });
    } else {
      const existing = investorMap.get(id);
      if (existing.investorName === '-' && getRefName(investorRef, '-') !== '-') {
        existing.investorName = getRefName(investorRef, '-');
      }
    }
    return investorMap.get(id);
  };

  approvedInvestments.forEach((row) => {
    const summary = ensureInvestorSummary(row.investor);
    if (!summary) return;
    const investedAmount = roundCurrency(row.amount);
    summary.totalInvestedAmount = roundCurrency(summary.totalInvestedAmount + investedAmount);

    // For Murabaha, total profit is fixed by formula (investment * profit%),
    // so we compute it directly to avoid cumulative per-cycle rounding drift.
    if (String(row.project?.projectType || '') === 'Murabaha') {
      const murabahaProfit = roundCurrency((investedAmount * toSafeNumber(row.project?.profitPercent || 0)) / 100);
      summary.totalProfitEarned = roundCurrency(summary.totalProfitEarned + murabahaProfit);
    }
  });

  profitRecordsRaw.forEach((row) => {
    const summary = ensureInvestorSummary(row.investorId);
    if (!summary) return;
    const amount = roundCurrency(row.actualProfitOrLoss ?? row.expectedProfit ?? 0);
    const isPositiveProfit = amount > 0;
    if (!isPositiveProfit) return;

    if (String(row.projectType || '') !== 'Murabaha') {
      summary.totalProfitEarned = roundCurrency(summary.totalProfitEarned + amount);
    }

    const isDisbursed = String(row.status || '') === 'Disbursed';
    if (isDisbursed) {
      summary.profitPaidAmount = roundCurrency(summary.profitPaidAmount + amount);
      const cycleKey = `${getRefId(row.investmentId)}:${Number(row.cycleNumber || 0)}`;
      if (cycleKey && !summary._completedCycleKeys.has(cycleKey)) {
        summary._completedCycleKeys.add(cycleKey);
      }
    }
  });

  invDisbRecordsRaw.forEach((row) => {
    const summary = ensureInvestorSummary(row.investorId);
    if (!summary) return;
    const amount = roundCurrency(row.disbursementAmount || 0);
    const isDisbursed = String(row.status || '') === 'Disbursed';
    if (isDisbursed) {
      summary.investmentPaidAmount = roundCurrency(summary.investmentPaidAmount + amount);
    }
  });

  const investorSummaries = Array.from(investorMap.values())
    .map((row) => ({
      investorId: row.investorId,
      investorName: row.investorName,
      totalInvestedAmount: roundCurrency(row.totalInvestedAmount),
      investmentPaidAmount: roundCurrency(row.investmentPaidAmount),
      investmentDueAmount: roundCurrency(Math.max(0, row.totalInvestedAmount - row.investmentPaidAmount)),
      totalProfitEarned: roundCurrency(row.totalProfitEarned),
      profitPaidAmount: roundCurrency(row.profitPaidAmount),
      profitDueAmount: roundCurrency(Math.max(0, row.totalProfitEarned - row.profitPaidAmount)),
      completedProfitPaymentCycles: row._completedCycleKeys.size,
    }))
    .sort((a, b) => {
      if (b.totalInvestedAmount !== a.totalInvestedAmount) {
        return b.totalInvestedAmount - a.totalInvestedAmount;
      }
      return a.investorName.localeCompare(b.investorName);
    });

  const totalInvestedAmount = investorSummaries
    .reduce((sum, row) => roundCurrency(sum + toSafeNumber(row.totalInvestedAmount)), 0);
  const profitDueTotal = investorSummaries
    .reduce((sum, row) => roundCurrency(sum + toSafeNumber(row.profitDueAmount)), 0);
  const investmentDueTotal = investorSummaries
    .reduce((sum, row) => roundCurrency(sum + toSafeNumber(row.investmentDueAmount)), 0);

  return {
    summary: {
      totalInvestedAmount,
      profitPaidTotal,
      profitDueTotal,
      lossTotal,
      investmentReturnedTotal,
      investmentDueTotal,
      activeInvestments: approvedInvestments.length,
      investorCount: investorSummaries.length,
    },
    investorSummaries: JSON.parse(JSON.stringify(investorSummaries)),
    profitRecords: JSON.parse(JSON.stringify(profitRecords)),
    invDisbRecords: JSON.parse(JSON.stringify(invDisbRecords)),
  };
}
