export const defaultFooterContent = {
  footerLogo: '',
  description: 'Public-facing pages can now share one consistent frontend layout with a common header, footer, and navigation model.',
  columns: [
    {
      head: 'Pages',
      links: [
        { label: 'About Us', href: '/about-us' },
        { label: 'Business', href: '/business' },
        { label: 'Projects', href: '/projects' },
        { label: 'Career', href: '/career' },
      ],
    },
    {
      head: 'Resources',
      links: [
        { label: 'Blogs', href: '/blogs' },
        { label: 'How to Invest', href: '/how-to-invest' },
        { label: 'FAQs', href: '/faqs' },
        { label: 'Contact Us', href: '/contact-us' },
      ],
    },
    {
      head: 'Legal',
      links: [
        { label: 'Terms and Conditions', href: '/terms' },
        { label: 'Privacy Policy', href: '/privacy' },
        { label: 'Returns and Refunds', href: '/returns-and-refunds' },
        { label: 'Support', href: '/contact-us' },
      ],
    },
  ],
  socialLinks: [
    { label: 'X', href: '', icon: 'x' },
    { label: 'LinkedIn', href: '', icon: 'linkedin' },
    { label: 'Facebook', href: '', icon: 'facebook' },
    { label: 'YouTube', href: '', icon: 'youtube' },
  ],
  bottomText: 'Copyright {year} ApyzVenture. All rights reserved.',
  badges: ['Shariah Compliant', 'Transparent', 'Curated'],
};

function asString(value, fallback = '') {
  return typeof value === 'string' ? value : fallback;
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

function normalizeLinks(defaultLinks, links) {
  if (!Array.isArray(links) || !links.length) return defaultLinks;
  const rows = links
    .map((item) => ({
      label: asString(item?.label).trim(),
      href: asString(item?.href).trim(),
    }))
    .filter((item) => item.label);

  return rows.length ? rows : defaultLinks;
}

export function normalizeFooterContent(raw) {
  const parsed = parseContent(raw);
  const columns = Array.isArray(parsed.columns) ? parsed.columns : [];
  const socialLinks = Array.isArray(parsed.socialLinks) ? parsed.socialLinks : [];

  return {
    footerLogo: asString(parsed.footerLogo, defaultFooterContent.footerLogo),
    description: asString(parsed.description, defaultFooterContent.description),
    columns: defaultFooterContent.columns.map((column, index) => ({
      head: asString(columns[index]?.head, column.head),
      links: normalizeLinks(column.links, columns[index]?.links),
    })),
    socialLinks: defaultFooterContent.socialLinks.map((link, index) => ({
      label: asString(socialLinks[index]?.label, link.label),
      href: asString(socialLinks[index]?.href, link.href),
      icon: asString(socialLinks[index]?.icon, link.icon),
    })),
    bottomText: asString(parsed.bottomText, defaultFooterContent.bottomText),
    badges: Array.isArray(parsed.badges) && parsed.badges.length
      ? parsed.badges.map((item) => asString(item).trim()).filter(Boolean)
      : defaultFooterContent.badges,
  };
}
