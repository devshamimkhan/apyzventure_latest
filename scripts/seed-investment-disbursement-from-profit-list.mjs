import dbConnect from '../lib/db.js';
import ProfitDisbursementList from '../models/ProfitDisbursementList.js';
import InvestmentDisbursementList from '../models/InvestmentDisbursementList.js';
import Investment from '../models/Investment.js';
import Project from '../models/Project.js';
import { calculateInvestmentDisbursement, cycleToMonths } from '../lib/calculations.js';

function calendarMonthsBetween(startDate, endDate) {
  const s = new Date(startDate);
  const e = new Date(endDate);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime()) || e <= s) return 0;
  let months = (e.getFullYear() - s.getFullYear()) * 12 + (e.getMonth() - s.getMonth());
  if (e.getDate() < s.getDate()) months -= 1;
  return Math.max(0, months);
}

async function run() {
  await dbConnect();

  const profitRows = await ProfitDisbursementList.find({})
    .select('projectId investmentId investorId projectType cycleNumber cycleStartDate cycleEndDate status')
    .lean();

  if (!profitRows.length) {
    console.log('No ProfitDisbursementList records found. Nothing to seed.');
    return;
  }

  const investmentIds = [...new Set(profitRows.map((r) => String(r.investmentId)))];
  const investments = await Investment.find({ _id: { $in: investmentIds } })
    .select('_id amount project')
    .lean();
  const investmentMap = new Map(investments.map((inv) => [String(inv._id), inv]));

  const projectIds = [...new Set(profitRows.map((r) => String(r.projectId)))];
  const projects = await Project.find({ _id: { $in: projectIds } })
    .select('_id duration investmentDisbursementCycle')
    .lean();
  const projectMap = new Map(projects.map((p) => [String(p._id), p]));

  const ops = [];
  let skipped = 0;
  for (const row of profitRows) {
    const inv = investmentMap.get(String(row.investmentId));
    const project = projectMap.get(String(row.projectId));
    if (!inv || !project) {
      skipped += 1;
      continue;
    }

    let cycleMonths = calendarMonthsBetween(row.cycleStartDate, row.cycleEndDate);
    if (!cycleMonths || cycleMonths <= 0) {
      cycleMonths = Number(cycleToMonths(project.investmentDisbursementCycle) || project.duration || 1);
    }

    const disbursementAmount = calculateInvestmentDisbursement(
      Number(inv.amount || 0),
      Number(project.duration || 0),
      Math.max(1, cycleMonths)
    );

    ops.push({
      updateOne: {
        filter: { investmentId: row.investmentId, cycleNumber: row.cycleNumber },
        update: {
          $set: {
            projectId: row.projectId,
            investmentId: row.investmentId,
            investorId: row.investorId,
            projectType: row.projectType,
            cycleNumber: row.cycleNumber,
            cycleStartDate: row.cycleStartDate,
            cycleEndDate: row.cycleEndDate,
            disbursementAmount,
            status: 'Pending',
          },
        },
        upsert: true,
      },
    });
  }

  if (!ops.length) {
    console.log(`No seed operations to run. Skipped: ${skipped}`);
    return;
  }

  const result = await InvestmentDisbursementList.bulkWrite(ops, { ordered: false });
  console.log(JSON.stringify({
    matched: result.matchedCount || 0,
    modified: result.modifiedCount || 0,
    upserted: result.upsertedCount || 0,
    skipped,
  }, null, 2));
}

run()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
