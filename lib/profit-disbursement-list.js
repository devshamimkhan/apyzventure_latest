import dbConnect from '@/lib/db';
import Investment from '@/models/Investment';
import Project from '@/models/Project';
import ProfitDisbursementList from '@/models/ProfitDisbursementList';
import { cycleToMonths, isAtMaturityCycle } from '@/lib/calculations';

function roundCurrency(value) {
  return Math.round((Number(value || 0) + Number.EPSILON) * 100) / 100;
}

function distributeAmountAcrossCycles(totalAmount, totalCycles) {
  const safeCycles = Math.max(1, Number(totalCycles || 1));
  const totalCents = Math.round(roundCurrency(totalAmount) * 100);
  const baseCents = Math.floor(totalCents / safeCycles);
  let remainder = totalCents - (baseCents * safeCycles);

  return Array.from({ length: safeCycles }, () => {
    const cents = baseCents + (remainder > 0 ? 1 : 0);
    if (remainder > 0) remainder -= 1;
    return cents / 100;
  });
}

function addMonths(dateValue, months) {
  const d = new Date(dateValue);
  const day = d.getDate();
  d.setMonth(d.getMonth() + months);
  if (d.getDate() < day) d.setDate(0);
  return d;
}

function buildCyclesForInvestment(investment, project) {
  const anchorDate = investment.investmentDate || investment.approvedAt || investment.createdAt;
  if (!anchorDate) return [];

  const totalDurationMonths = Number(project.duration || 0);
  if (totalDurationMonths <= 0) return [];

  const cycleMonths = Math.max(1, Number(cycleToMonths(project.profitDisbursementCycle, totalDurationMonths)));
  const totalCycles = isAtMaturityCycle(project.profitDisbursementCycle)
    ? 1
    : Math.max(1, Math.floor(totalDurationMonths / cycleMonths));

  const murabahaCycleProfits = project.projectType === 'Murabaha'
    ? distributeAmountAcrossCycles(
      (Number(investment.amount || 0) * Number(project.profitPercent || 0)) / 100,
      totalCycles
    )
    : [];

  const rows = [];
  for (let cycle = 1; cycle <= totalCycles; cycle++) {
    const startOffset = (cycle - 1) * cycleMonths;
    const start = addMonths(anchorDate, startOffset);
    const end = addMonths(start, cycleMonths);

    let expectedProfit = null;
    if (project.projectType === 'Murabaha') {
      expectedProfit = roundCurrency(murabahaCycleProfits[cycle - 1] || 0);
    }

    rows.push({
      projectId: project._id,
      investmentId: investment._id,
      investorId: investment.investor,
      projectType: project.projectType,
      cycleNumber: cycle,
      cycleStartDate: start,
      cycleEndDate: end,
      expectedProfit,
      actualProfitOrLoss: null,
      status: 'Pending',
    });
  }

  return rows;
}

export async function ensureProfitDisbursementCyclesForInvestment(investmentId) {
  await dbConnect();
  const investment = await Investment.findById(investmentId)
    .select('project investor amount status investmentDate approvedAt createdAt')
    .populate('project', 'projectType duration profitPercent profitDisbursementCycle');

  if (!investment) return { error: 'Investment not found' };
  if (investment.status !== 'Approved') return { error: 'Investment is not approved yet' };
  if (!investment.project) return { error: 'Project not found for investment' };

  const rows = buildCyclesForInvestment(investment, investment.project);
  if (!rows.length) return { success: true, upserted: 0 };

  const bulkOps = rows.map((row) => ({
    updateOne: {
      filter: { investmentId: row.investmentId, cycleNumber: row.cycleNumber },
      update: {
        $setOnInsert: row,
      },
      upsert: true,
    },
  }));

  const result = await ProfitDisbursementList.bulkWrite(bulkOps, { ordered: false });
  const upserted = Number(result.upsertedCount || 0);
  return { success: true, upserted };
}

export async function ensureProfitDisbursementCyclesForApprovedInvestments({ projectId = '' } = {}) {
  await dbConnect();
  const query = { status: 'Approved' };
  if (projectId) query.project = projectId;

  const investments = await Investment.find(query)
    .select('_id')
    .lean();

  let totalUpserted = 0;
  for (const inv of investments) {
    const res = await ensureProfitDisbursementCyclesForInvestment(inv._id);
    totalUpserted += Number(res?.upserted || 0);
  }
  return { success: true, investments: investments.length, upserted: totalUpserted };
}

export async function processDueProfitDisbursementCalculations({
  asOf = new Date(),
  projectProfitOrLossById = {},
  limit = 500,
} = {}) {
  await dbConnect();
  const now = new Date(asOf);
  const dueRows = await ProfitDisbursementList.find({
    status: 'Pending',
    cycleEndDate: { $lte: now },
  })
    .sort({ cycleEndDate: 1 })
    .limit(Number(limit))
    .lean();

  if (!dueRows.length) return { success: true, processed: 0, skipped: 0 };

  const investmentIds = [...new Set(dueRows.map((row) => String(row.investmentId)))];
  const investments = await Investment.find({ _id: { $in: investmentIds } })
    .select('_id amount project')
    .lean();
  const investmentMap = new Map(investments.map((inv) => [String(inv._id), inv]));

  const projectIds = [...new Set(dueRows.map((row) => String(row.projectId)))];
  const projects = await Project.find({ _id: { $in: projectIds } })
    .select('_id projectType collectedAmount')
    .lean();
  const projectMap = new Map(projects.map((p) => [String(p._id), p]));

  const byProjectTotalApproved = new Map();
  for (const inv of investments) {
    const key = String(inv.project);
    byProjectTotalApproved.set(key, (byProjectTotalApproved.get(key) || 0) + Number(inv.amount || 0));
  }

  const updates = [];
  let skipped = 0;

  for (const row of dueRows) {
    const projectKey = String(row.projectId);
    const inv = investmentMap.get(String(row.investmentId));
    const project = projectMap.get(projectKey);
    if (!inv || !project) {
      skipped += 1;
      continue;
    }

    let actualProfitOrLoss = null;
    if (row.projectType === 'Murabaha') {
      actualProfitOrLoss = Number(row.expectedProfit || 0);
    } else {
      const projectPool = projectProfitOrLossById[projectKey];
      if (!Number.isFinite(Number(projectPool))) {
        skipped += 1;
        continue;
      }
      const projectTotal = Number(byProjectTotalApproved.get(projectKey) || 0);
      if (projectTotal <= 0) {
        skipped += 1;
        continue;
      }
      actualProfitOrLoss = +(((Number(inv.amount || 0) / projectTotal) * Number(projectPool)).toFixed(2));
    }

    updates.push({
      updateOne: {
        filter: { _id: row._id, status: 'Pending' },
        update: {
          $set: {
            actualProfitOrLoss,
            status: 'Calculated',
          },
        },
      },
    });
  }

  if (updates.length) {
    await ProfitDisbursementList.bulkWrite(updates, { ordered: false });
  }

  return { success: true, processed: updates.length, skipped };
}
