import HomeCounter from '@/components/home/HomeCounter';
import HomeIcon from '@/components/home/HomeIcon';

export default function StatsSection({ stats }) {
  return (
    <section className="relative overflow-hidden bg-linear-to-br from-blue-800 to-indigo-600 px-6 py-20">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_50%,rgba(255,255,255,0.05)_0%,transparent_50%),radial-gradient(circle_at_80%_20%,rgba(255,255,255,0.04)_0%,transparent_40%)]" />
      <div className="relative mx-auto grid max-w-7xl gap-6 md:grid-cols-2 xl:grid-cols-3">
        {stats.map((item) => (
          <div
            key={item.label}
            className="rounded-3xl border border-white/15 bg-white/10 px-7 py-9 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-md"
          >
            <div className="mb-3 flex justify-center">
              <HomeIcon name={item.icon} className="h-7 w-7 text-white/75" />
            </div>
            <div className="mb-2 text-4xl font-extrabold tracking-tight text-white">
              <HomeCounter target={item.value} suffix={item.suffix} prefix={item.prefix} />
            </div>
            <div className="mb-1 text-lg font-semibold text-white/90">{item.label}</div>
            <div className="text-sm leading-6 text-white/65">{item.sub}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
