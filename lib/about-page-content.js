export const defaultAboutPageContent = {
  hero: {
    badgeHtml: 'About Apyzventure',
    titleHtml: 'Building Trust Through <span>Ethical Investment</span>',
    descriptionHtml:
      'We are committed to providing a transparent, Shariah-compliant investment platform that connects ethical investors with halal business opportunities.',
  },
  principlesSection: {
    cards: [
      {
        icon: 'diagram-project',
        titleHtml: 'Systemic Vision over Siloed Judgment',
        descriptionHtml:
          "We don't just evaluate companies in isolation. We assess their potential to create ripple effects across our entire ecosystem. A breakthrough in health tech should be amplifiable by ethical finance. A sustainable food innovation should be a candidate for future tech integration. We connect the dots others don't see.",
      },
      {
        icon: 'handshake',
        titleHtml: 'Constructive Capital over Passive Investment',
        descriptionHtml:
          'Our engagement goes beyond the boardroom. We provide more than capital; we provide active, strategic scaffolding, operational expertise, cross-portfolio introductions, and access to a network of partners to help our ventures scale with integrity and purpose.',
      },
      {
        icon: 'lightbulb',
        titleHtml: 'Principled Ingenuity as Our Core Engine',
        descriptionHtml:
          'This is the synthesis of our beliefs. "Principled" represents our non-negotiable commitment to ethical frameworks, with Halal finance as a cornerstone of transparency and fairness. "Ingenuity" is our relentless drive to seek out and build the radical, deep-tech solutions that will redefine what is possible.',
      },
      {
        icon: 'chart-line',
        titleHtml: 'Catalyzing Transformative Impact',
        descriptionHtml:
          'Our ambition is to catalyze change that is both deep and wide. We measure success by the resilience we build into the food chain, the lives we enhance through accessible health, the fairness we inject into financial systems, and the sustainable future we help engineer.',
      },
    ],
  },
  storySection: {
    titleHtml: 'Our <span>Story</span>',
    subtitleHtml: 'How We Started Our Journey',
    introHtml:
      'Who we are<br />As social entrepreneurs and proud alumni of Bangladesh Agricultural University (BAU) and Bangladesh University of Engineering and Technology (BUET), we unite scientific expertise with a passion for public health. Our mission is to empower our community by delivering food products that meet the highest standards of safety and quality.',
    bodyHtml:
      'What we do<br />APYZ Safe Foods Agro Ltd. operates across the poultry and livestock sector, overseeing every stage from production to marketing.',
    imageUrl:
      'https://images.unsplash.com/photo-1557804506-669a67965ba0?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    imageAlt: 'Team meeting',
    yearLabel: '2020',
  },
  valuesSection: {
    titleHtml: 'Our Core <span>Values</span>',
    subtitleHtml: 'The principles that guide everything we do',
    items: [
      {
        icon: 'shield',
        titleHtml: 'Trust &amp; Transparency',
        descriptionHtml:
          'Complete transparency in all operations, providing detailed information about every investment opportunity.',
      },
      {
        icon: 'crescent',
        titleHtml: 'Shariah Compliance',
        descriptionHtml:
          'Every investment is thoroughly vetted by Islamic scholars to ensure strict adherence to Shariah principles.',
      },
      {
        icon: 'users',
        titleHtml: 'Community First',
        descriptionHtml:
          "We prioritize our investor community's interests with exceptional support and a collaborative environment.",
      },
      {
        icon: 'lightbulb',
        titleHtml: 'Innovation',
        descriptionHtml:
          'We use modern technology to create a smooth investment experience while staying true to ethical values.',
      },
      {
        icon: 'seedling',
        titleHtml: 'Sustainable Growth',
        descriptionHtml:
          'We focus on long-term value creation through ethical business practices that benefit everyone.',
      },
      {
        icon: 'medal',
        titleHtml: 'Excellence',
        descriptionHtml:
          'We maintain high standards in project selection, due diligence, and customer service.',
      },
    ],
  },
  leadershipSection: {
    titleHtml: 'Meet Our <span>Leadership</span>',
    subtitleHtml: 'Experienced professionals dedicated to your success',
    members: [
      {
        nameHtml: 'Mohammed Ahmed',
        roleHtml: 'Chief Executive Officer',
        descriptionHtml:
          '15+ years in Islamic finance and investment management. Previously led major Shariah-compliant funds.',
        initials: 'MA',
        imageUrl: '',
      },
      {
        nameHtml: 'Fatima Siddiqui',
        roleHtml: 'Chief Financial Officer',
        descriptionHtml:
          'Expert in financial planning and risk management with extensive experience in ethical investing.',
        initials: 'FS',
        imageUrl: '',
      },
      {
        nameHtml: 'Abdul Karim',
        roleHtml: 'Shariah Advisor',
        descriptionHtml:
          'Renowned Islamic scholar specializing in Islamic finance and commerce with 20+ years of experience.',
        initials: 'AK',
        imageUrl: '',
      },
    ],
  },
  ctaSection: {
    titleHtml: 'Ready to Start Your Halal Investment Journey?',
    descriptionHtml:
      'Join thousands of satisfied investors who trust InvestDash for their ethical investment needs.',
    primaryLabel: 'Start Investing Today',
    primaryHref: '/projects',
    secondaryLabel: 'Contact Us',
    secondaryHref: '/contact',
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

function mergeItems(defaultItems, rawItems, mapItem) {
  const list = Array.isArray(rawItems) && rawItems.length ? rawItems : defaultItems;
  return list.map((item, index) => mapItem(item, defaultItems[index] || defaultItems[0]));
}

export function normalizeAboutPageContent(raw) {
  const parsed = parseContent(raw);

  return {
    hero: {
      ...defaultAboutPageContent.hero,
      ...(parsed.hero || {}),
      badgeHtml: asString(parsed.hero?.badgeHtml, defaultAboutPageContent.hero.badgeHtml),
      titleHtml: asString(parsed.hero?.titleHtml, defaultAboutPageContent.hero.titleHtml),
      descriptionHtml: asString(parsed.hero?.descriptionHtml, defaultAboutPageContent.hero.descriptionHtml),
    },
    principlesSection: {
      cards: mergeItems(defaultAboutPageContent.principlesSection.cards, parsed.principlesSection?.cards, (item, fallback) => ({
        icon: asString(item?.icon, fallback.icon),
        titleHtml: asString(item?.titleHtml, fallback.titleHtml),
        descriptionHtml: asString(item?.descriptionHtml, fallback.descriptionHtml),
      })),
    },
    storySection: {
      ...defaultAboutPageContent.storySection,
      ...(parsed.storySection || {}),
      titleHtml: asString(parsed.storySection?.titleHtml, defaultAboutPageContent.storySection.titleHtml),
      subtitleHtml: asString(parsed.storySection?.subtitleHtml, defaultAboutPageContent.storySection.subtitleHtml),
      introHtml: asString(parsed.storySection?.introHtml, defaultAboutPageContent.storySection.introHtml),
      bodyHtml: asString(parsed.storySection?.bodyHtml, defaultAboutPageContent.storySection.bodyHtml),
      imageUrl: asString(parsed.storySection?.imageUrl, defaultAboutPageContent.storySection.imageUrl),
      imageAlt: asString(parsed.storySection?.imageAlt, defaultAboutPageContent.storySection.imageAlt),
      yearLabel: asString(parsed.storySection?.yearLabel, defaultAboutPageContent.storySection.yearLabel),
    },
    valuesSection: {
      titleHtml: asString(parsed.valuesSection?.titleHtml, defaultAboutPageContent.valuesSection.titleHtml),
      subtitleHtml: asString(parsed.valuesSection?.subtitleHtml, defaultAboutPageContent.valuesSection.subtitleHtml),
      items: mergeItems(defaultAboutPageContent.valuesSection.items, parsed.valuesSection?.items, (item, fallback) => ({
        icon: asString(item?.icon, fallback.icon),
        titleHtml: asString(item?.titleHtml, fallback.titleHtml),
        descriptionHtml: asString(item?.descriptionHtml, fallback.descriptionHtml),
      })),
    },
    leadershipSection: {
      titleHtml: asString(parsed.leadershipSection?.titleHtml, defaultAboutPageContent.leadershipSection.titleHtml),
      subtitleHtml: asString(parsed.leadershipSection?.subtitleHtml, defaultAboutPageContent.leadershipSection.subtitleHtml),
      members: mergeItems(defaultAboutPageContent.leadershipSection.members, parsed.leadershipSection?.members, (item, fallback) => ({
        nameHtml: asString(item?.nameHtml, fallback.nameHtml),
        roleHtml: asString(item?.roleHtml, fallback.roleHtml),
        descriptionHtml: asString(item?.descriptionHtml, fallback.descriptionHtml),
        initials: asString(item?.initials, fallback.initials),
        imageUrl: asString(item?.imageUrl, fallback.imageUrl),
      })),
    },
    ctaSection: {
      ...defaultAboutPageContent.ctaSection,
      ...(parsed.ctaSection || {}),
      titleHtml: asString(parsed.ctaSection?.titleHtml, defaultAboutPageContent.ctaSection.titleHtml),
      descriptionHtml: asString(parsed.ctaSection?.descriptionHtml, defaultAboutPageContent.ctaSection.descriptionHtml),
      primaryLabel: asString(parsed.ctaSection?.primaryLabel, defaultAboutPageContent.ctaSection.primaryLabel),
      primaryHref: asString(parsed.ctaSection?.primaryHref, defaultAboutPageContent.ctaSection.primaryHref),
      secondaryLabel: asString(parsed.ctaSection?.secondaryLabel, defaultAboutPageContent.ctaSection.secondaryLabel),
      secondaryHref: asString(parsed.ctaSection?.secondaryHref, defaultAboutPageContent.ctaSection.secondaryHref),
    },
  };
}
