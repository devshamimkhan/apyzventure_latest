import { normalizeAboutPageContent } from '@/lib/about-page-content';
import { shouldBypassImageOptimization } from '@/lib/next-image';
import Image from 'next/image';
import Link from 'next/link';
import {
  FaArrowRight,
  FaChartLine,
  FaDiagramProject,
  FaHandshake,
  FaLightbulb,
  FaMedal,
  FaQuoteLeft,
  FaSeedling,
  FaShieldHalved,
  FaStarAndCrescent,
  FaUsers,
} from 'react-icons/fa6';

const iconMap = {
  'diagram-project': FaDiagramProject,
  handshake: FaHandshake,
  lightbulb: FaLightbulb,
  'chart-line': FaChartLine,
  shield: FaShieldHalved,
  crescent: FaStarAndCrescent,
  users: FaUsers,
  seedling: FaSeedling,
  medal: FaMedal,
};

function HtmlBlock({ html, className }) {
  return <div className={className} dangerouslySetInnerHTML={{ __html: html || '' }} />;
}

function AboutIcon({ icon }) {
  const Icon = iconMap[String(icon || '').toLowerCase()] || FaLightbulb;
  return <Icon className="text-2xl" />;
}

export default function AboutPage({ content }) {
  const page = normalizeAboutPageContent(content);

  return (
    <div className="bg-white">
      <section className="bg-gradient-to-b from-blue-50/30 to-white px-4 pb-16 pt-36 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <HtmlBlock
              html={page.hero.badgeHtml}
              className="mb-6 inline-flex rounded-full bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-600 [&_span]:text-blue-600"
            />
            <HtmlBlock
              html={page.hero.titleHtml}
              className="mb-6 text-5xl font-bold leading-tight text-[#103456] md:text-6xl [&_span]:text-blue-600"
            />
            <HtmlBlock
              html={page.hero.descriptionHtml}
              className="mx-auto max-w-5xl text-xl leading-relaxed text-gray-600"
            />
          </div>
        </div>
      </section>

      <section className="px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 md:grid-cols-2">
            {page.principlesSection.cards.map((card, index) => (
              <div
                key={`${card.titleHtml}-${index}`}
                className="rounded-3xl border border-blue-100 bg-white p-10 transition-all duration-300 hover:-translate-y-2 hover:border-blue-500 hover:shadow-[0_30px_45px_-20px_rgba(37,99,235,0.3)]"
              >
                <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white">
                  <AboutIcon icon={card.icon} />
                </div>
                <HtmlBlock html={card.titleHtml} className="mb-4 text-xl font-bold text-[#103456]" />
                <HtmlBlock html={card.descriptionHtml} className="text-md leading-relaxed text-gray-600" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <HtmlBlock html={page.storySection.titleHtml} className="mb-4 text-4xl font-bold text-[#103456] md:text-5xl [&_span]:text-blue-600" />
            <HtmlBlock html={page.storySection.subtitleHtml} className="text-lg text-slate-500" />
          </div>

          <div className="rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 p-10 text-white md:p-12">
            <div className="grid items-center gap-8 md:grid-cols-2">
              <div>
                <FaQuoteLeft className="mb-4 text-6xl text-white/30" />
                <HtmlBlock html={page.storySection.introHtml} className="mb-6 text-lg leading-relaxed text-white/90" />
                <HtmlBlock html={page.storySection.bodyHtml} className="text-lg leading-relaxed text-white/90" />
              </div>

              <div className="relative">
                {page.storySection.imageUrl ? (
                  <div className="relative aspect-[4/3] overflow-hidden rounded-2xl shadow-2xl">
                    <Image
                      src={page.storySection.imageUrl}
                      alt={page.storySection.imageAlt || 'Story image'}
                      fill
                      unoptimized={shouldBypassImageOptimization(page.storySection.imageUrl)}
                      sizes="(min-width: 1024px) 32rem, (min-width: 768px) 40vw, 100vw"
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex aspect-[4/3] items-center justify-center rounded-2xl bg-white/10 text-white/70">
                    No image selected
                  </div>
                )}
                <div className="absolute -bottom-5 -right-5 flex h-32 w-32 items-center justify-center rounded-full border-2 border-white/30 bg-white/10 text-2xl font-bold text-white backdrop-blur">
                  {page.storySection.yearLabel}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-blue-50/30 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-16 text-center">
            <HtmlBlock html={page.valuesSection.titleHtml} className="mb-4 text-4xl font-bold text-[#103456] md:text-5xl [&_span]:text-blue-600" />
            <HtmlBlock html={page.valuesSection.subtitleHtml} className="text-lg text-slate-500" />
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {page.valuesSection.items.map((card, index) => (
              <div
                key={`${card.titleHtml}-${index}`}
                className="rounded-2xl border border-blue-100 bg-white p-8 text-center transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_30px_45px_-20px_rgba(37,99,235,0.3)]"
              >
                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-white">
                  <AboutIcon icon={card.icon} />
                </div>
                <HtmlBlock html={card.titleHtml} className="mb-3 text-xl font-bold text-[#103456]" />
                <HtmlBlock html={card.descriptionHtml} className="text-gray-600" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-16 text-center">
            <HtmlBlock html={page.leadershipSection.titleHtml} className="mb-4 text-4xl font-bold text-[#103456] md:text-5xl [&_span]:text-blue-600" />
            <HtmlBlock html={page.leadershipSection.subtitleHtml} className="text-lg text-slate-500" />
          </div>

          <div className={`grid gap-8 ${page.leadershipSection.members.length > 2 ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
            {page.leadershipSection.members.map((member, index) => (
              <div
                key={`${member.nameHtml}-${index}`}
                className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-md transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_30px_45px_-20px_rgba(37,99,235,0.25)]"
              >
                <div className="flex h-64 items-center justify-center border-b border-gray-100 bg-white">
                  <div className="flex h-40 w-40 items-center justify-center overflow-hidden rounded-full bg-gray-100 ring-4 ring-gray-100">
                    {member.imageUrl ? (
                      <div className="relative h-full w-full">
                        <Image
                          src={member.imageUrl}
                          alt={member.nameHtml.replace(/<[^>]*>/g, '') || 'Leader image'}
                          fill
                          unoptimized={shouldBypassImageOptimization(member.imageUrl)}
                          sizes="160px"
                          className="object-cover"
                        />
                      </div>
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gray-200 text-4xl font-semibold text-gray-500">
                        <span>{member.initials}</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="p-6 text-center">
                  <HtmlBlock html={member.nameHtml} className="mb-2 text-2xl font-bold text-gray-900" />
                  <HtmlBlock
                    html={member.roleHtml}
                    className="mb-3 font-semibold text-transparent bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text"
                  />
                  <HtmlBlock html={member.descriptionHtml} className="text-sm text-gray-600" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-gradient-to-br from-blue-600 to-indigo-700 px-4 py-20 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <HtmlBlock html={page.ctaSection.titleHtml} className="mb-6 text-2xl font-bold md:text-3xl" />
          <HtmlBlock html={page.ctaSection.descriptionHtml} className="mb-8 text-lg text-blue-100" />
          <div className="flex flex-col justify-center gap-4 sm:flex-row">
            <Link
              href={page.ctaSection.primaryHref || '/projects'}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-8 py-4 text-lg font-semibold text-blue-600 shadow-lg transition hover:bg-blue-50"
            >
              {page.ctaSection.primaryLabel}
              <FaArrowRight />
            </Link>
            <Link
              href={page.ctaSection.secondaryHref || '/contact'}
              className="inline-flex items-center justify-center rounded-full border-2 border-white px-8 py-4 text-lg font-semibold text-white transition hover:bg-white/10"
            >
              {page.ctaSection.secondaryLabel}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
