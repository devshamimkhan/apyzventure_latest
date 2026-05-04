import Link from 'next/link';
import {
  FaBolt,
  FaBuilding,
  FaChartLine,
  FaCheck,
  FaGraduationCap,
  FaIndustry,
  FaLeaf,
  FaLaptopCode,
  FaMoneyBillTrendUp,
  FaRocket,
  FaShieldHalved,
  FaStethoscope,
  FaUsers,
} from 'react-icons/fa6';

import { normalizeBusinessPageContent } from '@/lib/business-page-content';

const iconMap = {
  check: FaCheck,
  bolt: FaBolt,
  users: FaUsers,
  'chart-line': FaChartLine,
  shield: FaShieldHalved,
  'money-trend': FaMoneyBillTrendUp,
  leaf: FaLeaf,
  industry: FaIndustry,
  building: FaBuilding,
  'laptop-code': FaLaptopCode,
  stethoscope: FaStethoscope,
  'graduation-cap': FaGraduationCap,
};

function HtmlBlock({ html, className }) {
  return <div className={className} dangerouslySetInnerHTML={{ __html: html || '' }} />;
}

function FadeIn({ children, delay = 0, className = '' }) {
  return (
    <div
      className={`animate-in fade-in slide-in-from-bottom-4 duration-700 fill-mode-both ${className}`.trim()}
      style={{ animationDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

function SectionHeading({ titleHtml, subtitleHtml }) {
  return (
    <FadeIn className="text-center">
      <HtmlBlock html={titleHtml} className="mb-4 text-4xl font-bold text-[#103456] md:text-5xl [&_span]:text-blue-600" />
      <HtmlBlock html={subtitleHtml} className="mx-auto max-w-2xl text-lg text-slate-500" />
    </FadeIn>
  );
}

function BusinessIcon({ icon }) {
  const Icon = iconMap[String(icon || '').toLowerCase()] || FaCheck;
  return <Icon />;
}

export default function BusinessPage({ content }) {
  const page = normalizeBusinessPageContent(content);

  return (
    <div className="bg-white">
      <section className="relative overflow-hidden bg-[radial-gradient(circle_at_top,rgba(59,130,246,0.18),transparent_42%),linear-gradient(180deg,rgba(239,246,255,0.92)_0%,rgba(255,255,255,1)_70%)] px-4 pt-36 sm:px-6 lg:px-8">
        <div className="absolute inset-x-0 top-8 -z-10 mx-auto h-72 w-72 rounded-full bg-blue-300/25 blur-3xl" />
        <div className="absolute right-0 top-24 -z-10 h-64 w-64 rounded-full bg-indigo-200/35 blur-3xl" />
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-4xl text-center">
            <FadeIn delay={50}>
              <div className="mb-6 inline-flex items-center gap-3 rounded-full border border-blue-100 bg-white/80 px-4 py-2 text-sm font-semibold text-blue-600 shadow-[0_18px_45px_-28px_rgba(37,99,235,0.65)] backdrop-blur">
                <FaRocket className="text-blue-500" />
                <HtmlBlock
                  html={page.hero.badgeHtml}
                  className="[&_svg]:mr-2 [&_svg]:inline"
                />
              </div>
            </FadeIn>
            <FadeIn delay={120}>
              <HtmlBlock
                html={page.hero.titleHtml}
                className="mb-6 text-5xl font-bold leading-tight text-[#103456] md:text-6xl [&_span]:bg-gradient-to-r [&_span]:from-blue-600 [&_span]:to-indigo-500 [&_span]:bg-clip-text [&_span]:text-transparent"
              />
            </FadeIn>
            <FadeIn delay={180}>
              <HtmlBlock html={page.hero.subtitleHtml} className="mb-4 text-xl font-light text-gray-600" />
            </FadeIn>
            <FadeIn delay={240}>
              <HtmlBlock html={page.hero.descriptionHtml} className="mx-auto mb-10 max-w-3xl text-lg leading-8 text-gray-500" />
            </FadeIn>
          </div>

        </div>
      </section>

      <section className="relative px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
            {page.statsSection.items.map((stat, index) => (
              <FadeIn key={`${stat.label}-${index}`} delay={100 + index * 80}>
                <div className="group relative overflow-hidden rounded-[1.75rem] border border-blue-100 bg-gradient-to-br from-blue-600 via-blue-500 to-indigo-500 p-8 text-center text-white shadow-[0_24px_60px_-35px_rgba(37,99,235,0.8)] transition duration-500 hover:-translate-y-2">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.28),transparent_35%)] opacity-90 transition duration-500 group-hover:scale-110" />
                  <div className="relative">
                    <div className="mb-2 text-4xl font-bold tracking-tight">{stat.value}</div>
                    <div className="text-lg text-blue-100">{stat.label}</div>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <SectionHeading titleHtml={page.featuresSection.titleHtml} subtitleHtml={page.featuresSection.subtitleHtml} />
          <div className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3">
            {page.featuresSection.items.map((feature, index) => (
              <FadeIn
                key={`${feature.titleHtml}-${index}`}
                delay={100 + index * 70}
              >
                <div className="group h-full rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-[0_18px_40px_-30px_rgba(15,23,42,0.4)] transition duration-500 hover:-translate-y-2 hover:border-blue-300 hover:shadow-[0_32px_60px_-30px_rgba(37,99,235,0.28)]">
                  <div className="mb-4 flex h-15 w-15 items-center justify-center rounded-2xl bg-gradient-to-br from-[#eef4ff] to-white text-2xl text-blue-600 shadow-inner transition duration-500 group-hover:scale-110 group-hover:rotate-3">
                    <BusinessIcon icon={feature.icon} />
                  </div>
                  <HtmlBlock html={feature.titleHtml} className="mb-3 text-xl font-bold text-[#103456]" />
                  <HtmlBlock html={feature.descriptionHtml} className="leading-7 text-gray-600" />
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-[linear-gradient(180deg,rgba(239,246,255,0.7),rgba(255,255,255,1))] px-4 py-20 sm:px-6 lg:px-8">
        <div className="absolute left-0 top-10 -z-10 h-56 w-56 rounded-full bg-blue-200/35 blur-3xl" />
        <div className="mx-auto max-w-7xl">
          <SectionHeading titleHtml={page.stepsSection.titleHtml} subtitleHtml={page.stepsSection.subtitleHtml} />
          <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
            {page.stepsSection.items.map((step, index) => (
              <FadeIn key={`${step.titleHtml}-${index}`} delay={100 + index * 80}>
                <div className="group relative rounded-[1.75rem] border border-[#dbeafe] bg-white p-8 text-center shadow-[0_22px_50px_-40px_rgba(30,64,175,0.55)] transition duration-500 hover:-translate-y-2 hover:shadow-[0_32px_70px_-35px_rgba(37,99,235,0.3)]">
                  <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-blue-400 to-transparent opacity-70" />
                  <div className="mx-auto mb-6 flex h-15 w-15 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-2xl font-bold text-white shadow-[0_14px_30px_-18px_rgba(37,99,235,0.8)] transition duration-500 group-hover:scale-110">
                    {index + 1}
                  </div>
                  <HtmlBlock html={step.titleHtml} className="mb-2 text-lg font-bold text-[#103456]" />
                  <HtmlBlock html={step.descriptionHtml} className="text-sm leading-7 text-gray-600" />
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <SectionHeading titleHtml={page.sectorsSection.titleHtml} subtitleHtml={page.sectorsSection.subtitleHtml} />
          <div className="mt-16 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {page.sectorsSection.items.map((sector, index) => (
              <FadeIn
                key={`${sector.titleHtml}-${index}`}
                delay={100 + index * 60}
              >
                <div className="group flex items-center gap-4 rounded-[1.5rem] border border-gray-200 bg-white p-5 shadow-[0_18px_35px_-30px_rgba(15,23,42,0.35)] transition duration-500 hover:-translate-y-2 hover:border-blue-300 hover:shadow-[0_30px_55px_-28px_rgba(37,99,235,0.24)]">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#eef4ff] to-white text-xl text-blue-600 transition duration-500 group-hover:scale-110 group-hover:rotate-3">
                    <BusinessIcon icon={sector.icon} />
                  </div>
                  <div>
                    <HtmlBlock html={sector.titleHtml} className="font-bold text-[#103456]" />
                    <HtmlBlock html={sector.descriptionHtml} className="text-sm leading-6 text-gray-600" />
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-blue-50/30 px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <SectionHeading titleHtml={page.storiesSection.titleHtml} subtitleHtml={page.storiesSection.subtitleHtml} />
          <div className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-2">
            {page.storiesSection.items.map((story, index) => (
              <FadeIn key={`${story.titleHtml}-${index}`} delay={120 + index * 120}>
                <div className="rounded-2xl border border-[#eef4ff] bg-white p-8 shadow-[0_20px_36px_-30px_rgba(15,23,42,0.2)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_26px_44px_-28px_rgba(37,99,235,0.2)]">
                  <div className="mb-6 flex items-start gap-4">
                    <div className="flex h-15 w-15 items-center justify-center rounded-full bg-blue-600 text-xl font-semibold text-white">
                      {story.initials}
                    </div>
                    <div>
                      <HtmlBlock html={story.titleHtml} className="text-xl font-bold text-[#103456]" />
                      <HtmlBlock html={story.metaHtml} className="text-sm text-gray-500" />
                    </div>
                  </div>
                  <HtmlBlock html={`&quot;${story.quoteHtml}&quot;`} className="mb-6 text-lg italic leading-8 text-gray-600" />
                  <div className="grid grid-cols-3 gap-3 text-sm">
                    <div className="rounded-xl bg-blue-50 px-3 py-4 text-center">
                      <span className="text-xl font-bold text-blue-600">{story.statOneValue}</span>
                      <br />
                      <span className="text-gray-500">{story.statOneLabel}</span>
                    </div>
                    <div className="rounded-xl bg-blue-50 px-3 py-4 text-center">
                      <span className="text-xl font-bold text-blue-600">{story.statTwoValue}</span>
                      <br />
                      <span className="text-gray-500">{story.statTwoLabel}</span>
                    </div>
                    <div className="rounded-xl bg-blue-50 px-3 py-4 text-center">
                      <span className="text-xl font-bold text-blue-600">{story.statThreeValue}</span>
                      <br />
                      <span className="text-gray-500">{story.statThreeLabel}</span>
                    </div>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          <FadeIn>
            <HtmlBlock html={page.faqSection.titleHtml} className="mb-12 text-center text-4xl font-bold text-[#103456] md:text-5xl [&_span]:text-blue-600" />
          </FadeIn>
          <div className="space-y-4">
            {page.faqSection.items.map((faq, index) => (
              <FadeIn key={`${faq.questionHtml}-${index}`} delay={100 + index * 70}>
                <details className="group rounded-[1.75rem] border border-blue-100 bg-white p-6 shadow-[0_18px_36px_-30px_rgba(15,23,42,0.3)] transition duration-500 hover:-translate-y-1 hover:border-blue-300 hover:shadow-[0_28px_55px_-28px_rgba(37,99,235,0.2)]">
                  <summary className="cursor-pointer list-none pr-8 text-lg font-semibold text-[#103456] marker:content-none">
                    <div className="flex items-center justify-between gap-4">
                      <HtmlBlock html={faq.questionHtml} className="inline" />
                      <span className="text-2xl font-light text-blue-500 transition duration-300 group-open:rotate-45">+</span>
                    </div>
                  </summary>
                  <HtmlBlock html={faq.answerHtml} className="mt-4 leading-7 text-gray-600" />
                </details>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-gradient-to-br from-blue-600 to-indigo-700 px-4 py-20 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <FadeIn>
            <HtmlBlock html={page.ctaSection.titleHtml} className="mb-6 text-4xl font-bold md:text-5xl" />
          </FadeIn>
          <FadeIn delay={100}>
            <HtmlBlock html={page.ctaSection.descriptionHtml} className="mb-8 text-lg leading-8 text-blue-100" />
          </FadeIn>
          <FadeIn delay={180}>
            <div className="flex flex-col justify-center gap-4 sm:flex-row">
            <Link
              href={page.ctaSection.primaryHref || '/contact'}
              className="inline-flex items-center justify-center rounded-full bg-white px-8 py-4 text-lg font-semibold text-blue-600 shadow-lg transition duration-300 hover:-translate-y-1 hover:bg-blue-50"
            >
              {page.ctaSection.primaryLabel}
            </Link>
            <Link
              href={page.ctaSection.secondaryHref || '/contact'}
              className="inline-flex items-center justify-center rounded-full border-2 border-white px-8 py-4 text-lg font-semibold text-white transition duration-300 hover:-translate-y-1 hover:bg-white/10"
            >
              {page.ctaSection.secondaryLabel}
            </Link>
            </div>
          </FadeIn>
        </div>
      </section>
    </div>
  );
}
