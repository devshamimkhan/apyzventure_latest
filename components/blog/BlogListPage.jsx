import Image from 'next/image';
import Link from 'next/link';
import {
  FaArrowRight,
  FaBlog,
  FaCalendar,
  FaChevronLeft,
  FaChevronRight,
  FaMagnifyingGlass,
} from 'react-icons/fa6';

import NewsletterSection from '@/components/home/NewsletterSection';
import { formatBlogDate, initials, truncateText } from '@/components/blog/blog-helpers';
import { shouldBypassImageOptimization } from '@/lib/next-image';

const CATEGORY_STYLES = {
  investment: 'bg-green-100 text-green-700',
  'islamic finance': 'bg-purple-100 text-purple-700',
  islamic: 'bg-purple-100 text-purple-700',
  news: 'bg-blue-100 text-blue-700',
  guide: 'bg-amber-100 text-amber-700',
  latest: 'bg-slate-100 text-slate-700',
};

const PAGE_SIZE = 9;

function normalizeCategoryKey(value) {
  const normalized = String(value || 'latest')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

  if (!normalized) return 'latest';
  if (normalized === 'guides') return 'guide';
  if (normalized === 'islamic') return 'islamic finance';
  return normalized;
}

function categoryEntries(post) {
  const categories = Array.isArray(post.categories) ? post.categories : [];
  const entries = categories
    .map((item) => ({
      key: normalizeCategoryKey(item?.slug || item?.name),
      label: String(item?.name || '').trim(),
    }))
    .filter((item) => item.key && item.label);

  if (entries.length) return entries;
  return [{ key: 'latest', label: 'Latest' }];
}

function primaryCategory(post) {
  return categoryEntries(post)[0];
}

function categoryClass(post) {
  const key = primaryCategory(post).key;
  return CATEGORY_STYLES[key] || CATEGORY_STYLES.latest;
}

function createBlogsHref(filters) {
  const params = new URLSearchParams();
  if (filters.category && filters.category !== 'all') params.set('category', filters.category);
  if (filters.search) params.set('search', filters.search);
  if (filters.page && Number(filters.page) > 1) params.set('page', String(filters.page));
  const query = params.toString();
  return query ? `/blogs?${query}` : '/blogs';
}

function Pagination({ totalPages, currentPage, filters }) {
  if (totalPages <= 1) return null;

  return (
    <div className="mt-12 flex items-center justify-center gap-2">
      <Link href={createBlogsHref({ ...filters, page: Math.max(1, currentPage - 1) })} aria-disabled={currentPage === 1} className={`flex h-10 w-10 items-center justify-center rounded-xl border border-[#d4e2fc] bg-white text-[#1e2f4a] transition ${currentPage === 1 ? 'pointer-events-none opacity-50' : 'hover:border-blue-600 hover:bg-[#f0f7ff] hover:text-blue-600'}`}><FaChevronLeft /></Link>
      {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
        <Link key={pageNumber} href={createBlogsHref({ ...filters, page: pageNumber })} className={`flex h-10 w-10 items-center justify-center rounded-xl border transition ${currentPage === pageNumber ? 'border-blue-600 bg-blue-600 text-white' : 'border-[#d4e2fc] bg-white text-[#1e2f4a] hover:border-blue-600 hover:bg-[#f0f7ff] hover:text-blue-600'}`}>{pageNumber}</Link>
      ))}
      <Link href={createBlogsHref({ ...filters, page: Math.min(totalPages, currentPage + 1) })} aria-disabled={currentPage === totalPages} className={`flex h-10 w-10 items-center justify-center rounded-xl border border-[#d4e2fc] bg-white text-[#1e2f4a] transition ${currentPage === totalPages ? 'pointer-events-none opacity-50' : 'hover:border-blue-600 hover:bg-[#f0f7ff] hover:text-blue-600'}`}><FaChevronRight /></Link>
    </div>
  );
}

