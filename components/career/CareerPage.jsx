import Image from 'next/image';
import Link from 'next/link';
import {
  FaBriefcase,
  FaChartLine,
  FaClock,
  FaDollarSign,
  FaGraduationCap,
  FaHeart,
  FaMagnifyingGlass,
  FaUsers,
} from 'react-icons/fa6';

import CareerJobsList from '@/components/frontend/CareerJobsList';
import { normalizeCareerPageContent } from '@/lib/career-page-content';
import { shouldBypassImageOptimization } from '@/lib/next-image';

const benefitIconMap = {
  'dollar-sign': FaDollarSign,
  heart: FaHeart,
  'graduation-cap': FaGraduationCap,
  clock: FaClock,
  users: FaUsers,
  'chart-line': FaChartLine,
};

function HtmlBlock({ html, className }) {
  return <div className={className} dangerouslySetInnerHTML={{ __html: html || '' }} />;
}

function CareerBenefitIcon({ icon }) {
  const Icon = benefitIconMap[String(icon || '').toLowerCase()] || FaBriefcase;
  return <Icon />;
}

function SectionHeading({ titleHtml, subtitleHtml }) {
  return (
    <div className="text-center">
      <HtmlBlock html={titleHtml} className="text-4xl font-bold text-[#103456] md:text-5xl [&_span]:text-blue-600" />
      {subtitleHtml ? <HtmlBlock html={subtitleHtml} className="mt-4 text-lg text-slate-500" /> : null}
    </div>
  );
}

export default function CareerPage({ content, jobs }) {
  const page = normalizeCareerPageContent(content);

  return (
    <div className="bg-white">
      <section className="bg-gradient-to-b from-blue-50/30 to-white px-4 pb-20 pt-36 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-4xl text-center">
            <HtmlBlock
              html={page.hero.badgeHtml}
              className="mb-6 inline-flex rounded-full bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-600 [&_svg]:mr-2 [&_svg]:inline"
            />
            <HtmlBlock
              html={page.hero.titleHtml}
              className="mb-6 text-5xl font-bold leading-tight text-[#103456] md:text-6xl [&_span]:text-blue-600"
            />
            <HtmlBlock html={page.hero.descriptionHtml} className="mx-auto max-w-3xl text-xl text-gray-600" />
            <Link
              href={page.hero.primaryHref || '#open-positions'}
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-blue-600 px-8 py-3.5 text-lg font-semibold text-white transition hover:scale-[1.02] hover:bg-blue-700 hover:shadow-[0_10px_25px_-5px_rgba(37,99,235,0.4)]"
            >
              <FaMagnifyingGlass />
              {page.hero.primaryLabel}
            </Link>
          </div>
        </div>
      </section>

      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <SectionHeading titleHtml={page.benefitsSection.titleHtml} subtitleHtml={page.benefitsSection.subtitleHtml} />
          <div className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3">
            {page.benefitsSection.items.map((benefit, index) => (
              <div
                key={`${benefit.titleHtml}-${index}`}
                className="rounded-3xl border border-[#eef4ff] bg-white p-8 transition duration-300 hover:-translate-y-1.5 hover:border-blue-600 hover:shadow-[0_25px_35px_-15px_rgba(37,99,235,0.25)]"
              >
                <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-2xl text-white">
                  <CareerBenefitIcon icon={benefit.icon} />
                </div>
                <HtmlBlock html={benefit.titleHtml} className="mb-3 text-xl font-bold text-[#103456]" />
                <HtmlBlock html={benefit.descriptionHtml} className="text-gray-600" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="open-positions" className="bg-blue-50/30 px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <SectionHeading titleHtml={page.jobsSection.titleHtml} subtitleHtml={page.jobsSection.subtitleHtml} />
          <CareerJobsList jobs={jobs} section={page.jobsSection} />
        </div>
      </section>

      <section className="bg-gradient-to-br from-blue-600 to-indigo-700 px-4 py-20 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-16 text-center">
            <HtmlBlock html={page.lifeSection.titleHtml} className="text-4xl font-bold md:text-5xl [&_span]:text-white/90" />
            <HtmlBlock html={page.lifeSection.subtitleHtml} className="mt-4 text-lg text-blue-100" />
          </div>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {page.lifeSection.items.map((item, index) => (
              <div key={`${item.titleHtml}-${index}`} className="rounded-3xl bg-white/10 p-8 text-center backdrop-blur-sm">
                <div className="mb-6 flex h-50 items-center justify-center overflow-hidden rounded-2xl bg-white/20 text-6xl">
                  {item.imageUrl ? (
                    <div className="relative h-full w-full">
                      <Image
                        src={item.imageUrl}
                        alt={item.imageAlt || item.titleHtml.replace(/<[^>]*>/g, '') || 'Career culture image'}
                        fill
                        unoptimized={shouldBypassImageOptimization(item.imageUrl)}
                        sizes="(min-width: 768px) 30vw, 100vw"
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    item.emoji
                  )}
                </div>
                <HtmlBlock html={item.titleHtml} className="mb-3 text-xl font-bold" />
                <HtmlBlock html={item.descriptionHtml} className="text-blue-100" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <SectionHeading titleHtml={page.processSection.titleHtml} subtitleHtml={page.processSection.subtitleHtml} />
          <div className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-4">
            {page.processSection.steps.map((step, index) => (
              <div key={`${step.titleHtml}-${index}`} className="text-center">
                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-3xl font-bold text-white">
                  {index + 1}
                </div>
                <HtmlBlock html={step.titleHtml} className="mb-2 text-lg font-bold text-[#103456]" />
                <HtmlBlock html={step.descriptionHtml} className="text-sm text-gray-600" />
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
