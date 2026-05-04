'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { FaLocationDot } from 'react-icons/fa6';

const PAGE_SIZE = 10;

export default function CareerJobsList({ jobs, section }) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const visibleJobs = useMemo(() => jobs.slice(0, visibleCount), [jobs, visibleCount]);
  const hasMore = visibleCount < jobs.length;

  if (!jobs.length) {
    return (
      <div className="rounded-3xl border border-blue-100 bg-white p-10 text-center text-slate-500">
        {section?.emptyMessage || 'No open positions are published right now. Please check back soon.'}
      </div>
    );
  }

  return (
    <div className="mt-16">
      <div className="space-y-6">
        {visibleJobs.map((job) => (
          <article
            key={job._id}
            className="rounded-3xl border border-[#eef4ff] bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-blue-600 hover:shadow-[0_20px_30px_-15px_rgba(37,99,235,0.2)]"
          >
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="flex-1">
                <div className="mb-3 flex flex-wrap items-center gap-3">
                  <h3 className="text-2xl font-bold text-[#103456]">{job.title}</h3>
                  <span className="inline-block rounded-full bg-blue-100 px-4 py-1 text-[11px] font-semibold text-blue-700">
                    {section?.badgeLabel || 'Open Position'}
                  </span>
                </div>
                <div className="mb-4 flex flex-wrap gap-4 text-gray-600">
                  <div className="flex items-center gap-2">
                    <FaLocationDot className="text-blue-500" />
                    <span>{section?.publishPrefix || 'Published'} {job.publishDate}</span>
                  </div>
                </div>
                <p className="text-gray-600">{job.description || 'Job description will be shared soon.'}</p>
              </div>
              <div className="shrink-0">
                <Link
                  href={job.slug ? `/career/${job.slug}` : section?.fallbackApplicationHref || '/contact'}
                  className="inline-flex items-center rounded-full bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
                >
                  {section?.applyLabel || 'Apply Now'}
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>

      {hasMore ? (
        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => setVisibleCount((current) => current + PAGE_SIZE)}
            className="inline-flex items-center justify-center rounded-full border border-blue-200 bg-white px-8 py-3 font-semibold text-blue-600 transition hover:border-blue-600 hover:bg-blue-50"
          >
            {section?.loadMoreLabel || 'Load More'}
          </button>
        </div>
      ) : null}
    </div>
  );
}
