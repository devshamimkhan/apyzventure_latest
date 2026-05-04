export const defaultCareerPageContent = {
  hero: {
    badgeHtml: 'Join Our Team',
    titleHtml: 'Build Your Career in <span>Ethical Finance</span>',
    descriptionHtml:
      'Join a dynamic team that is revolutionizing halal investment. We are looking for passionate individuals who want to make a difference while building their careers.',
    primaryLabel: 'View Open Positions',
    primaryHref: '#open-positions',
  },
  benefitsSection: {
    titleHtml: 'Why Work at <span>Apyz Venture?</span>',
    subtitleHtml: 'Benefits that matter to you and your family',
    items: [
      {
        icon: 'dollar-sign',
        titleHtml: 'Competitive Salary',
        descriptionHtml: 'Industry-leading compensation packages with performance bonuses and annual increments.',
      },
      {
        icon: 'heart',
        titleHtml: 'Health Insurance',
        descriptionHtml: 'Comprehensive medical coverage for you and your family including dental and vision care.',
      },
      {
        icon: 'graduation-cap',
        titleHtml: 'Learning &amp; Development',
        descriptionHtml: 'Professional training programs, certifications, and continuous skill development opportunities.',
      },
      {
        icon: 'clock',
        titleHtml: 'Flexible Hours',
        descriptionHtml: 'Work-life balance with flexible working hours and remote work options available.',
      },
      {
        icon: 'users',
        titleHtml: 'Team Culture',
        descriptionHtml: 'Collaborative work environment with team-building activities and inclusive culture.',
      },
      {
        icon: 'chart-line',
        titleHtml: 'Career Growth',
        descriptionHtml: 'Clear career progression paths with opportunities to grow into leadership roles.',
      },
    ],
  },
  jobsSection: {
    titleHtml: 'Open <span>Positions</span>',
    subtitleHtml: 'Find your perfect role and apply today',
    badgeLabel: 'Open Position',
    publishPrefix: 'Published',
    applyLabel: 'Apply Now',
    loadMoreLabel: 'Load More',
    emptyMessage: 'No open positions are published right now. Please check back soon.',
    fallbackApplicationHref: '/contact',
  },
  lifeSection: {
    titleHtml: 'Life at <span>Apyz Venture</span>',
    subtitleHtml: 'More than just a workplace',
    items: [
      {
        titleHtml: 'Purpose-Driven Work',
        descriptionHtml:
          'Contribute to meaningful projects that align with Islamic values and make a positive impact on society.',
        imageUrl: '',
        imageAlt: 'Purpose-driven team culture',
        emoji: '🎯',
      },
      {
        titleHtml: 'Collaborative Environment',
        descriptionHtml:
          'Work with talented professionals in a supportive team culture that values diverse perspectives.',
        imageUrl: '',
        imageAlt: 'Collaborative team environment',
        emoji: '🤝',
      },
      {
        titleHtml: 'Innovation Culture',
        descriptionHtml: 'Be part of a forward-thinking team that embraces new ideas and cutting-edge solutions.',
        imageUrl: '',
        imageAlt: 'Innovation culture',
        emoji: '🚀',
      },
    ],
  },
  processSection: {
    titleHtml: 'Our Hiring <span>Process</span>',
    subtitleHtml: 'Simple, transparent, and candidate-focused',
    steps: [
      {
        titleHtml: 'Apply Online',
        descriptionHtml: 'Submit your application through our careers portal with your resume and cover letter.',
      },
      {
        titleHtml: 'Initial Screening',
        descriptionHtml: 'Our HR team reviews applications and conducts phone screenings with selected candidates.',
      },
      {
        titleHtml: 'Interviews',
        descriptionHtml: 'Meet with the hiring manager and team members to discuss your experience and fit.',
      },
      {
        titleHtml: 'Offer &amp; Onboarding',
        descriptionHtml: 'Receive your offer and join our comprehensive onboarding program to set you up for success.',
      },
    ],
  },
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

function mergeItems(defaultItems, rawItems, mapper) {
  const list = Array.isArray(rawItems) && rawItems.length ? rawItems : defaultItems;
  return list.map((item, index) => mapper(item, defaultItems[index] || defaultItems[0]));
}

export function normalizeCareerPageContent(raw) {
  const parsed = parseContent(raw);

  return {
    hero: {
      ...defaultCareerPageContent.hero,
      ...(parsed.hero || {}),
      badgeHtml: asString(parsed.hero?.badgeHtml, defaultCareerPageContent.hero.badgeHtml),
      titleHtml: asString(parsed.hero?.titleHtml, defaultCareerPageContent.hero.titleHtml),
      descriptionHtml: asString(parsed.hero?.descriptionHtml, defaultCareerPageContent.hero.descriptionHtml),
      primaryLabel: asString(parsed.hero?.primaryLabel, defaultCareerPageContent.hero.primaryLabel),
      primaryHref: asString(parsed.hero?.primaryHref, defaultCareerPageContent.hero.primaryHref),
    },
    benefitsSection: {
      titleHtml: asString(parsed.benefitsSection?.titleHtml, defaultCareerPageContent.benefitsSection.titleHtml),
      subtitleHtml: asString(parsed.benefitsSection?.subtitleHtml, defaultCareerPageContent.benefitsSection.subtitleHtml),
      items: mergeItems(defaultCareerPageContent.benefitsSection.items, parsed.benefitsSection?.items, (item, fallback) => ({
        icon: asString(item?.icon, fallback.icon),
        titleHtml: asString(item?.titleHtml, fallback.titleHtml),
        descriptionHtml: asString(item?.descriptionHtml, fallback.descriptionHtml),
      })),
    },
    jobsSection: {
      ...defaultCareerPageContent.jobsSection,
      ...(parsed.jobsSection || {}),
      titleHtml: asString(parsed.jobsSection?.titleHtml, defaultCareerPageContent.jobsSection.titleHtml),
      subtitleHtml: asString(parsed.jobsSection?.subtitleHtml, defaultCareerPageContent.jobsSection.subtitleHtml),
      badgeLabel: asString(parsed.jobsSection?.badgeLabel, defaultCareerPageContent.jobsSection.badgeLabel),
      publishPrefix: asString(parsed.jobsSection?.publishPrefix, defaultCareerPageContent.jobsSection.publishPrefix),
      applyLabel: asString(parsed.jobsSection?.applyLabel, defaultCareerPageContent.jobsSection.applyLabel),
      loadMoreLabel: asString(parsed.jobsSection?.loadMoreLabel, defaultCareerPageContent.jobsSection.loadMoreLabel),
      emptyMessage: asString(parsed.jobsSection?.emptyMessage, defaultCareerPageContent.jobsSection.emptyMessage),
      fallbackApplicationHref: asString(
        parsed.jobsSection?.fallbackApplicationHref,
        defaultCareerPageContent.jobsSection.fallbackApplicationHref
      ),
    },
    lifeSection: {
      titleHtml: asString(parsed.lifeSection?.titleHtml, defaultCareerPageContent.lifeSection.titleHtml),
      subtitleHtml: asString(parsed.lifeSection?.subtitleHtml, defaultCareerPageContent.lifeSection.subtitleHtml),
      items: mergeItems(defaultCareerPageContent.lifeSection.items, parsed.lifeSection?.items, (item, fallback) => ({
        titleHtml: asString(item?.titleHtml, fallback.titleHtml),
        descriptionHtml: asString(item?.descriptionHtml, fallback.descriptionHtml),
        imageUrl: asString(item?.imageUrl, fallback.imageUrl),
        imageAlt: asString(item?.imageAlt, fallback.imageAlt),
        emoji: asString(item?.emoji, fallback.emoji),
      })),
    },
    processSection: {
      titleHtml: asString(parsed.processSection?.titleHtml, defaultCareerPageContent.processSection.titleHtml),
      subtitleHtml: asString(parsed.processSection?.subtitleHtml, defaultCareerPageContent.processSection.subtitleHtml),
      steps: mergeItems(defaultCareerPageContent.processSection.steps, parsed.processSection?.steps, (item, fallback) => ({
        titleHtml: asString(item?.titleHtml, fallback.titleHtml),
        descriptionHtml: asString(item?.descriptionHtml, fallback.descriptionHtml),
      })),
    },
  };
}
