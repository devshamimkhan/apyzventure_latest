import Image from 'next/image';
import Link from 'next/link';

import SectionHeading from '@/components/home/SectionHeading';
import { shouldBypassImageOptimization } from '@/lib/next-image';

function formatCurrency(value) {
  return `\u09F3${Number(value || 0).toLocaleString()}`;
}

function ProjectCard({ project }) {
  const raised = project.targetAmount > 0 ? Math.min(100, Math.round((project.collectedAmount / project.targetAmount) * 100)) : 0;
  const expectedProfit = project.profitPercent ? `${project.profitPercent}%` : 'Flexible';
  const duration = project.duration ? `${project.duration} months` : 'N/A';
  const detailsHref = project.slug ? `/projects/${project.slug}` : '/projects';

  return (
    <article className="group flex flex-col overflow-hidden rounded-[2rem] border border-blue-100 bg-white shadow-[0_12px_30px_rgba(14,60,120,0.06)] transition-all duration-300 hover:-translate-y-2 hover:border-blue-300 hover:shadow-[0_22px_48px_rgba(37,99,235,0.14)]">
      <Link href={detailsHref} className="relative block h-60 overflow-hidden bg-blue-100">
        {project.thumbnail ? (
          <Image
            src={project.thumbnail}
            alt={project.title}
            fill
            unoptimized={shouldBypassImageOptimization(project.thumbnail)}
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="h-full w-full bg-linear-to-br from-sky-400 to-blue-100 transition-transform duration-500 group-hover:scale-105" />
        )}
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <Link href={detailsHref} className="mb-4 text-xl font-extrabold text-slate-950 transition-colors duration-200 group-hover:text-blue-600">
          {project.title}
        </Link>

        <div className="mb-5 space-y-2.5">
          {[
            ['Investment Goal:', formatCurrency(project.targetAmount)],
            ['Raised:', formatCurrency(project.collectedAmount)],
            ['Min Investment:', formatCurrency(project.minInvestment)],
            ['Duration:', duration],
            ['Expected profit:', expectedProfit],
          ].map(([label, value]) => (
            <div key={label} className="flex items-center justify-between gap-3 text-sm">
              <span className="text-slate-600">{label}</span>
              <span className={`font-bold ${label === 'Raised:' || label === 'Expected profit:' ? 'text-blue-600' : 'text-slate-950'}`}>
                {value}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-auto">
          <div className="mb-4 h-2 overflow-hidden rounded-full bg-indigo-50">
            <div
              className="h-full rounded-full bg-linear-to-r from-[#4f7cf7] to-[#2563eb] transition-[width] duration-300"
              style={{ width: `${raised}%` }}
            />
          </div>
          <Link
            href={detailsHref}
            className="flex w-full items-center justify-center rounded-full bg-linear-to-r from-[#356ae6] to-[#2563eb] px-5 py-3.5 text-sm font-bold text-white transition-all duration-200 group-hover:from-[#295ad0] group-hover:to-[#1d4ed8] group-hover:shadow-[0_14px_28px_rgba(37,99,235,0.2)]"
          >
            Invest Now
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function ProjectsSection({ section, projects }) {
  return (
    <section id="projects" className="bg-white px-6 py-24">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          tag={section.tag}
          title={section.titleHtml}
          sub={section.descriptionHtml}
        />

        <div className="grid gap-6 lg:grid-cols-3">
          {projects.length ? (
            projects.map((project) => <ProjectCard key={project._id} project={project} />)
          ) : (
            <div className="rounded-3xl border border-blue-200 bg-blue-50 p-7 text-slate-700 lg:col-span-3">
              No active projects are available yet. Publish active projects from the admin dashboard to populate this section.
            </div>
          )}
        </div>

        <div className="mt-12 text-center">
          <Link
            href={section.ctaHref || '/investor/investment-projects'}
            className="inline-block rounded-full border-2 border-blue-600 px-8 py-3 text-sm font-bold text-blue-600 transition-colors duration-200 hover:bg-blue-50"
          >
            {section.ctaLabel}
          </Link>
        </div>
      </div>
    </section>
  );
}
