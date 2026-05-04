import { getInvestors } from '@/actions/investors';
import InvestorsClient from '@/components/InvestorsClient';

export default async function InvestorsPage({ searchParams }) {
  const params = await searchParams;
  const page = Number(params.page || 1);
  const search = params.search || '';
  const { investors, total, pages } = await getInvestors({ page, search });
  return <InvestorsClient investors={investors} total={total} page={page} pages={pages} search={search} />;
}
