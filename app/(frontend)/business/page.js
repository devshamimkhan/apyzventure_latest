import dbConnect from '@/lib/db';
import BusinessPage from '@/components/business/BusinessPage';
import { normalizeBusinessPageContent } from '@/lib/business-page-content';
import CMSPage from '@/models/CMSPage';

export default async function BusinessRoute() {
  await dbConnect();
  const page = await CMSPage.findOne({ pageKey: 'business' }).lean();
  const content = normalizeBusinessPageContent(page?.content);

  return <BusinessPage content={content} />;
}
