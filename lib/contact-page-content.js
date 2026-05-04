const defaultContactCards = [
  {
    title: 'Phone',
    subtitle: 'Call us anytime',
    value: '+880 1234-567890',
    href: 'tel:+8801234567890',
    icon: 'phone',
  },
  {
    title: 'Email',
    subtitle: 'Send us a message',
    value: 'info@ApyzVenture.com',
    href: 'mailto:info@ApyzVenture.com',
    icon: 'email',
  },
  {
    title: 'Office',
    subtitle: 'Visit us at',
    value: 'Dhaka, Bangladesh',
    href: '',
    icon: 'location',
  },
  {
    title: 'WhatsApp',
    subtitle: 'Chat with us',
    value: '+880 1234-567890',
    href: 'https://wa.me/8801234567890',
    icon: 'whatsapp',
  },
];

const defaultOfficeHours = [
  { label: 'Saturday - Thursday', value: '9:00 AM - 6:00 PM', color: 'blue' },
  { label: 'Friday', value: 'Closed', color: 'red' },
  { label: 'Public Holidays', value: 'Closed', color: 'red' },
];

const defaultSocialLinks = [
  { label: 'Facebook', href: '#', icon: 'facebook' },
  { label: 'X', href: '#', icon: 'x' },
  { label: 'LinkedIn', href: '#', icon: 'linkedin' },
  { label: 'Instagram', href: '#', icon: 'instagram' },
];

export const defaultContactPageContent = {
  hero: {
    badge: 'Get in Touch',
    titleHtml: 'Get in <span>Touch</span>',
    description: "We're here to help and answer any questions you might have",
  },
  contactCards: defaultContactCards,
  form: {
    title: 'Send us a Message',
    description: "Fill out the form below and we'll get back to you within 24 hours",
    successMessage: 'Thank you for your message. We will get back to you within 24 hours.',
    firstNameLabel: 'First Name *',
    firstNamePlaceholder: 'John',
    lastNameLabel: 'Last Name *',
    lastNamePlaceholder: 'Doe',
    emailLabel: 'Email Address *',
    emailPlaceholder: 'john@example.com',
    phoneLabel: 'Phone Number',
    phonePlaceholder: '+880 1234-567890',
    subjectLabel: 'Subject *',
    subjectOptions: [
      'General Inquiry',
      'Investment Questions',
      'Technical Support',
      'Partnership Opportunities',
      'Complaint',
      'Other',
    ],
    messageLabel: 'Message *',
    messagePlaceholder: 'Tell us how we can help you...',
    termsPrefix: 'I agree to the',
    termsLabel: 'Terms & Conditions',
    termsHref: '/terms',
    privacyConnector: 'and',
    privacyLabel: 'Privacy Policy',
    privacyHref: '/privacy',
    buttonLabel: 'Send Message',
  },
  map: {
    embedUrl:
      'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d233667.8223274034!2d90.25446745!3d23.780573149999998!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3755b8b087026b81%3A0x8fa563bbdd5904c2!2sDhaka!5e0!3m2!1sen!2sbd!4v1635000000000!5m2!1sen!2sbd',
    title: 'Dhaka office map',
  },
  officeHours: {
    title: 'Office Hours',
    items: defaultOfficeHours,
  },
  social: {
    title: 'Follow Us',
    description: 'Stay connected with us on social media for updates and news',
    links: defaultSocialLinks,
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

function mergeRow(defaultRow, row) {
  const item = row && typeof row === 'object' ? row : {};
  return {
    ...defaultRow,
    ...item,
    title: asString(item.title, defaultRow.title || ''),
    subtitle: asString(item.subtitle, defaultRow.subtitle || ''),
    value: asString(item.value, defaultRow.value || ''),
    href: asString(item.href, defaultRow.href || ''),
    icon: asString(item.icon, defaultRow.icon || ''),
    label: asString(item.label, defaultRow.label || ''),
    color: asString(item.color, defaultRow.color || ''),
  };
}

export function normalizeContactPageContent(raw) {
  const parsed = parseContent(raw);

  return {
    hero: {
      ...defaultContactPageContent.hero,
      ...(parsed.hero || {}),
      titleHtml: asString(parsed.hero?.titleHtml, defaultContactPageContent.hero.titleHtml),
      description: asString(parsed.hero?.description, defaultContactPageContent.hero.description),
    },
    contactCards: defaultContactPageContent.contactCards.map((item, index) => mergeRow(item, parsed.contactCards?.[index])),
    form: {
      ...defaultContactPageContent.form,
      ...(parsed.form || {}),
      subjectOptions: Array.isArray(parsed.form?.subjectOptions)
        ? parsed.form.subjectOptions.map((item) => String(item || '').trim()).filter(Boolean)
        : defaultContactPageContent.form.subjectOptions,
    },
    map: {
      ...defaultContactPageContent.map,
      ...(parsed.map || {}),
    },
    officeHours: {
      ...defaultContactPageContent.officeHours,
      ...(parsed.officeHours || {}),
      items: defaultContactPageContent.officeHours.items.map((item, index) => mergeRow(item, parsed.officeHours?.items?.[index])),
    },
    social: {
      ...defaultContactPageContent.social,
      ...(parsed.social || {}),
      links: defaultContactPageContent.social.links.map((item, index) => mergeRow(item, parsed.social?.links?.[index])),
    },
  };
}
