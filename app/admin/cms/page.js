import { getCMSPages } from '@/actions/content';
import CMSClient from '@/components/CMSClient';

export default async function CMSPageRoute() {
  const pages = await getCMSPages();
  return <CMSClient pages={pages} />;
}
