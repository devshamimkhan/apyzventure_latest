import { notFound } from 'next/navigation';

import { getInvestorSuccessStoryById } from '@/actions/investor-success-stories';
import InvestorSuccessStoryEditorClient from '@/components/InvestorSuccessStoryEditorClient';

export default async function EditInvestorSuccessStoryPage({ params }) {
  const { id } = await params;
  const story = await getInvestorSuccessStoryById(id);

  if (!story) notFound();

  return <InvestorSuccessStoryEditorClient mode="edit" story={story} />;
}
