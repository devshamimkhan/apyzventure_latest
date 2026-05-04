import dbConnect from '@/lib/db';
import ContactPage from '@/components/contact/ContactPage';
import { normalizeContactPageContent } from '@/lib/contact-page-content';
import CMSPage from '@/models/CMSPage';

export default async function ContactRoute() {
  await dbConnect();
  const page = await CMSPage.findOne({ pageKey: 'contact' }).lean();
  const content = normalizeContactPageContent(page?.content);

  return <ContactPage content={content} />;
}
