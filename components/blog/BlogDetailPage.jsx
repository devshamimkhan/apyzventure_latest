import Image from 'next/image';
import Link from 'next/link';
import {
  FaArrowLeft,
  FaArrowRight,
  FaCalendar,
  FaClock,
  FaEnvelope,
  FaFacebookF,
  FaLink,
  FaLinkedinIn,
  FaXTwitter,
} from 'react-icons/fa6';

import NewsletterSection from '@/components/home/NewsletterSection';
import { formatBlogDate, initials, readingTime, shareUrl, stripHtml, truncateText } from '@/components/blog/blog-helpers';
import { shouldBypassImageOptimization } from '@/lib/next-image';


export default function BlogDetailPage({ post, relatedPosts, newsletter, absoluteUrl }) {
  const category = post.categories?.[0]?.name || 'Latest';
  const authorName = post.author?.name || 'Editorial Team';
  const authorInitials = initials(authorName);

  return (
    <div className="bg-white">
      <section className="px-4 pb-8 pt-32 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <Link href="/blogs" className="group mb-8 inline-flex items-center text-blue-600 hover:text-blue-800">
            <FaArrowLeft className="mr-2 transition group-hover:-translate-x-1" />
            Back to Blog
          </Link>

          <div className="mb-6 flex flex-wrap items-center gap-4 text-sm text-gray-500">
            <span className="inline-block rounded-full bg-green-100 px-4 py-1 font-semibold text-green-700">
              {category}
            </span>
            <span className="inline-flex items-center gap-2">
              <FaCalendar />
              {formatBlogDate(post.publishDate || post.createdAt)}
            </span>
            <span className="inline-flex items-center gap-2">
              <FaClock />
              {readingTime(post.content)} min read
            </span>
          </div>

          <h1 className="mb-6 text-2xl font-bold leading-tight text-[#103456] md:text-4xl">{post.title}</h1>

          <div className="mb-8 flex flex-col gap-5 border-b border-blue-100 pb-8 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center">
              <div className="mr-4 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-xl font-bold text-white">
                {authorInitials}
              </div>
              <div>
                <div className="text-lg font-semibold text-[#103456]">{authorName}</div>
                <div className="text-sm text-gray-500">Author</div>
              </div>
            </div>

          </div>
        </div>
      </section>

      <div className="mb-12 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl overflow-hidden rounded-3xl shadow-xl">
          {post.featuredImage ? (
            <div className="relative h-[500px] w-full">
              <Image
                src={post.featuredImage}
                alt={post.title}
                fill
                unoptimized={shouldBypassImageOptimization(post.featuredImage)}
                sizes="(min-width: 1280px) 80rem, 100vw"
                className="object-cover"
              />
            </div>
          ) : (
            <div className="flex h-[500px] items-center justify-center bg-gradient-to-br from-blue-700 to-indigo-700 px-8 text-center text-4xl font-bold text-white">
              {post.title}
            </div>
          )}
        </div>
      </div>

      <section className="px-4 pb-12 sm:px-6 lg:px-8 mx-5">
        <div className="blog-content mx-auto max-w-5xl text-[17px] leading-8 text-gray-700"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />
      </section>

      {relatedPosts.length ? (
        <section className="px-4 pb-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-5xl">
            <h2 className="mb-8 text-center text-3xl font-bold text-[#103456]">Related Articles</h2>
            <div className="grid gap-8 md:grid-cols-3 mx-5">
              {relatedPosts.map((item) => (
                <article
                  key={item.slug}
                  className="overflow-hidden rounded-2xl border border-blue-100 bg-white transition hover:-translate-y-2 hover:shadow-[0_30px_45px_-20px_rgba(37,99,235,0.3)]"
                >
                  <Link href={`/blogs/${item.slug}`} className="block h-48 overflow-hidden bg-slate-100">
                    {item.featuredImage ? (
                      <div className="relative h-full w-full">
                        <Image
                          src={item.featuredImage}
                          alt={item.title}
                          fill
                          unoptimized={shouldBypassImageOptimization(item.featuredImage)}
                          sizes="(min-width: 768px) 20rem, 100vw"
                          className="object-cover"
                        />
                      </div>
                    ) : (
                      <div className="flex h-full items-center justify-center bg-gradient-to-br from-blue-600 to-indigo-700 text-center text-xl font-bold text-white">
                        {item.title}
                      </div>
                    )}
                  </Link>
                  <div className="p-6">
                    <span className="mb-3 inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">
                      {item.categories?.[0]?.name || 'Guide'}
                    </span>
                    <h3 className="mb-2 line-clamp-2 text-lg font-bold text-[#103456]">{item.title}</h3>
                    <p className="mb-4 line-clamp-2 text-sm text-gray-600">{truncateText(item.content, 100)}</p>
                    <Link href={`/blogs/${item.slug}`} className="text-sm font-semibold text-blue-600 hover:text-blue-800">
                      Read More
                      <FaArrowRight className="ml-1 inline-block" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <NewsletterSection newsletter={newsletter} />
    </div>
  );
}
