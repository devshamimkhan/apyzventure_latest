import Image from 'next/image';
import Link from 'next/link';

import SectionHeading from '@/components/home/SectionHeading';
import { shouldBypassImageOptimization } from '@/lib/next-image';

function BlogCard({ blog }) {
  const category = blog.categories?.[0]?.name || 'Insights';
  const publishDate = blog.publishDate || blog.createdAt;
  const dateLabel = publishDate
    ? new Date(publishDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : 'Recent';
  const authorName = blog.author?.name || 'Unknown author';
  const detailsHref = blog.slug ? `/blogs/${blog.slug}` : '/blogs';

  return (
    <article className="overflow-hidden rounded-3xl border border-indigo-50 bg-white shadow-[0_2px_16px_rgba(14,60,120,0.06)]">
      <Link href={detailsHref} className="relative block h-52 bg-blue-100">
        {blog.featuredImage ? (
          <Image
            src={blog.featuredImage}
            alt={blog.title}
            fill
            unoptimized={shouldBypassImageOptimization(blog.featuredImage)}
            className="object-cover"
          />
        ) : (
          <div className="h-full w-full bg-linear-to-br from-sky-300 to-violet-300" />
        )}
      </Link>

      <div className="p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <span className="rounded-full bg-blue-50 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-blue-600">
            {category}
          </span>
          <span className="text-xs text-slate-400">{dateLabel}</span>
        </div>

        <Link href={detailsHref} className="mb-2 block text-md font-medium leading-tight text-slate-950 transition-colors duration-200 hover:text-blue-600">
          {blog.title}
        </Link>

        <div
          className="mb-4 overflow-hidden text-sm text-slate-500 [display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:3]"
          dangerouslySetInnerHTML={{
            __html: String(blog.content || '').trim() || '<p>Read the latest update from our editorial team.</p>',
          }}
        />

        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-medium text-gray-600">{authorName}</span>
          <Link href={detailsHref} className="text-sm font-medium text-blue-600 transition-colors duration-200 hover:text-blue-700">
            Read More
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function BlogSection({ blogSection, blogs }) {
  return (
    <section id="blog" className="bg-[#f8faff] px-6 py-24">
      <div className="mx-auto max-w-7xl">
        <SectionHeading tag={blogSection.tag} title={blogSection.titleHtml || blogSection.title} sub={blogSection.descriptionHtml || blogSection.sub} />

        <div className="grid gap-6 lg:grid-cols-3">
          {blogs.length ? (
            blogs.map((blog) => <BlogCard key={blog._id} blog={blog} />)
          ) : (
            <div className="rounded-3xl border border-blue-200 bg-blue-50 p-7 text-slate-700 lg:col-span-3">
              No published blog posts are available yet. Publish blogs from the admin dashboard to populate this section.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
