import HomeIcon from '@/components/home/HomeIcon';
import SectionHeading from '@/components/home/SectionHeading';
import { getFeatureAccentClasses } from '@/components/home/home-icons';

function FeatureCard({ item }) {
  const accent = getFeatureAccentClasses(item.color);

  return (
    <article className={`rounded-3xl border bg-white p-7 shadow-[0_2px_12px_rgba(14,60,120,0.05)] ${accent.border}`}>
      <div className={`mb-5 flex h-14 w-14 items-center justify-center rounded-2xl ${accent.bg}`}>
        <HomeIcon name={item.icon} className={`h-5 w-5 ${accent.icon}`} />
      </div>
      <h3 className="mb-2.5 text-lg font-extrabold text-slate-950">{item.title}</h3>
      <p className="text-sm leading-7 text-slate-500">{item.desc}</p>
    </article>
  );
}

export default function WhyUsSection({ whyUs }) {
  return (
    <section className="bg-[#f8faff] px-6 py-24">
      <div className="mx-auto max-w-7xl">
        <SectionHeading tag={whyUs.tag} title={whyUs.title} sub={whyUs.sub} />
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {whyUs.items.map((item, index) => <FeatureCard key={`${item.title}-${index}`} item={item} />)}
        </div>
      </div>
    </section>
  );
}
