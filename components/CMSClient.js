'use client';

import { saveCMSPage } from '@/actions/content';
import Icon from '@/components/Icon';
import AboutEditor from '@/components/cms/AboutEditor';
import BusinessEditor from '@/components/cms/BusinessEditor';
import CareerEditor from '@/components/cms/CareerEditor';
import MediaPickerModal from '@/components/media/MediaPickerModal';
import { normalizeBusinessPageContent } from '@/lib/business-page-content';
import { normalizeCareerPageContent } from '@/lib/career-page-content';
import { defaultContactPageContent, normalizeContactPageContent } from '@/lib/contact-page-content';
import { defaultFooterContent, normalizeFooterContent } from '@/lib/footer-content-shared';
import { defaultHomePageContent, normalizeHomePageContent } from '@/lib/home-page-content';
import { useState, useTransition } from 'react';
import toast from 'react-hot-toast';

const PAGE_KEYS = [
  { key: 'home', label: 'Home Page' },
  { key: 'about', label: 'About Us' },
  { key: 'contact', label: 'Contact' },
  { key: 'business', label: 'Business' },
  { key: 'career', label: 'Career' },
  { key: 'footer', label: 'Footer' },
];

function buildHomeContent(form) {
  return {
    hero: {
      badge: form.get('hero.badge'),
      titleHtml: form.get('hero.titleHtml'),
      descriptionHtml: form.get('hero.descriptionHtml'),
      primaryCtaLabel: form.get('hero.primaryCtaLabel'),
      primaryCtaHref: form.get('hero.primaryCtaHref'),
      secondaryCtaLabel: form.get('hero.secondaryCtaLabel'),
      secondaryCtaHref: form.get('hero.secondaryCtaHref'),
    },
    stats: defaultHomePageContent.stats.map((_, index) => ({
      value: form.get(`stats.${index}.value`),
      suffix: form.get(`stats.${index}.suffix`),
      prefix: form.get(`stats.${index}.prefix`),
      label: form.get(`stats.${index}.label`),
      sub: form.get(`stats.${index}.sub`),
      icon: form.get(`stats.${index}.icon`),
    })),
    projectsSection: {
      tag: form.get('projectsSection.tag'),
      titleHtml: form.get('projectsSection.titleHtml'),
      descriptionHtml: form.get('projectsSection.descriptionHtml'),
      ctaLabel: form.get('projectsSection.ctaLabel'),
      ctaHref: form.get('projectsSection.ctaHref'),
    },
    whyUs: {
      tag: form.get('whyUs.tag'),
      title: form.get('whyUs.title'),
      sub: form.get('whyUs.sub'),
      items: defaultHomePageContent.whyUs.items.map((item, index) => ({
        icon: form.get(`whyUs.items.${index}.icon`) || item.icon,
        color: form.get(`whyUs.items.${index}.color`) || item.color,
        title: form.get(`whyUs.items.${index}.title`),
        desc: form.get(`whyUs.items.${index}.desc`),
      })),
    },
    blogSection: {
      tag: form.get('blogSection.tag'),
      titleHtml: form.get('blogSection.titleHtml'),
      descriptionHtml: form.get('blogSection.descriptionHtml'),
    },
    newsletter: {
      title: form.get('newsletter.title'),
      description: form.get('newsletter.description'),
      placeholder: form.get('newsletter.placeholder'),
      buttonLabel: form.get('newsletter.buttonLabel'),
      successMessage: form.get('newsletter.successMessage'),
    },
  };
}

function linksToTextarea(links = []) {
  return links
    .map((link) => `${link.label}${link.href ? ` | ${link.href}` : ''}`)
    .join('\n');
}

