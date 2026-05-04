import { getInvestorSuccessStories } from '@/actions/investor-success-stories';
import InvestorSuccessStoriesClient from '@/components/InvestorSuccessStoriesClient';

export default async function InvestorSuccessStoriesPage({ searchParams }) {
  const params = await searchParams;
  const { stories, total } = await getInvestorSuccessStories({ page: Number(params.page || 1) });
  return <InvestorSuccessStoriesClient stories={stories} total={total} />;
}
