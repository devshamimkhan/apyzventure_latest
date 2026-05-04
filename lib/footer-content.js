import dbConnect from '@/lib/db';
import CMSPage from '@/models/CMSPage';
import { normalizeFooterContent } from '@/lib/footer-content-shared';

export async function getFooterContent() {
  await dbConnect();
  const page = await CMSPage.findOne({ pageKey: 'footer' }).lean();
  return normalizeFooterContent(page?.content);
}
