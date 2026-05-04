import { getNewsletterSubscribers } from '@/actions/newsletter-subscribers';
import NewsletterSubscribersClient from '@/components/NewsletterSubscribersClient';

export default async function NewsletterSubscribersPage({ searchParams }) {
  const params = await searchParams;
  const { subscribers, total } = await getNewsletterSubscribers({ page: Number(params.page || 1), limit: 5000 });
  return <NewsletterSubscribersClient subscribers={subscribers} total={total} />;
}
