'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Lightbox from 'yet-another-react-lightbox';
import { Navigation } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'yet-another-react-lightbox/styles.css';
import 'swiper/css';
import 'swiper/css/navigation';
import {
  FaArrowLeft,
  FaDownload,
  FaFacebookF,
  FaChevronLeft,
  FaChevronRight,
  FaFilePdf,
  FaGlobe,
  FaLinkedinIn,
  FaPlay,
  FaWhatsapp,
  FaXTwitter,
} from 'react-icons/fa6';

import NewsletterSection from '@/components/home/NewsletterSection';
import { shouldBypassImageOptimization } from '@/lib/next-image';

function stripHtml(value) {
  return String(value || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function formatCurrency(value) {
  return `\u09F3${Number(value || 0).toLocaleString('en-US')}`;
}

function durationLabel(value) {
  const duration = Number(value || 0);
  if (!duration) return 'N/A';
  if (duration === 1) return '1 month';
  return `${duration} months`;
}

function projectStatusKey(project) {
  const status = String(project.status || '').toLowerCase();
  if (status === 'active') return 'active';
  if (status === 'completed') return 'completed';
  return 'upcoming';
}

function projectStatusLabel(project) {
  const key = projectStatusKey(project);
  if (key === 'active') return 'Active';
  if (key === 'completed') return 'Completed';
  return 'Upcoming';
}

function statusClassName(project) {
  const key = projectStatusKey(project);
  if (key === 'active') return 'bg-green-100 text-green-700';
  if (key === 'completed') return 'bg-blue-100 text-blue-700';
  return 'bg-amber-100 text-amber-700';
}

function expectedReturnLabel(project) {
  if (Number.isFinite(Number(project.profitPercent)) && Number(project.profitPercent) > 0) {
    return `${Number(project.profitPercent).toFixed(2)}%`;
  }
  return projectStatusKey(project) === 'completed' ? 'Completed' : 'Flexible';
}

function progressValue(project) {
  if (projectStatusKey(project) === 'upcoming') return 0;
  const target = Number(project.targetAmount || 0);
  const raised = Number(project.collectedAmount || 0);
  if (!target) return 0;
  return Math.max(0, Math.min(100, Math.round((raised / target) * 100)));
}

function isFullyFunded(project) {
  const target = Number(project?.targetAmount || 0);
  const raised = Number(project?.collectedAmount || 0);
  if (target <= 0) return false;
  return raised >= target;
}

function normalizeVideoUrl(value) {
  const url = String(value || '').trim();
  if (!url) return '';

  try {
    const parsedUrl = new URL(url);
    const host = parsedUrl.hostname.replace(/^www\./, '');

    if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (parsedUrl.pathname === '/watch') {
        const id = parsedUrl.searchParams.get('v');
        return id ? `https://www.youtube.com/embed/${id}` : '';
      }

      if (parsedUrl.pathname.startsWith('/embed/')) {
        const id = parsedUrl.pathname.split('/embed/')[1]?.split('/')[0];
        return id ? `https://www.youtube.com/embed/${id}` : '';
      }
    }

    if (host === 'youtu.be') {
      const id = parsedUrl.pathname.replace(/^\/+/, '').split('/')[0];
      return id ? `https://www.youtube.com/embed/${id}` : '';
    }

    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const segments = parsedUrl.pathname.split('/').filter(Boolean);
      const id = segments[segments.length - 1];
      return id ? `https://player.vimeo.com/video/${id}` : '';
    }
  } catch {
    return '';
  }

  return '';
}

function autoplayVideoUrl(value) {
  if (!value) return '';

  try {
    const parsedUrl = new URL(value);

    if (parsedUrl.hostname.includes('youtube.com')) {
      parsedUrl.searchParams.set('autoplay', '1');
      parsedUrl.searchParams.set('rel', '0');
      return parsedUrl.toString();
    }

    if (parsedUrl.hostname.includes('vimeo.com')) {
      parsedUrl.searchParams.set('autoplay', '1');
      return parsedUrl.toString();
    }
  } catch {
    return value;
  }

  return value;
}

function videoThumbnailCandidates(value) {
  if (!value) return [];

  try {
    const parsedUrl = new URL(value);

    if (parsedUrl.hostname.includes('youtube.com')) {
      const id = parsedUrl.pathname.split('/embed/')[1]?.split('/')[0];
      return id
        ? [
            `https://img.youtube.com/vi/${id}/maxresdefault.jpg`,
            `https://img.youtube.com/vi/${id}/hqdefault.jpg`,
          ]
        : [];
    }

    if (parsedUrl.hostname.includes('vimeo.com')) {
      return [];
    }
  } catch {
    return [];
  }

  return [];
}

