import dbConnect from '@/lib/db';
import { normalizeAboutPageContent } from '@/lib/about-page-content';
import AboutPage from '@/components/about/AboutPage';
import CMSPage from '@/models/CMSPage';

export default async function AboutRoute() {
  await dbConnect();
  const page = await CMSPage.findOne({ pageKey: 'about' }).lean();
  const content = normalizeAboutPageContent(page?.content);

  return <AboutPage content={content} />;
}
