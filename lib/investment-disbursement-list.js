import dbConnect from '@/lib/db';
import Investment from '@/models/Investment';
import InvestmentDisbursementList from '@/models/InvestmentDisbursementList';
import { calculateInvestmentDisbursement, cycleToMonths, isAtMaturityCycle } from '@/lib/calculations';

function addMonths(dateValue, months) {
  const d = new Date(dateValue);
  const day = d.getDate();
  d.setMonth(d.getMonth() + months);
  if (d.getDate() < day) d.setDate(0);
  return d;
}

function buildInvestmentDisbursementCycles(investment, project) {
  const anchorDate = investment.investmentDate || investment.approvedAt || investment.createdAt;
  if (!anchorDate) return [];

  const totalDurationMonths = Number(project.duration || 0);
  if (totalDurationMonths <= 0) return [];

  let cycleMonths = Number(cycleToMonths(project.investmentDisbursementCycle, totalDurationMonths));
  if (!Number.isFinite(cycleMonths) || cycleMonths <= 0) cycleMonths = totalDurationMonths;

  const totalCycles = isAtMaturityCycle(project.investmentDisbursementCycle)
    ? 1
    : Math.max(1, Math.floor(totalDurationMonths / cycleMonths));

  const rows = [];
  for (let cycle = 1; cycle <= totalCycles; cycle++) {
    const startOffset = (cycle - 1) * cycleMonths;
    const cycleStartDate = addMonths(anchorDate, startOffset);
    const cycleEndDate = addMonths(cycleStartDate, cycleMonths);
    const disbursementAmount = calculateInvestmentDisbursement(
      Number(investment.amount || 0),
      totalDurationMonths,
      cycleMonths
    );

    rows.push({
      projectId: project._id,
      investmentId: investment._id,
      investorId: investment.investor,
      projectType: project.projectType,
      cycleNumber: cycle,
      cycleStartDate,
      cycleEndDate,
      disbursementAmount,
      status: 'Pending',
    });
  }

  return rows;
}

export async function ensureInvestmentDisbursementCyclesForInvestment(investmentId) {
  await dbConnect();
  const investment = await Investment.findById(investmentId)
    .select('project investor amount status investmentDate approvedAt createdAt')
    .populate('project', 'projectType duration investmentDisbursementCycle');

  if (!investment) return { error: 'Investment not found' };
  if (investment.status !== 'Approved') return { error: 'Investment is not approved yet' };
  if (!investment.project) return { error: 'Project not found for investment' };

  const rows = buildInvestmentDisbursementCycles(investment, investment.project);
  if (!rows.length) return { success: true, upserted: 0 };

  const bulkOps = rows.map((row) => ({
    updateOne: {
      filter: { investmentId: row.investmentId, cycleNumber: row.cycleNumber },
      update: { $setOnInsert: row },
      upsert: true,
    },
  }));

  const result = await InvestmentDisbursementList.bulkWrite(bulkOps, { ordered: false });
  return { success: true, upserted: Number(result.upsertedCount || 0) };
}

export async function ensureInvestmentDisbursementCyclesForApprovedInvestments({ projectId = '' } = {}) {
  await dbConnect();
  const query = { status: 'Approved' };
  if (projectId) query.project = projectId;

  const investments = await Investment.find(query).select('_id').lean();
  let totalUpserted = 0;
  for (const inv of investments) {
    const res = await ensureInvestmentDisbursementCyclesForInvestment(inv._id);
    totalUpserted += Number(res?.upserted || 0);
  }

  return { success: true, investments: investments.length, upserted: totalUpserted };
}