function fileNameFromUrl(value, fallback) {
  const url = String(value || '').trim();
  if (!url) return fallback;
  const segment = url.split('/').pop()?.split('?')[0];
  return segment || fallback;
}

export default function ProjectDetailPage({ project, newsletter, absoluteUrl, investHref }) {
  const gallery = useMemo(() => {
    const items = [project.thumbnail, ...(Array.isArray(project.gallery) ? project.gallery : [])]
      .map((item) => String(item || '').trim())
      .filter(Boolean);

    return Array.from(new Set(items));
  }, [project.gallery, project.thumbnail]);

  const [activeImage, setActiveImage] = useState(gallery[0] || '');
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [videoModalOpen, setVideoModalOpen] = useState(false);

  const statusKey = projectStatusKey(project);
  const cleanTitle = stripHtml(project.title) || 'Untitled Project';
  const summaryText = stripHtml(project.description || project.longDescription);
  const descriptionHtml = String(project.longDescription || project.description || '').trim();
  const progress = progressValue(project);
  const fullyFunded = isFullyFunded(project);
  const videoUrl = normalizeVideoUrl(project.videoUrl);
  const videoModalUrl = autoplayVideoUrl(videoUrl);
  const videoThumbnailOptions = useMemo(() => videoThumbnailCandidates(videoUrl), [videoUrl]);
  const pdfName = fileNameFromUrl(project.pdf, 'project-document.pdf');
  const slides = useMemo(
    () =>
      gallery.map((imageUrl) => ({
        src: imageUrl,
        alt: cleanTitle,
      })),
    [cleanTitle, gallery]
  );
  const activeImageIndex = Math.max(0, gallery.findIndex((imageUrl) => imageUrl === activeImage));
  const videoThumbnailUrl = videoThumbnailOptions[0] || '';

  useEffect(() => {
    if (!videoModalOpen) return undefined;

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setVideoModalOpen(false);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [videoModalOpen]);

  return (
    <div className="bg-white">
      <section className="bg-gradient-to-b from-blue-50/30 to-white px-4 pb-6 pt-26 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <Link href="/projects" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800">
              <FaArrowLeft />
              Back to Projects
            </Link>
            <span className="text-gray-300">|</span>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClassName(project)}`}>
              {projectStatusLabel(project)}
            </span>
          </div>
          <h1 className="mb-4 text-2xl font-bold text-[#103456] md:text-4xl">{cleanTitle}</h1>
        </div>
      </section>

      <section className="px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            <div className="contents lg:col-span-2 lg:block lg:space-y-8">
              <div className="order-1 overflow-hidden rounded-lg lg:order-none">
                {activeImage ? (
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    className="mb-5 block w-full cursor-pointer text-left"
                  >
                    <div className="relative h-100 w-full overflow-hidden">
                      <div className="absolute bottom-4 right-4 rounded-lg bg-black/20 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm">
                        Click to expand
                      </div>
                      <Image
                        src={activeImage}
                        alt={cleanTitle}
                        fill
                        unoptimized={shouldBypassImageOptimization(activeImage)}
                        sizes="500px, 500px, 500px"
                        className="object-contain drop-shadow-[0_18px_35px_rgba(15,23,42,0.18)] transition duration-300 hover:scale-[1.02]"
                      />
                    </div>
                  </button>
                ) : (
                  <div className="mb-5 flex aspect-square w-full items-center justify-center text-slate-500">
                    No gallery images available
                  </div>
                )}

                {gallery.length ? (
                  <div className="relative">
                    <button
                      type="button"
                      className="project-gallery-prev absolute left-0 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-slate-700 shadow-[0_10px_25px_rgba(15,23,42,0.14)] transition hover:bg-blue-50 hover:text-blue-700"
                      aria-label="Previous gallery thumbnails"
                    >
                      <FaChevronLeft />
                    </button>

                    <Swiper
                      modules={[Navigation]}
                      spaceBetween={12}
                      slidesPerView={4}
                      breakpoints={{
                        480: { slidesPerView: 4.2 },
                        768: { slidesPerView: 5.2 },
                        1024: { slidesPerView: 4.6 },
                        1280: { slidesPerView: 5.4 },
                      }}
                      navigation={{
                        prevEl: '.project-gallery-prev',
                        nextEl: '.project-gallery-next',
                      }}
                    >
                      {gallery.map((imageUrl) => (
                        <SwiperSlide key={imageUrl}>
                          <button
                            type="button"
                            onClick={() => setActiveImage(imageUrl)}
                            className={`h-22 md:h-30 w-full overflow-hidden rounded-xl border-2 cursor-pointer ${activeImage === imageUrl ? 'border-blue-600' : 'border-[#d7e6ff] hover:border-blue-300'} bg-[#f0f3ff] transition`}
                          >
                            <div className="relative h-full w-full overflow-hidden rounded-lg">
                              <Image
                                src={imageUrl}
                                alt={cleanTitle}
                                fill
                                unoptimized={shouldBypassImageOptimization(imageUrl)}
                                sizes="160px"
                                className="object-cover"
                              />
                            </div>
                          </button>
                        </SwiperSlide>
                      ))}
                    </Swiper>

                    <button
                      type="button"
                      className="project-gallery-next absolute right-0 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-slate-700 shadow-[0_10px_25px_rgba(15,23,42,0.14)] transition hover:bg-blue-50 hover:text-blue-700"
                      aria-label="Next gallery thumbnails"
                    >
                      <FaChevronRight />
                    </button>
                  </div>
                ) : null}
              </div>

              <div className="order-4 overflow-hidden rounded-3xl border border-[#eef4ff] bg-white p-6 lg:order-none">
                <h2 className="mb-4 text-xl font-bold text-[#103456]">Description</h2>
                {descriptionHtml ? (
                  <div className="blog-content text-gray-700 leading-8" dangerouslySetInnerHTML={{ __html: descriptionHtml }} />
                ) : (
                  <p className="text-gray-700 leading-relaxed">
                    Project description is not available yet.
                  </p>
                )}
              </div>

              {videoUrl ? (
                <div className="order-5 overflow-hidden rounded-3xl border border-[#eef4ff] bg-white p-6 lg:order-none">
                  <button
                    type="button"
                    onClick={() => setVideoModalOpen(true)}
                    className="group relative block w-full overflow-hidden rounded-xl bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950 text-left"
                  >
                    {videoThumbnailUrl ? (
                      <Image
                        key={videoThumbnailUrl}
                        src={videoThumbnailUrl}
                        alt={`${cleanTitle} video thumbnail`}
                        fill
                        unoptimized={shouldBypassImageOptimization(videoThumbnailUrl)}
                        sizes="(min-width: 1024px) 60rem, 100vw"
                        className="object-cover transition duration-300 group-hover:scale-[1.02]"
                      />
                    ) : null}
                    <div className="absolute inset-0 bg-slate-950/20 cursor-pointer" />
                    <div className="flex min-h-50 md:min-h-110 items-center justify-center px-6 py-10">
                      <div className="relative z-10 text-center text-white">
                        <span className="mx-auto flex h-18 w-18 items-center justify-center rounded-full bg-white/15 text-2xl backdrop-blur-sm transition group-hover:scale-105 group-hover:bg-white/20 cursor-pointer">
                          <FaPlay className="ml-1 cursor-pointer" />
                        </span>
                      </div>
                    </div>
                  </button>
                </div>
              ) : null}

              {project.faq?.length ? (
                <div className="order-6 overflow-hidden rounded-3xl border border-[#eef4ff] bg-white p-6 lg:order-none">
                  <h2 className="mb-4 text-xl font-bold text-[#103456]">Frequently Asked Questions</h2>
                  <div className="divide-y divide-blue-100">
                    {project.faq.map((item, index) => (
                      <div key={`${item.question}-${index}`} className="py-6 first:pt-0 last:pb-0">
                        <h4 className="mb-2 font-medium text-[#103456]">{stripHtml(item.question) || `Question ${index + 1}`}</h4>
                        <p className="text-sm text-gray-600">{stripHtml(item.answer) || 'Answer will be shared soon.'}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {project.pdf ? (
                <div className="order-7 overflow-hidden rounded-3xl border border-[#eef4ff] bg-white p-6 lg:order-none">
                  <h2 className="mb-4 text-xl font-bold text-[#103456]">Project Documents</h2>
                  <div className="flex flex-wrap gap-3">
                    <a
                      href={project.pdf}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#f0f7ff] px-4 py-2 text-sm text-[#1e2f4a] transition hover:-translate-y-0.5 hover:bg-[#e0edff]"
                    >
                      <FaFilePdf className="text-red-500" />
                      <span>{pdfName}</span>
                      <FaDownload className="text-blue-500" />
                    </a>
                  </div>
                </div>
              ) : null}
            </div>

            <div className="contents lg:block lg:space-y-6">
              <div className="order-2 rounded-3xl bg-gradient-to-br from-blue-600 to-blue-500 p-6 text-white lg:order-none">
                <h3 className="mb-4 text-xl font-semibold">Investment Summary</h3>
                <div className="space-y-3 text-white/90">
                  <div className="flex justify-between gap-4">
                    <span>Funding Target:</span>
                    <span className="font-bold">{formatCurrency(project.targetAmount)}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span>{statusKey === 'upcoming' ? 'Projected Raise:' : 'Raised So Far:'}</span>
                    <span className="font-bold">
                      {statusKey === 'upcoming' ? formatCurrency(project.targetAmount) : formatCurrency(project.collectedAmount)}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span>Minimum Investment:</span>
                    <span className="font-bold">{formatCurrency(project.minInvestment)}</span>
                  </div>
                  <div className="mt-4">
                    <div className="mb-1 flex justify-between text-sm">
                      <span>Progress</span>
                      <span>{statusKey === 'upcoming' ? 'Coming Soon' : `${progress}%`}</span>
                    </div>
                    <div className="h-3 overflow-hidden rounded-full bg-white/30">
                      <div
                        className="h-full rounded-full bg-white"
                        style={{ width: `${statusKey === 'upcoming' ? 0 : progress}%` }}
                      />
                    </div>
                  </div>
                </div>

                {!fullyFunded ? (
                  <Link
                    href={investHref || '/investor/investment-projects'}
                    className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white py-3 font-semibold text-blue-600 transition hover:bg-blue-50"
                  >
                    Invest Now
                  </Link>
                ) : null}
              </div>

              <div className="order-3 overflow-hidden rounded-3xl border border-[#eef4ff] bg-white p-6 lg:order-none">
                <h3 className="mb-4 text-lg font-semibold text-[#103456]">Financial Details</h3>
                <div className="space-y-3">
                  <div className="flex justify-between gap-4">
                    <span className="text-gray-600">Project Type:</span>
                    <span className="font-bold text-[#103456]">{project.projectType}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-gray-600">{statusKey === 'completed' ? 'Achieved ROI:' : 'Expected Profit:'}</span>
                    <span className="font-bold text-green-600">{expectedReturnLabel(project)}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-gray-600">Duration:</span>
                    <span className="font-bold text-[#103456]">{durationLabel(project.duration)}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-gray-600">Profit Disbursement:</span>
                    <span className="font-bold text-[#103456]">{project.profitDisbursementCycle}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-gray-600">Investment Disbursement:</span>
                    <span className="font-bold text-[#103456]">{project.investmentDisbursementCycle}</span>
                  </div>
                </div>
              </div>

              <div className="order-8 overflow-hidden rounded-3xl border border-[#eef4ff] bg-blue-50/50 p-6 lg:order-none">
                <h3 className="mb-4 text-lg font-semibold text-[#103456]">Share This Project</h3>
                <div className="flex gap-3">
                  <Link href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(absoluteUrl)}`} target="_blank" className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-white transition hover:bg-blue-700">
                    <FaFacebookF />
                  </Link>
                  <Link href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(absoluteUrl)}&text=${encodeURIComponent(cleanTitle)}`} target="_blank" className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-500 text-white transition hover:bg-sky-600">
                    <FaXTwitter />
                  </Link>
                  <Link href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(absoluteUrl)}`} target="_blank" className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-800 text-white transition hover:bg-blue-900">
                    <FaLinkedinIn />
                  </Link>
                  <Link href={`https://wa.me/?text=${encodeURIComponent(`${cleanTitle} ${absoluteUrl}`)}`} target="_blank" className="flex h-10 w-10 items-center justify-center rounded-full bg-green-600 text-white transition hover:bg-green-700">
                    <FaWhatsapp />
                  </Link>
                </div>
              </div>

              {!project.pdf && !videoUrl ? (
                <div className="order-9 overflow-hidden rounded-3xl border border-[#eef4ff] bg-white p-6 lg:order-none">
                  <div className="flex items-center gap-3 text-sm text-slate-500">
                    <FaGlobe className="text-blue-600" />
                    <span>Additional media and documents will be added as this project progresses.</span>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <NewsletterSection newsletter={newsletter} />

      {videoModalOpen && videoModalUrl ? (
        <div
          className="fixed inset-0 z-99999 flex items-center justify-center bg-slate-950/20 px-4 py-6"
          role="dialog"
          aria-modal="true"
          aria-label={`${cleanTitle} video player`}
          onClick={() => setVideoModalOpen(false)}
        >
          <div
            className="relative w-full max-w-6xl overflow-hidden rounded-2xl bg-black shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setVideoModalOpen(false)}
              className="absolute right-3 top-3 z-10 rounded-full bg-black/60 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-black/80"
            >
              Close
            </button>
            <div className="aspect-video w-full">
              <iframe
                className="h-full w-full"
                src={videoModalUrl}
                title={`${cleanTitle} video`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen; web-share"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      ) : null}

      <Lightbox
        open={lightboxOpen}
        close={() => setLightboxOpen(false)}
        index={activeImageIndex}
        slides={slides}
        on={{
          view: ({ index }) => {
            setActiveImage(gallery[index] || gallery[0] || '');
          },
        }}
      />
    </div>
  );
}
