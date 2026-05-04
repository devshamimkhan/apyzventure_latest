export default function SectionHeading({ tag, title, sub }) {
  return (
    <div className="mb-14 text-center">
      <div className="mb-4 inline-block rounded-full border border-blue-200 bg-blue-50 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.18em] text-blue-600">
        {tag}
      </div>
      <h2
        className="mb-3 text-balance text-2xl font-bold tracking-tight text-slate-950 sm:text-4xl [&_span]:bg-linear-to-r [&_span]:from-blue-600 [&_span]:to-indigo-500 [&_span]:bg-clip-text [&_span]:text-transparent"
        dangerouslySetInnerHTML={{ __html: title }}
      />
      <div
        className="mx-auto max-w-2xl text-base leading-7 text-slate-500 sm:text-lg"
        dangerouslySetInnerHTML={{ __html: sub }}
      />
    </div>
  );
}
