import Link from 'next/link';
import {
  FaArrowLeft,
  FaBriefcase,
  FaDownload,
  FaFacebookF,
  FaFilePdf,
  FaLinkedinIn,
  FaLocationDot,
  FaWhatsapp,
  FaXTwitter,
} from 'react-icons/fa6';

function stripHtml(value) {
  return String(value || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatDate(value) {
  if (!value) return 'Not specified';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Not specified';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function statusStyles(status) {
  return String(status || '').toLowerCase() === 'published'
    ? 'bg-green-100 text-green-700'
    : 'bg-amber-100 text-amber-700';
}

function fileIconClass(name) {
  const lower = String(name || '').toLowerCase();
  if (lower.endsWith('.pdf')) return <FaFilePdf className="text-red-500" />;
  return <FaFilePdf className="text-blue-500" />;
}

export default function JobDetailPage({ job, absoluteUrl }) {
  return (
    <div className="bg-white">
      <section className="bg-gradient-to-b from-blue-50/30 to-white px-4 pb-12 pt-36 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <Link href="/career" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800">
              <FaArrowLeft />
              Back to Careers
            </Link>
            <span className="text-gray-300">|</span>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles(job.status)}`}>
              {String(job.status || '').toLowerCase() === 'published' ? 'Published' : 'Draft'}
            </span>
          </div>
          <h1 className="mb-4 text-2xl font-bold text-[#103456] md:text-4xl">{job.title}</h1>
          <div className="flex flex-wrap gap-4 text-gray-600">
            {job.location ? (
              <div className="flex items-center gap-2">
                <FaLocationDot className="text-blue-500" />
                <span>{job.location}</span>
              </div>
            ) : null}
            {job.experience ? (
              <div className="flex items-center gap-2">
                <FaBriefcase className="text-blue-500" />
                <span>{job.experience}</span>
              </div>
            ) : null}
            {job.employmentType ? (
              <div className="flex items-center gap-2">
                <FaBriefcase className="text-blue-500" />
                <span>{job.employmentType}</span>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <section className="px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <div className="rounded-3xl border border-[#e0ecfe] bg-white p-6 shadow-[0_2px_8px_rgba(0,60,130,0.03)]">
                <h2 className="mb-4 text-xl font-bold text-[#103456]">Job Description</h2>
                <div
                  className="blog-content text-gray-700 leading-8"
                  dangerouslySetInnerHTML={{ __html: job.description || '<p>Job description is not available.</p>' }}
                />
              </div>
            </div>

            <div className="space-y-6">
              <div className="rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 p-6 text-white">
                <h3 className="mb-4 text-xl font-semibold">Job Summary</h3>
                <div className="space-y-3">
                  <div className="grid grid-cols-[120px_1fr] gap-4">
                    <span>Position:</span>
                    <span className="text-right font-bold leading-snug">{job.title}</span>
                  </div>
                  <div className="grid grid-cols-[120px_1fr] gap-4">
                    <span>Location:</span>
                    <span className="text-right font-bold leading-snug">{job.location || 'Not specified'}</span>
                  </div>
                  <div className="grid grid-cols-[120px_1fr] gap-4">
                    <span>Employment Type:</span>
                    <span className="text-right font-bold leading-snug">{job.employmentType || 'Not specified'}</span>
                  </div>
                  <div className="grid grid-cols-[120px_1fr] gap-4">
                    <span>Experience:</span>
                    <span className="text-right font-bold leading-snug">{job.experience || 'Not specified'}</span>
                  </div>
                  <div className="grid grid-cols-[120px_1fr] gap-4">
                    <span>Posted Date:</span>
                    <span className="text-right font-bold leading-snug">{formatDate(job.publishDate)}</span>
                  </div>
                  <div className="grid grid-cols-[120px_1fr] gap-4">
                    <span>Application Deadline:</span>
                    <span className="text-right font-bold leading-snug">{formatDate(job.applicationDeadline)}</span>
                  </div>
                </div>
                <Link
                  href={job.applicationFormUrl || '/contact'}
                  className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-white py-3 font-semibold text-blue-600 transition hover:bg-blue-50"
                >
                  Apply Now
                </Link>
              </div>

              {job.applicationFormUrl ? (
                <div className="rounded-2xl border border-[#e0ecfe] bg-white p-6 shadow-[0_2px_8px_rgba(0,60,130,0.03)]">
                  <h3 className="mb-4 border-b border-[#e0ecfe] pb-3 text-sm font-semibold uppercase tracking-[0.02em] text-blue-500">
                    Application Form
                  </h3>
                  <p className="mb-3 text-sm text-gray-600">Apply using our Google Form:</p>
                  <a
                    href={job.applicationFormUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="break-all text-blue-600 hover:text-blue-800"
                  >
                    {job.applicationFormUrl}
                  </a>
                </div>
              ) : null}

              {job.documents?.length ? (
                <div className="rounded-2xl border border-[#e0ecfe] bg-white p-6 shadow-[0_2px_8px_rgba(0,60,130,0.03)]">
                  <h3 className="mb-4 border-b border-[#e0ecfe] pb-3 text-sm font-semibold uppercase tracking-[0.02em] text-blue-500">
                    Job Documents
                  </h3>
                  <div className="space-y-3">
                    {job.documents.map((doc) => (
                      <a
                        key={`${doc.url}-${doc.name}`}
                        href={doc.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex w-full items-center gap-2 rounded-xl bg-[#f0f7ff] px-4 py-3 text-sm text-[#1e2f4a] transition hover:-translate-y-0.5 hover:bg-[#e0edff]"
                      >
                        {fileIconClass(doc.name)}
                        <span>{doc.name}</span>
                        <FaDownload className="ml-auto text-blue-500" />
                      </a>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="rounded-2xl border border-[#e0ecfe] bg-blue-50/50 p-6 shadow-[0_2px_8px_rgba(0,60,130,0.03)]">
                <h3 className="mb-4 border-b border-[#e0ecfe] pb-3 text-sm font-semibold uppercase tracking-[0.02em] text-blue-500">
                  Share This Job
                </h3>
                <div className="flex gap-3">
                  <Link href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(absoluteUrl)}`} target="_blank" className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-white transition hover:bg-blue-700">
                    <FaFacebookF />
                  </Link>
                  <Link href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(absoluteUrl)}&text=${encodeURIComponent(stripHtml(job.title))}`} target="_blank" className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-500 text-white transition hover:bg-sky-600">
                    <FaXTwitter />
                  </Link>
                  <Link href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(absoluteUrl)}`} target="_blank" className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-800 text-white transition hover:bg-blue-900">
                    <FaLinkedinIn />
                  </Link>
                  <Link href={`https://wa.me/?text=${encodeURIComponent(`${stripHtml(job.title)} ${absoluteUrl}`)}`} target="_blank" className="flex h-10 w-10 items-center justify-center rounded-full bg-green-600 text-white transition hover:bg-green-700">
                    <FaWhatsapp />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
