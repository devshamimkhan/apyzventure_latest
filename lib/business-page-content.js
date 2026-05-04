export const defaultBusinessPageContent = {
  hero: {
    badgeHtml: 'Grow Your Business with Ethical Funding',
    titleHtml: 'Raise Capital the <span>Halal Way</span>',
    subtitleHtml: 'Connect with Ethical Investors Who Share Your Values',
    descriptionHtml: 'Access Shariah-compliant funding for your business growth while maintaining Islamic principles',
  },
  statsSection: {
    items: [
      { value: '৳486M+', label: 'Capital Raised' },
      { value: '150+', label: 'Businesses Funded' },
      { value: '98%', label: 'Success Rate' },
      { value: '4,090+', label: 'Active Investors' },
    ],
  },
  featuresSection: {
    titleHtml: 'Why Businesses <span>Choose Us</span>',
    subtitleHtml: 'We provide more than just funding - we offer a complete ecosystem for ethical business growth',
    items: [
      {
        icon: 'check',
        titleHtml: '100% Shariah Compliant',
        descriptionHtml: 'All our funding structures are verified by certified Islamic scholars to ensure complete Shariah compliance.',
      },
      {
        icon: 'bolt',
        titleHtml: 'Fast Approval Process',
        descriptionHtml: 'Get your funding approved within 7-14 days with our streamlined application and review process.',
      },
      {
        icon: 'users',
        titleHtml: 'Large Investor Network',
        descriptionHtml: 'Access to over 4,000+ ethical investors ready to support promising halal businesses.',
      },
      {
        icon: 'chart-line',
        titleHtml: 'Business Advisory',
        descriptionHtml: 'Receive expert guidance on business strategy, financial planning, and growth optimization.',
      },
      {
        icon: 'shield',
        titleHtml: 'Secure &amp; Transparent',
        descriptionHtml: 'Full transparency in all transactions with secure payment gateways and legal documentation.',
      },
      {
        icon: 'money-trend',
        titleHtml: 'Flexible Funding Options',
        descriptionHtml: 'Choose from various halal funding models including Mudarabah, Musharakah, and more.',
      },
    ],
  },
  stepsSection: {
    titleHtml: 'How It <span>Works</span>',
    subtitleHtml: 'Simple steps to get your business funded',
    items: [
      {
        titleHtml: 'Submit Application',
        descriptionHtml: 'Fill out our simple online application form with your business details and funding requirements.',
      },
      {
        titleHtml: 'Shariah Review',
        descriptionHtml: 'Our scholars review your business model to ensure it meets Islamic financial principles.',
      },
      {
        titleHtml: 'Launch Campaign',
        descriptionHtml: 'Once approved, we create and launch your funding campaign to our investor network.',
      },
      {
        titleHtml: 'Receive Funding',
        descriptionHtml: 'Get your funds disbursed directly to your account after successful campaign completion.',
      },
    ],
  },
  sectorsSection: {
    titleHtml: 'Eligible <span>Business Types</span>',
    subtitleHtml: 'We fund various halal business sectors',
    items: [
      { icon: 'leaf', titleHtml: 'Agriculture &amp; Farming', descriptionHtml: 'Organic farming, livestock, fisheries' },
      { icon: 'industry', titleHtml: 'Manufacturing', descriptionHtml: 'Halal food production, textiles' },
      { icon: 'building', titleHtml: 'Real Estate', descriptionHtml: 'Property development, housing' },
      { icon: 'laptop-code', titleHtml: 'Technology', descriptionHtml: 'Software, apps, e-commerce' },
      { icon: 'stethoscope', titleHtml: 'Healthcare', descriptionHtml: 'Clinics, diagnostic centers' },
      { icon: 'graduation-cap', titleHtml: 'Education', descriptionHtml: 'Training institutes, online courses' },
    ],
  },
  storiesSection: {
    titleHtml: 'Business Success <span>Stories</span>',
    subtitleHtml: 'Real businesses, real growth, real impact',
    items: [
      {
        initials: 'GV',
        titleHtml: 'Green View Agro',
        metaHtml: 'Organic Farming • Dhaka',
        quoteHtml:
          'InvestDash helped us raise ৳2.2M in just 45 days. The process was smooth, and their investor network is genuinely interested in ethical businesses. We expanded our organic farm by 15 acres.',
        statOneValue: '৳2.2M',
        statOneLabel: 'Raised',
        statTwoValue: '18%',
        statTwoLabel: 'ROI',
        statThreeValue: '45d',
        statThreeLabel: 'Campaign',
      },
      {
        initials: 'RR',
        titleHtml: 'RumiRub Alotta Khamar',
        metaHtml: 'Traditional Products • Chittagong',
        quoteHtml:
          'We needed capital to scale our traditional product line. InvestDash not only provided funding but also connected us with mentors who helped us streamline operations.',
        statOneValue: '৳584K',
        statOneLabel: 'Raised',
        statTwoValue: '18.5%',
        statTwoLabel: 'ROI',
        statThreeValue: '30d',
        statThreeLabel: 'Campaign',
      },
    ],
  },
  faqSection: {
    titleHtml: 'Frequently Asked <span>Questions</span>',
    items: [
      {
        questionHtml: 'What types of businesses are eligible for funding?',
        answerHtml:
          'We fund halal businesses that comply with Shariah principles, including agriculture, manufacturing, technology, healthcare, education, and more.',
      },
      {
        questionHtml: 'How long does the approval process take?',
        answerHtml:
          'The typical approval process takes 7-14 business days. This includes business verification, Shariah compliance review, and campaign setup.',
      },
      {
        questionHtml: 'What are the fees for using the platform?',
        answerHtml:
          'We charge a platform fee of 3-5% of the total funds raised, which is only collected upon successful campaign completion. There are no upfront fees.',
      },
      {
        questionHtml: 'What funding models do you offer?',
        answerHtml:
          'We offer Shariah-compliant structures including Mudarabah, Musharakah, and Murabaha, depending on the business need and funding model.',
      },
    ],
  },
  ctaSection: {
    titleHtml: 'Ready to Grow Your Business?',
    descriptionHtml: 'Join 150+ businesses that have successfully raised capital through our platform',
    primaryLabel: 'Apply Now',
    primaryHref: '/contact',
    secondaryLabel: 'Schedule Consultation',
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

function mergeItems(defaultItems, rawItems, mapper) {
  const list = Array.isArray(rawItems) && rawItems.length ? rawItems : defaultItems;
  return list.map((item, index) => mapper(item, defaultItems[index] || defaultItems[0]));
}

export function normalizeBusinessPageContent(raw) {
  const parsed = parseContent(raw);

  return {
    hero: {
      ...defaultBusinessPageContent.hero,
      ...(parsed.hero || {}),
      badgeHtml: asString(parsed.hero?.badgeHtml, defaultBusinessPageContent.hero.badgeHtml),
      titleHtml: asString(parsed.hero?.titleHtml, defaultBusinessPageContent.hero.titleHtml),
      subtitleHtml: asString(parsed.hero?.subtitleHtml, defaultBusinessPageContent.hero.subtitleHtml),
      descriptionHtml: asString(parsed.hero?.descriptionHtml, defaultBusinessPageContent.hero.descriptionHtml),
    },
    statsSection: {
      items: mergeItems(defaultBusinessPageContent.statsSection.items, parsed.statsSection?.items, (item, fallback) => ({
        value: asString(item?.value, fallback.value),
        label: asString(item?.label, fallback.label),
      })),
    },
    featuresSection: {
      titleHtml: asString(parsed.featuresSection?.titleHtml, defaultBusinessPageContent.featuresSection.titleHtml),
      subtitleHtml: asString(parsed.featuresSection?.subtitleHtml, defaultBusinessPageContent.featuresSection.subtitleHtml),
      items: mergeItems(defaultBusinessPageContent.featuresSection.items, parsed.featuresSection?.items, (item, fallback) => ({
        icon: asString(item?.icon, fallback.icon),
        titleHtml: asString(item?.titleHtml, fallback.titleHtml),
        descriptionHtml: asString(item?.descriptionHtml, fallback.descriptionHtml),
      })),
    },
    stepsSection: {
      titleHtml: asString(parsed.stepsSection?.titleHtml, defaultBusinessPageContent.stepsSection.titleHtml),
      subtitleHtml: asString(parsed.stepsSection?.subtitleHtml, defaultBusinessPageContent.stepsSection.subtitleHtml),
      items: mergeItems(defaultBusinessPageContent.stepsSection.items, parsed.stepsSection?.items, (item, fallback) => ({
        titleHtml: asString(item?.titleHtml, fallback.titleHtml),
        descriptionHtml: asString(item?.descriptionHtml, fallback.descriptionHtml),
      })),
    },
    sectorsSection: {
      titleHtml: asString(parsed.sectorsSection?.titleHtml, defaultBusinessPageContent.sectorsSection.titleHtml),
      subtitleHtml: asString(parsed.sectorsSection?.subtitleHtml, defaultBusinessPageContent.sectorsSection.subtitleHtml),
      items: mergeItems(defaultBusinessPageContent.sectorsSection.items, parsed.sectorsSection?.items, (item, fallback) => ({
        icon: asString(item?.icon, fallback.icon),
        titleHtml: asString(item?.titleHtml, fallback.titleHtml),
        descriptionHtml: asString(item?.descriptionHtml, fallback.descriptionHtml),
      })),
    },
    storiesSection: {
      titleHtml: asString(parsed.storiesSection?.titleHtml, defaultBusinessPageContent.storiesSection.titleHtml),
      subtitleHtml: asString(parsed.storiesSection?.subtitleHtml, defaultBusinessPageContent.storiesSection.subtitleHtml),
      items: mergeItems(defaultBusinessPageContent.storiesSection.items, parsed.storiesSection?.items, (item, fallback) => ({
        initials: asString(item?.initials, fallback.initials),
        titleHtml: asString(item?.titleHtml, fallback.titleHtml),
        metaHtml: asString(item?.metaHtml, fallback.metaHtml),
        quoteHtml: asString(item?.quoteHtml, fallback.quoteHtml),
        statOneValue: asString(item?.statOneValue, fallback.statOneValue),
        statOneLabel: asString(item?.statOneLabel, fallback.statOneLabel),
        statTwoValue: asString(item?.statTwoValue, fallback.statTwoValue),
        statTwoLabel: asString(item?.statTwoLabel, fallback.statTwoLabel),
        statThreeValue: asString(item?.statThreeValue, fallback.statThreeValue),
        statThreeLabel: asString(item?.statThreeLabel, fallback.statThreeLabel),
      })),
    },
    faqSection: {
      titleHtml: asString(parsed.faqSection?.titleHtml, defaultBusinessPageContent.faqSection.titleHtml),
      items: mergeItems(defaultBusinessPageContent.faqSection.items, parsed.faqSection?.items, (item, fallback) => ({
        questionHtml: asString(item?.questionHtml, fallback.questionHtml),
        answerHtml: asString(item?.answerHtml, fallback.answerHtml),
      })),
    },
    ctaSection: {
      ...defaultBusinessPageContent.ctaSection,
      ...(parsed.ctaSection || {}),
      titleHtml: asString(parsed.ctaSection?.titleHtml, defaultBusinessPageContent.ctaSection.titleHtml),
      descriptionHtml: asString(parsed.ctaSection?.descriptionHtml, defaultBusinessPageContent.ctaSection.descriptionHtml),
      primaryLabel: asString(parsed.ctaSection?.primaryLabel, defaultBusinessPageContent.ctaSection.primaryLabel),
      primaryHref: asString(parsed.ctaSection?.primaryHref, defaultBusinessPageContent.ctaSection.primaryHref),
      secondaryLabel: asString(parsed.ctaSection?.secondaryLabel, defaultBusinessPageContent.ctaSection.secondaryLabel),
      secondaryHref: asString(parsed.ctaSection?.secondaryHref, defaultBusinessPageContent.ctaSection.secondaryHref),
    },
  };
}
