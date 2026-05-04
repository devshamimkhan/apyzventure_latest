import { NextResponse } from 'next/server';
import { processDueProfitDisbursementCalculations } from '@/lib/profit-disbursement-list';

export const runtime = 'nodejs';

function isAuthorized(req) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const bearer = req.headers.get('authorization') || '';
  return bearer === `Bearer ${secret}`;
}

export async function POST(req) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const projectProfitOrLossById = body?.projectProfitOrLossById || {};
  const limit = Number(body?.limit || 500);

  const result = await processDueProfitDisbursementCalculations({
    projectProfitOrLossById,
    limit,
  });

  return NextResponse.json({ success: true, ...result });
}