export default function BlogListPage({ blogs, newsletter, filters, totalCount, categoryButtons }) {
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const hasFilters = filters.category !== 'all' || filters.search;

  return (
    <div className="bg-white">
      <section className="bg-gradient-to-b from-blue-50/30 to-white px-4 pb-12 pt-26 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl text-center">
          <div className="mb-6 inline-block rounded-full bg-blue-50 px-4 py-2">
            <span className="text-sm font-semibold text-blue-600"><FaBlog className="mr-2 inline-block" />Our Blog</span>
          </div>
          <h1 className="text-3xl font-bold text-[#103456]">Insights &amp; <span className="text-blue-600">Updates</span></h1>
        </div>
      </section>

      <section className="sticky top-17 z-40 border-b border-blue-100 bg-white px-4 py-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {categoryButtons.map((item) => (
              <Link key={item.key} href={createBlogsHref({ ...filters, category: item.key, page: 1 })} className={`rounded-full border px-6 py-2.5 text-sm font-medium transition ${filters.category === item.key ? 'border-blue-600 bg-blue-600 text-white' : 'border-[#d4e2fc] bg-white text-[#1e2f4a] hover:border-blue-600 hover:bg-[#f0f7ff] hover:text-blue-600'}`}>{item.label}</Link>
            ))}
          </div>
          <form action="/blogs" className="flex items-center gap-3">
            {filters.category !== 'all' ? <input type="hidden" name="category" value={filters.category} /> : null}
            <div className="relative">
              <input type="text" name="search" defaultValue={filters.search} placeholder="Search articles..." className="w-full rounded-full border border-blue-200 py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 sm:w-64" />
              <FaMagnifyingGlass className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-blue-300" />
            </div>
            <button type="submit" className="rounded-full bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700">Apply</button>
          </form>
        </div>
      </section>

      <section className="px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-bold text-[#103456]">Latest Articles</h2>
              <p className="mt-2 text-sm text-slate-500">{totalCount} article{totalCount === 1 ? '' : 's'} found</p>
            </div>
            {hasFilters ? <Link href="/blogs" className="rounded-full border border-[#d4e2fc] px-5 py-2 text-sm font-medium text-[#1e2f4a] transition hover:border-blue-600 hover:bg-[#f0f7ff] hover:text-blue-600">Clear Filters</Link> : null}
          </div>

          {blogs.length ? (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {blogs.map((post) => (
                <article key={post.slug} className="blog-card overflow-hidden rounded-2xl border border-blue-100 bg-white transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_30px_45px_-20px_rgba(37,99,235,0.3)]">
                  <Link href={`/blogs/${post.slug}`} className="blog-image-container block h-[200px] overflow-hidden">
                    {post.featuredImage ? (
                      <div className="relative h-full w-full">
                        <Image
                          src={post.featuredImage}
                          alt={post.title}
                          fill
                          unoptimized={shouldBypassImageOptimization(post.featuredImage)}
                          sizes="(min-width: 1024px) 22rem, (min-width: 768px) 45vw, 100vw"
                          className="object-cover transition-transform duration-500 ease-out hover:scale-105"
                        />
                      </div>
                    ) : (
                      <div className="flex h-full items-center justify-center bg-gradient-to-br from-blue-600 to-indigo-700 px-6 text-center text-2xl font-bold text-white">{post.title}</div>
                    )}
                  </Link>
                  <div className="p-6">
                    <span className={`mb-3 inline-block rounded-full px-4 py-1 text-[0.7rem] font-semibold ${categoryClass(post)}`}>{primaryCategory(post).label}</span>
                    <h3 className="mb-3 line-clamp-2 text-xl font-bold text-[#103456]">{post.title}</h3>
                    <p className="mb-4 line-clamp-3 text-gray-600">{truncateText(post.content, 135)}</p>
                    <div className="mb-4 flex items-center justify-between gap-4">
                      <div className="flex items-center">
                        <div className="mr-2 flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-xs font-bold text-white">{initials(post.author?.name || 'Editorial Team')}</div>
                        <div className="text-sm text-gray-500">{post.author?.name || 'Editorial Team'}</div>
                      </div>
                      <div className="inline-flex items-center gap-2 text-sm text-gray-500"><FaCalendar className="text-xs" />{formatBlogDate(post.publishDate || post.createdAt)}</div>
                    </div>
                    <Link href={`/blogs/${post.slug}`} className="inline-flex items-center gap-2 font-semibold text-blue-600 hover:text-blue-800">Read More<FaArrowRight className="text-sm" /></Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-blue-100 bg-blue-50/40 px-8 py-16 text-center text-slate-500">
              <p className="text-lg font-semibold text-[#103456]">No blog posts matched your current filter.</p>
              <p className="mt-2 text-sm text-slate-500">Try a different category or search term.</p>
            </div>
          )}

          <Pagination totalPages={totalPages} currentPage={filters.page} filters={filters} />
        </div>
      </section>

      <NewsletterSection newsletter={newsletter} />
    </div>
  );
}
