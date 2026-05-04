const defaultStats = [
  { value: '486', suffix: 'M+', prefix: 'BDT ', label: 'Total Investment', sub: 'Capital deployed across vetted opportunities', icon: 'fa-sack-dollar' },
  { value: '4090', suffix: '+', prefix: '', label: 'Active Investors', sub: 'A growing community of ethical investors', icon: 'fa-users' },
  { value: '18', suffix: '%', prefix: '', label: 'Average Return', sub: 'Historical annualized performance snapshot', icon: 'fa-chart-line' },
];

const defaultFeatures = [
  {
    icon: 'fa-shield-halved',
    title: 'Shariah Compliant',
    desc: 'Every listed opportunity is screened for ethical and Shariah alignment before publication.',
    color: '#6366f1',
  },
  {
    icon: 'fa-chart-bar',
    title: 'Transparent Returns',
    desc: 'Performance, fundraising progress, and investment details stay visible from one dashboard.',
    color: '#2563eb',
  },
  {
    icon: 'fa-handshake',
    title: 'Expert Curation',
    desc: 'Projects are reviewed before launch so investors see better qualified opportunities.',
    color: '#059669',
  },
  {
    icon: 'fa-bolt',
    title: 'Fast Onboarding',
    desc: 'Simple onboarding makes it easier to move from sign-up to live opportunities quickly.',
    color: '#f59e0b',
  },
];

export const defaultHomePageContent = {
  hero: {
    badge: 'Ethical and Shariah-Compliant Investment',
    titleHtml: 'Smart <span>Investing</span> for a Better Future',
    descriptionHtml: 'Your trustworthy halal investment platform connecting investors with carefully vetted business opportunities.',
    primaryCtaLabel: 'Start Investing',
    primaryCtaHref: '/investor/investment-projects',
    secondaryCtaLabel: 'Explore Projects',
    secondaryCtaHref: '#projects',
  },
  stats: defaultStats,
  projectsSection: {
    tag: 'Active Projects',
    titleHtml: 'Curated Investment Opportunities',
    descriptionHtml: 'Live projects are loaded dynamically from the project manager and only active listings are shown here.',
    ctaLabel: 'View All Projects',
    ctaHref: '/investor/investment-projects',
  },
  whyUs: {
    tag: 'Why Invest With Us',
    title: 'Investing Made Simple and Ethical',
    sub: 'The Home page highlights the core reasons investors choose the platform.',
    items: defaultFeatures,
  },
  blogSection: {
    tag: 'Latest Articles',
    titleHtml: 'Insights and <span>Investment</span> News',
    descriptionHtml: 'Recent published blog posts are loaded dynamically from the blog manager.',
  },
  newsletter: {
    title: 'Stay in the Loop',
    description: 'Get curated halal investment opportunities and updates delivered to your inbox.',
    placeholder: 'Enter your email address',
    buttonLabel: 'Subscribe',
    successMessage: "You're on the list. Welcome aboard.",
  },
};

function asString(value, fallback = '') {
  return typeof value === 'string' ? value : fallback;
}

function mergeItem(defaultItem, item, index) {
  const row = item && typeof item === 'object' ? item : {};
  return {
    ...defaultItem,
    ...row,
    num: asString(row.num, defaultItem.num || String(index + 1).padStart(2, '0')),
    title: asString(row.title, defaultItem.title || ''),
    desc: asString(row.desc, defaultItem.desc || ''),
    label: asString(row.label, defaultItem.label || ''),
    sub: asString(row.sub, defaultItem.sub || ''),
    icon: asString(row.icon, defaultItem.icon || ''),
    color: asString(row.color, defaultItem.color || ''),
    value: asString(row.value, defaultItem.value || ''),
    suffix: asString(row.suffix, defaultItem.suffix || ''),
    prefix: asString(row.prefix, defaultItem.prefix || ''),
  };
}

function parseContent(raw) {
  if (!raw) return {};
  if (typeof raw === 'object') return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export function normalizeHomePageContent(raw) {
  const parsed = parseContent(raw);
  const hero = parsed.hero || {};
  const legacyTitleHtml = `${asString(hero.titleStart)} <span>${asString(hero.titleHighlight)}</span> ${asString(hero.titleEnd)}`.trim();

  return {
    hero: {
      ...defaultHomePageContent.hero,
      ...hero,
      titleHtml: asString(hero.titleHtml, legacyTitleHtml || defaultHomePageContent.hero.titleHtml),
      descriptionHtml: asString(hero.descriptionHtml, asString(hero.description, defaultHomePageContent.hero.descriptionHtml)),
    },
    stats: defaultHomePageContent.stats.map((item, index) => mergeItem(item, parsed.stats?.[index], index)),
    projectsSection: {
      ...defaultHomePageContent.projectsSection,
      ...(parsed.projectsSection || {}),
      titleHtml: asString(parsed.projectsSection?.titleHtml, asString(parsed.projectsSection?.title, defaultHomePageContent.projectsSection.titleHtml)),
      descriptionHtml: asString(parsed.projectsSection?.descriptionHtml, asString(parsed.projectsSection?.sub, defaultHomePageContent.projectsSection.descriptionHtml)),
    },
    whyUs: {
      ...defaultHomePageContent.whyUs,
      ...(parsed.whyUs || {}),
      items: defaultHomePageContent.whyUs.items.map((item, index) => mergeItem(item, parsed.whyUs?.items?.[index], index)),
    },
    blogSection: {
      ...defaultHomePageContent.blogSection,
      ...(parsed.blogSection || {}),
      titleHtml: asString(parsed.blogSection?.titleHtml, asString(parsed.blogSection?.title, defaultHomePageContent.blogSection.titleHtml)),
      descriptionHtml: asString(parsed.blogSection?.descriptionHtml, asString(parsed.blogSection?.sub, defaultHomePageContent.blogSection.descriptionHtml)),
    },
    newsletter: {
      ...defaultHomePageContent.newsletter,
      ...(parsed.newsletter || {}),
    },
  };
}
