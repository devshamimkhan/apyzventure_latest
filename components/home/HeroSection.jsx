import Link from 'next/link';

export default function HeroSection({ hero }) {
  return (
    <section className="relative overflow-hidden bg-[#f8faff] px-6 pb-24 pt-36 [background-image:radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(37,99,235,0.12)_0%,transparent_70%)]">
      <div className="absolute -right-20 -top-20 h-[31rem] w-[31rem] rounded-full bg-linear-to-br from-indigo-500 to-blue-500 opacity-10 blur-3xl" />
      <div className="absolute -bottom-16 -left-16 h-[25rem] w-[25rem] rounded-full bg-linear-to-br from-emerald-400 to-emerald-600 opacity-10 blur-3xl" />
      <div className="absolute inset-0 [background-image:linear-gradient(rgba(37,99,235,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(37,99,235,0.04)_1px,transparent_1px)] [background-size:60px_60px]" />

      <div className="relative mx-auto max-w-7xl text-center">
        <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-5 py-2">
          <span className="h-2 w-2 rounded-full bg-green-500 shadow-[0_0_12px_#22c55e]" />
          <span className="text-sm font-bold text-blue-600">{hero.badge}</span>
        </div>

        <h1
          className="mx-auto mb-6 max-w-4xl text-balance text-5xl font-extrabold leading-none tracking-[-0.04em] text-slate-950 sm:text-6xl lg:text-[4rem] [&_span]:bg-linear-to-r [&_span]:from-blue-600 [&_span]:to-indigo-500 [&_span]:bg-clip-text [&_span]:text-transparent"
          dangerouslySetInnerHTML={{ __html: hero.titleHtml }}
        />

        <div
          className="mx-auto mb-10 max-w-3xl text-balance text-lg leading-8 text-slate-600 sm:text-xl"
          dangerouslySetInnerHTML={{ __html: hero.descriptionHtml }}
        />

        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link
            href={hero.primaryCtaHref || '/investor/investment-projects'}
            className="rounded-full bg-linear-to-r from-blue-600 to-indigo-500 px-8 py-3.5 text-base font-bold text-white shadow-[0_10px_30px_rgba(99,102,241,0.32)] transition-transform duration-200 hover:-translate-y-0.5"
          >
            {hero.primaryCtaLabel}
          </Link>
          <Link
            href={hero.secondaryCtaHref || '#projects'}
            className="rounded-full border-2 border-blue-100 bg-white px-8 py-3.5 text-base font-bold text-slate-800 transition-colors duration-200 hover:border-blue-200 hover:text-blue-700"
          >
            {hero.secondaryCtaLabel}
          </Link>
        </div>
      </div>
    </section>
  );
}