function parseLinks(value, fallback = []) {
  const lines = String(value || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const rows = lines
    .map((line) => {
      const [labelPart, hrefPart] = line.split('|');
      return {
        label: String(labelPart || '').trim(),
        href: String(hrefPart || '').trim(),
      };
    })
    .filter((item) => item.label);

  return rows.length ? rows : fallback;
}

function buildFooterContent(form) {
  return {
    footerLogo: form.get('footer.footerLogo'),
    description: form.get('footer.description'),
    columns: defaultFooterContent.columns.map((column, index) => ({
      head: form.get(`footer.columns.${index}.head`) || column.head,
      links: parseLinks(form.get(`footer.columns.${index}.links`), column.links),
    })),
    socialLinks: defaultFooterContent.socialLinks.map((item, index) => ({
      label: form.get(`footer.socialLinks.${index}.label`) || item.label,
      href: form.get(`footer.socialLinks.${index}.href`) || '',
      icon: form.get(`footer.socialLinks.${index}.icon`) || item.icon,
    })),
    bottomText: form.get('footer.bottomText'),
    badges: String(form.get('footer.badges') || '')
      .split('\n')
      .map((item) => item.trim())
      .filter(Boolean),
  };
}

function buildContactContent(form) {
  return {
    hero: {
      badge: form.get('hero.badge'),
      titleHtml: form.get('hero.titleHtml'),
      description: form.get('hero.description'),
    },
    contactCards: defaultContactPageContent.contactCards.map((item, index) => ({
      title: form.get(`contactCards.${index}.title`) || item.title,
      subtitle: form.get(`contactCards.${index}.subtitle`) || item.subtitle,
      value: form.get(`contactCards.${index}.value`) || item.value,
      href: form.get(`contactCards.${index}.href`) || item.href,
      icon: form.get(`contactCards.${index}.icon`) || item.icon,
    })),
    form: {
      title: form.get('contactForm.title'),
      description: form.get('contactForm.description'),
      successMessage: form.get('contactForm.successMessage'),
      firstNameLabel: form.get('contactForm.firstNameLabel'),
      firstNamePlaceholder: form.get('contactForm.firstNamePlaceholder'),
      lastNameLabel: form.get('contactForm.lastNameLabel'),
      lastNamePlaceholder: form.get('contactForm.lastNamePlaceholder'),
      emailLabel: form.get('contactForm.emailLabel'),
      emailPlaceholder: form.get('contactForm.emailPlaceholder'),
      phoneLabel: form.get('contactForm.phoneLabel'),
      phonePlaceholder: form.get('contactForm.phonePlaceholder'),
      subjectLabel: form.get('contactForm.subjectLabel'),
      subjectOptions: String(form.get('contactForm.subjectOptions') || '')
        .split('\n')
        .map((item) => item.trim())
        .filter(Boolean),
      messageLabel: form.get('contactForm.messageLabel'),
      messagePlaceholder: form.get('contactForm.messagePlaceholder'),
      termsPrefix: form.get('contactForm.termsPrefix'),
      termsLabel: form.get('contactForm.termsLabel'),
      termsHref: form.get('contactForm.termsHref'),
      privacyConnector: form.get('contactForm.privacyConnector'),
      privacyLabel: form.get('contactForm.privacyLabel'),
      privacyHref: form.get('contactForm.privacyHref'),
      buttonLabel: form.get('contactForm.buttonLabel'),
    },
    map: {
      embedUrl: form.get('map.embedUrl'),
      title: form.get('map.title'),
    },
    officeHours: {
      title: form.get('officeHours.title'),
      items: defaultContactPageContent.officeHours.items.map((item, index) => ({
        label: form.get(`officeHours.items.${index}.label`) || item.label,
        value: form.get(`officeHours.items.${index}.value`) || item.value,
        color: form.get(`officeHours.items.${index}.color`) || item.color,
      })),
    },
    social: {
      title: form.get('social.title'),
      description: form.get('social.description'),
      links: defaultContactPageContent.social.links.map((item, index) => ({
        label: form.get(`social.links.${index}.label`) || item.label,
        href: form.get(`social.links.${index}.href`) || item.href,
        icon: form.get(`social.links.${index}.icon`) || item.icon,
      })),
    },
  };
}

function buildAboutContent(form) {
  try {
    return JSON.parse(String(form.get('aboutContentJson') || '{}'));
  } catch {
    return {};
  }
}

function buildCareerContent(form) {
  try {
    return JSON.parse(String(form.get('careerContentJson') || '{}'));
  } catch {
    return {};
  }
}

function buildBusinessContent(form) {
  try {
    return JSON.parse(String(form.get('businessContentJson') || '{}'));
  } catch {
    return {};
  }
}

function Field({ label, name, defaultValue, rows = 0, required = false }) {
  return (
    <div>
      <label className="block text-xs text-blue-500 mb-1">{label}</label>
      {rows ? (
        <textarea name={name} rows={rows} defaultValue={defaultValue || ''} className="form-input" required={required} />
      ) : (
        <input name={name} defaultValue={defaultValue || ''} className="form-input" required={required} />
      )}
    </div>
  );
}

function HomeEditor({ activePage }) {
  const content = normalizeHomePageContent(activePage.content);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 p-5 space-y-4">
        <h3 className="text-lg font-semibold text-[#103456]">Hero Section</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Badge" name="hero.badge" defaultValue={content.hero.badge} />
          <Field label="Primary CTA Label" name="hero.primaryCtaLabel" defaultValue={content.hero.primaryCtaLabel} />
          <Field label="Primary CTA Link" name="hero.primaryCtaHref" defaultValue={content.hero.primaryCtaHref} />
          <Field label="Secondary CTA Label" name="hero.secondaryCtaLabel" defaultValue={content.hero.secondaryCtaLabel} />
          <Field label="Secondary CTA Link" name="hero.secondaryCtaHref" defaultValue={content.hero.secondaryCtaHref} />
        </div>
        <Field label="Hero Title HTML" name="hero.titleHtml" defaultValue={content.hero.titleHtml} rows={4} />
        <Field label="Hero Description HTML" name="hero.descriptionHtml" defaultValue={content.hero.descriptionHtml} rows={4} />
      </div>

      <div className="rounded-2xl border border-slate-200 p-5 space-y-4">
        <h3 className="text-lg font-semibold text-[#103456]">Stats Section</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {content.stats.map((stat, index) => (
            <div key={index} className="rounded-xl border border-slate-200 p-4 space-y-3">
              <Field label="Value" name={`stats.${index}.value`} defaultValue={stat.value} />
              <Field label="Prefix" name={`stats.${index}.prefix`} defaultValue={stat.prefix} />
              <Field label="Suffix" name={`stats.${index}.suffix`} defaultValue={stat.suffix} />
              <Field label="Label" name={`stats.${index}.label`} defaultValue={stat.label} />
              <Field label="Subtext" name={`stats.${index}.sub`} defaultValue={stat.sub} rows={2} />
              <Field label="Font Awesome Icon" name={`stats.${index}.icon`} defaultValue={stat.icon} />
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 p-5 space-y-4">
        <h3 className="text-lg font-semibold text-[#103456]">Projects Section</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Tag" name="projectsSection.tag" defaultValue={content.projectsSection.tag} />
          <Field label="CTA Label" name="projectsSection.ctaLabel" defaultValue={content.projectsSection.ctaLabel} />
          <Field label="CTA Link" name="projectsSection.ctaHref" defaultValue={content.projectsSection.ctaHref} />
        </div>
        <Field label="Title HTML" name="projectsSection.titleHtml" defaultValue={content.projectsSection.titleHtml} rows={4} />
        <Field label="Description HTML" name="projectsSection.descriptionHtml" defaultValue={content.projectsSection.descriptionHtml} rows={4} />
      </div>

      <div className="rounded-2xl border border-slate-200 p-5 space-y-4">
        <h3 className="text-lg font-semibold text-[#103456]">Why Us Section</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Tag" name="whyUs.tag" defaultValue={content.whyUs.tag} />
          <Field label="Title" name="whyUs.title" defaultValue={content.whyUs.title} />
        </div>
        <Field label="Description" name="whyUs.sub" defaultValue={content.whyUs.sub} rows={3} />
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {content.whyUs.items.map((item, index) => (
            <div key={index} className="rounded-xl border border-slate-200 p-4 space-y-3">
              <Field label="Title" name={`whyUs.items.${index}.title`} defaultValue={item.title} />
              <Field label="Description" name={`whyUs.items.${index}.desc`} defaultValue={item.desc} rows={3} />
              <Field label="Font Awesome Icon" name={`whyUs.items.${index}.icon`} defaultValue={item.icon} />
              <Field label="Accent Color" name={`whyUs.items.${index}.color`} defaultValue={item.color} />
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 p-5 space-y-4">
        <h3 className="text-lg font-semibold text-[#103456]">Blog Section</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Tag" name="blogSection.tag" defaultValue={content.blogSection.tag} />
        </div>
        <Field label="Title HTML" name="blogSection.titleHtml" defaultValue={content.blogSection.titleHtml} rows={4} />
        <Field label="Description HTML" name="blogSection.descriptionHtml" defaultValue={content.blogSection.descriptionHtml} rows={4} />
      </div>

      <div className="rounded-2xl border border-slate-200 p-5 space-y-4">
        <h3 className="text-lg font-semibold text-[#103456]">Newsletter Section</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Title" name="newsletter.title" defaultValue={content.newsletter.title} />
          <Field label="Input Placeholder" name="newsletter.placeholder" defaultValue={content.newsletter.placeholder} />
          <Field label="Button Label" name="newsletter.buttonLabel" defaultValue={content.newsletter.buttonLabel} />
          <Field label="Success Message" name="newsletter.successMessage" defaultValue={content.newsletter.successMessage} />
        </div>
        <Field label="Description" name="newsletter.description" defaultValue={content.newsletter.description} rows={3} />
      </div>
    </div>
  );
}

function FooterEditor({ activePage, footerLogoUrl, onFooterLogoSelect, onFooterLogoRemove }) {
  const content = normalizeFooterContent(activePage.content);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 p-5 space-y-4">
        <h3 className="text-lg font-semibold text-[#103456]">Footer Content</h3>
        <input type="hidden" name="footer.footerLogo" value={footerLogoUrl} readOnly />
        <div>
          <label className="block text-xs text-blue-500 mb-1">Footer Logo</label>
          <div className="flex items-center gap-4">
            <div className="h-14 w-28 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center">
              {footerLogoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={footerLogoUrl} alt="Footer logo" className="h-full w-full object-contain" />
              ) : (
                <span className="text-xs text-slate-400">No logo</span>
              )}
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={onFooterLogoSelect} className="btn-outline">
                <Icon className="fas fa-upload" /> Choose Logo
              </button>
              {footerLogoUrl ? (
                <button type="button" onClick={onFooterLogoRemove} className="btn-outline text-red-600 border-red-200 hover:bg-red-50">
                  Remove
                </button>
              ) : null}
            </div>
          </div>
        </div>
        <Field label="Footer Description" name="footer.description" defaultValue={content.description} rows={4} />
        <Field label="Bottom Text" name="footer.bottomText" defaultValue={content.bottomText} />
        <Field label="Footer Badges" name="footer.badges" defaultValue={content.badges.join('\n')} rows={4} />
        <p className="text-xs text-slate-400">Use one badge per line. Use <code>{'{year}'}</code> in Bottom Text to render the current year.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {content.columns.map((column, index) => (
          <div key={index} className="rounded-2xl border border-slate-200 p-5 space-y-4">
            <h3 className="text-lg font-semibold text-[#103456]">Column {index + 1}</h3>
            <Field label="Heading" name={`footer.columns.${index}.head`} defaultValue={column.head} />
            <Field
              label="Links"
              name={`footer.columns.${index}.links`}
              defaultValue={linksToTextarea(column.links)}
              rows={8}
            />
            <p className="text-xs text-slate-400">Use one link per line in this format: `Label | /url`</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {content.socialLinks.map((item, index) => (
          <div key={`${item.icon}-${index}`} className="rounded-2xl border border-slate-200 p-5 space-y-4">
            <h3 className="text-lg font-semibold text-[#103456]">Social Link {index + 1}</h3>
            <Field label="Label" name={`footer.socialLinks.${index}.label`} defaultValue={item.label} />
            <Field label="Icon Key" name={`footer.socialLinks.${index}.icon`} defaultValue={item.icon} />
            <Field label="URL" name={`footer.socialLinks.${index}.href`} defaultValue={item.href} />
          </div>
        ))}
      </div>
    </div>
  );
}

function ContactEditor({ activePage }) {
  const content = normalizeContactPageContent(activePage.content);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 p-5 space-y-4">
        <h3 className="text-lg font-semibold text-[#103456]">Hero Section</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Badge" name="hero.badge" defaultValue={content.hero.badge} />
        </div>
        <Field label="Title HTML" name="hero.titleHtml" defaultValue={content.hero.titleHtml} rows={4} />
        <Field label="Description" name="hero.description" defaultValue={content.hero.description} rows={3} />
      </div>

      <div className="rounded-2xl border border-slate-200 p-5 space-y-4">
        <h3 className="text-lg font-semibold text-[#103456]">Contact Cards</h3>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {content.contactCards.map((card, index) => (
            <div key={index} className="rounded-xl border border-slate-200 p-4 space-y-3">
              <Field label="Title" name={`contactCards.${index}.title`} defaultValue={card.title} />
              <Field label="Subtitle" name={`contactCards.${index}.subtitle`} defaultValue={card.subtitle} />
              <Field label="Value" name={`contactCards.${index}.value`} defaultValue={card.value} />
              <Field label="Link / Action URL" name={`contactCards.${index}.href`} defaultValue={card.href} />
              <Field label="Icon Key" name={`contactCards.${index}.icon`} defaultValue={card.icon} />
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-400">Supported contact card icons: `phone`, `email`, `location`, `whatsapp`.</p>
      </div>

      <div className="rounded-2xl border border-slate-200 p-5 space-y-4">
        <h3 className="text-lg font-semibold text-[#103456]">Contact Form</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Section Title" name="contactForm.title" defaultValue={content.form.title} />
          <Field label="Success Message" name="contactForm.successMessage" defaultValue={content.form.successMessage} />
          <Field label="First Name Label" name="contactForm.firstNameLabel" defaultValue={content.form.firstNameLabel} />
          <Field label="First Name Placeholder" name="contactForm.firstNamePlaceholder" defaultValue={content.form.firstNamePlaceholder} />
          <Field label="Last Name Label" name="contactForm.lastNameLabel" defaultValue={content.form.lastNameLabel} />
          <Field label="Last Name Placeholder" name="contactForm.lastNamePlaceholder" defaultValue={content.form.lastNamePlaceholder} />
          <Field label="Email Label" name="contactForm.emailLabel" defaultValue={content.form.emailLabel} />
          <Field label="Email Placeholder" name="contactForm.emailPlaceholder" defaultValue={content.form.emailPlaceholder} />
          <Field label="Phone Label" name="contactForm.phoneLabel" defaultValue={content.form.phoneLabel} />
          <Field label="Phone Placeholder" name="contactForm.phonePlaceholder" defaultValue={content.form.phonePlaceholder} />
          <Field label="Subject Label" name="contactForm.subjectLabel" defaultValue={content.form.subjectLabel} />
          <Field label="Message Label" name="contactForm.messageLabel" defaultValue={content.form.messageLabel} />
          <Field label="Message Placeholder" name="contactForm.messagePlaceholder" defaultValue={content.form.messagePlaceholder} />
          <Field label="Terms Prefix" name="contactForm.termsPrefix" defaultValue={content.form.termsPrefix} />
          <Field label="Terms Link Label" name="contactForm.termsLabel" defaultValue={content.form.termsLabel} />
          <Field label="Terms Link URL" name="contactForm.termsHref" defaultValue={content.form.termsHref} />
          <Field label="Privacy Connector" name="contactForm.privacyConnector" defaultValue={content.form.privacyConnector} />
          <Field label="Privacy Link Label" name="contactForm.privacyLabel" defaultValue={content.form.privacyLabel} />
          <Field label="Privacy Link URL" name="contactForm.privacyHref" defaultValue={content.form.privacyHref} />
          <Field label="Button Label" name="contactForm.buttonLabel" defaultValue={content.form.buttonLabel} />
        </div>
        <Field label="Form Description" name="contactForm.description" defaultValue={content.form.description} rows={3} />
        <Field label="Subject Options" name="contactForm.subjectOptions" defaultValue={content.form.subjectOptions.join('\n')} rows={6} />
        <p className="text-xs text-slate-400">Use one subject option per line.</p>
      </div>

      <div className="rounded-2xl border border-slate-200 p-5 space-y-4">
        <h3 className="text-lg font-semibold text-[#103456]">Map</h3>
        <Field label="Embed URL" name="map.embedUrl" defaultValue={content.map.embedUrl} rows={4} />
        <Field label="Map Title" name="map.title" defaultValue={content.map.title} />
      </div>

      <div className="rounded-2xl border border-slate-200 p-5 space-y-4">
        <h3 className="text-lg font-semibold text-[#103456]">Office Hours</h3>
        <Field label="Section Title" name="officeHours.title" defaultValue={content.officeHours.title} />
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          {content.officeHours.items.map((item, index) => (
            <div key={index} className="rounded-xl border border-slate-200 p-4 space-y-3">
              <Field label="Label" name={`officeHours.items.${index}.label`} defaultValue={item.label} />
              <Field label="Value" name={`officeHours.items.${index}.value`} defaultValue={item.value} />
              <Field label="Color Key" name={`officeHours.items.${index}.color`} defaultValue={item.color} />
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-400">Supported office hour colors: `blue`, `red`, `green`, `amber`.</p>
      </div>

      <div className="rounded-2xl border border-slate-200 p-5 space-y-4">
        <h3 className="text-lg font-semibold text-[#103456]">Social Section</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Section Title" name="social.title" defaultValue={content.social.title} />
        </div>
        <Field label="Description" name="social.description" defaultValue={content.social.description} rows={3} />
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {content.social.links.map((item, index) => (
            <div key={index} className="rounded-xl border border-slate-200 p-4 space-y-3">
              <Field label="Label" name={`social.links.${index}.label`} defaultValue={item.label} />
              <Field label="Icon Key" name={`social.links.${index}.icon`} defaultValue={item.icon} />
              <Field label="URL" name={`social.links.${index}.href`} defaultValue={item.href} />
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-400">Supported social icons: `facebook`, `x`, `linkedin`, `instagram`.</p>
      </div>
    </div>
  );
}

export default function CMSPage({ pages }) {
  const [isPending, startTransition] = useTransition();
  const [activeKey, setActiveKey] = useState(PAGE_KEYS[0].key);
  const [showFooterLogoLibrary, setShowFooterLogoLibrary] = useState(false);
  const initialFooterContent = normalizeFooterContent((pages.find((page) => page.pageKey === 'footer') || {}).content);
  const [footerLogoUrl, setFooterLogoUrl] = useState(initialFooterContent.footerLogo || '');

  const activePage = pages.find((page) => page.pageKey === activeKey) || {};

  function handlePageChange(pageKey) {
    setActiveKey(pageKey);
    if (pageKey === 'footer') {
      const page = pages.find((item) => item.pageKey === 'footer') || {};
      const content = normalizeFooterContent(page.content);
      setFooterLogoUrl(content.footerLogo || '');
    }
  }

  function handleSave(event) {
    event.preventDefault();
    const form = new FormData(event.target);
    form.set('pageKey', activeKey);

    if (activeKey === 'home') {
      form.set('title', 'Home Page');
      form.set('content', JSON.stringify(buildHomeContent(form)));
    }
    if (activeKey === 'footer') {
      form.set('title', 'Footer');
      form.set('content', JSON.stringify(buildFooterContent(form)));
    }
    if (activeKey === 'contact') {
      form.set('title', 'Contact');
      form.set('content', JSON.stringify(buildContactContent(form)));
    }
    if (activeKey === 'about') {
      form.set('title', 'About Us');
      form.set('content', JSON.stringify(buildAboutContent(form)));
    }
    if (activeKey === 'career') {
      form.set('title', 'Career');
      form.set('content', JSON.stringify(buildCareerContent(form)));
    }
    if (activeKey === 'business') {
      form.set('title', 'Business');
      form.set('content', JSON.stringify(buildBusinessContent(form)));
    }

    startTransition(async () => {
      const result = await saveCMSPage(form);
      if (result.success) toast.success('Page saved successfully');
      else toast.error(result.error || 'Failed to save page');
    });
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-[#103456]">CMS - Page Manager</h1>
      </div>

      <div className="flex flex-col gap-6">
        <div className="meta-box !p-2">
          <p className="meta-title px-2">Pages</p>
          <div className="flex flex-col md:flex-row md:items-center gap-2 px-2">
            {PAGE_KEYS.map((page) => (
              <button
                key={page.key}
                onClick={() => handlePageChange(page.key)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition ${activeKey === page.key ? 'bg-blue-600 text-white font-medium' : 'hover:bg-blue-50 text-[#1e2f4a]'}`}
              >
                {page.label}
              </button>
            ))}
          </div>
        </div>

        <div className="meta-box">
          <h3 className="meta-title">{PAGE_KEYS.find((page) => page.key === activeKey)?.label}</h3>
          <form key={activeKey} onSubmit={handleSave}>
            <div>
              {activeKey === 'home' ? (
                <HomeEditor activePage={activePage} />
              ) : activeKey === 'about' ? (
                <AboutEditor activePage={activePage} />
              ) : activeKey === 'career' ? (
                <CareerEditor activePage={{ ...activePage, content: normalizeCareerPageContent(activePage.content) }} />
              ) : activeKey === 'business' ? (
                <BusinessEditor activePage={{ ...activePage, content: normalizeBusinessPageContent(activePage.content) }} />
              ) : activeKey === 'contact' ? (
                <ContactEditor activePage={activePage} />
              ) : activeKey === 'footer' ? (
                <FooterEditor
                  activePage={activePage}
                  footerLogoUrl={footerLogoUrl}
                  onFooterLogoSelect={() => setShowFooterLogoLibrary(true)}
                  onFooterLogoRemove={() => setFooterLogoUrl('')}
                />
              ) : (
                <>
                  <Field label="Page Title" name="title" defaultValue={activePage.title || ''} required />
                  <Field label="Content" name="content" defaultValue={activePage.content || ''} rows={14} />
                </>
              )}
            </div>

            <div className="max-w-80 fixed bottom-4 right-4 space-y-3 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-sm">
              <div>
                <label className="block text-xs text-blue-500 mb-1">Status</label>
                <select name="status" defaultValue={activePage.status || 'Published'} key={`${activeKey}_status`} className="form-input max-w-40">
                  <option>Published</option>
                  <option>Draft</option>
                </select>
              </div>
              <button type="submit" disabled={isPending} className="btn-primary w-full justify-center">
                <Icon className="fas fa-save" /> {isPending ? 'Saving...' : 'Save Page'}
              </button>
            </div>
          </form>
        </div>

      </div>

      <MediaPickerModal
        open={showFooterLogoLibrary}
        mediaType="image"
        currentUrl={footerLogoUrl}
        onClose={() => setShowFooterLogoLibrary(false)}
        onSelect={(item) => {
          setFooterLogoUrl(item.url);
          setShowFooterLogoLibrary(false);
          toast.success('Footer logo selected. Click "Save Page" to persist.');
        }}
      />
    </div>
  );
}
