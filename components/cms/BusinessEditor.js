'use client';

import { useState } from 'react';

import { normalizeBusinessPageContent } from '@/lib/business-page-content';

function TextField({ label, value, onChange, rows = 0, placeholder = '' }) {
  return (
    <div>
      <label className="mb-1 block text-xs text-blue-500">{label}</label>
      {rows ? (
        <textarea
          rows={rows}
          value={value || ''}
          onChange={(event) => onChange(event.target.value)}
          className="form-input"
          placeholder={placeholder}
        />
      ) : (
        <input
          value={value || ''}
          onChange={(event) => onChange(event.target.value)}
          className="form-input"
          placeholder={placeholder}
        />
      )}
    </div>
  );
}

export default function BusinessEditor({ activePage }) {
  const [content, setContent] = useState(() => normalizeBusinessPageContent(activePage.content));

  function setSection(sectionKey, updater) {
    setContent((current) => ({
      ...current,
      [sectionKey]: typeof updater === 'function' ? updater(current[sectionKey]) : updater,
    }));
  }

  function updateArrayItem(sectionKey, itemKey, index, patch) {
    setSection(sectionKey, (section) => ({
      ...section,
      [itemKey]: section[itemKey].map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)),
    }));
  }

  return (
    <div className="space-y-6">
      <input type="hidden" name="businessContentJson" value={JSON.stringify(content)} readOnly />

      <div className="rounded-2xl border border-slate-200 p-5 space-y-4">
        <h3 className="text-lg font-semibold text-[#103456]">Hero Section</h3>
        <TextField label="Badge HTML" value={content.hero.badgeHtml} onChange={(value) => setSection('hero', { ...content.hero, badgeHtml: value })} rows={2} />
        <TextField label="Title HTML" value={content.hero.titleHtml} onChange={(value) => setSection('hero', { ...content.hero, titleHtml: value })} rows={4} />
        <TextField label="Subtitle HTML" value={content.hero.subtitleHtml} onChange={(value) => setSection('hero', { ...content.hero, subtitleHtml: value })} rows={3} />
        <TextField label="Description HTML" value={content.hero.descriptionHtml} onChange={(value) => setSection('hero', { ...content.hero, descriptionHtml: value })} rows={4} />
      </div>

      <div className="rounded-2xl border border-slate-200 p-5 space-y-4">
        <h3 className="text-lg font-semibold text-[#103456]">Stats Section</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {content.statsSection.items.map((item, index) => (
            <div key={index} className="rounded-xl border border-slate-200 p-4 space-y-3">
              <TextField label="Value" value={item.value} onChange={(value) => updateArrayItem('statsSection', 'items', index, { value })} />
              <TextField label="Label" value={item.label} onChange={(value) => updateArrayItem('statsSection', 'items', index, { label: value })} />
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 p-5 space-y-4">
        <h3 className="text-lg font-semibold text-[#103456]">Features Section</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextField label="Title HTML" value={content.featuresSection.titleHtml} onChange={(value) => setSection('featuresSection', { ...content.featuresSection, titleHtml: value })} rows={3} />
          <TextField label="Subtitle HTML" value={content.featuresSection.subtitleHtml} onChange={(value) => setSection('featuresSection', { ...content.featuresSection, subtitleHtml: value })} rows={3} />
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {content.featuresSection.items.map((item, index) => (
            <div key={index} className="rounded-xl border border-slate-200 p-4 space-y-3">
              <TextField label="Icon Key" value={item.icon} onChange={(value) => updateArrayItem('featuresSection', 'items', index, { icon: value })} />
              <TextField label="Title HTML" value={item.titleHtml} onChange={(value) => updateArrayItem('featuresSection', 'items', index, { titleHtml: value })} rows={3} />
              <TextField label="Description HTML" value={item.descriptionHtml} onChange={(value) => updateArrayItem('featuresSection', 'items', index, { descriptionHtml: value })} rows={4} />
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 p-5 space-y-4">
        <h3 className="text-lg font-semibold text-[#103456]">How It Works Section</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextField label="Title HTML" value={content.stepsSection.titleHtml} onChange={(value) => setSection('stepsSection', { ...content.stepsSection, titleHtml: value })} rows={3} />
          <TextField label="Subtitle HTML" value={content.stepsSection.subtitleHtml} onChange={(value) => setSection('stepsSection', { ...content.stepsSection, subtitleHtml: value })} rows={3} />
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {content.stepsSection.items.map((item, index) => (
            <div key={index} className="rounded-xl border border-slate-200 p-4 space-y-3">
              <TextField label={`Step ${index + 1} Title HTML`} value={item.titleHtml} onChange={(value) => updateArrayItem('stepsSection', 'items', index, { titleHtml: value })} rows={2} />
              <TextField label={`Step ${index + 1} Description HTML`} value={item.descriptionHtml} onChange={(value) => updateArrayItem('stepsSection', 'items', index, { descriptionHtml: value })} rows={4} />
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 p-5 space-y-4">
        <h3 className="text-lg font-semibold text-[#103456]">Business Types Section</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextField label="Title HTML" value={content.sectorsSection.titleHtml} onChange={(value) => setSection('sectorsSection', { ...content.sectorsSection, titleHtml: value })} rows={3} />
          <TextField label="Subtitle HTML" value={content.sectorsSection.subtitleHtml} onChange={(value) => setSection('sectorsSection', { ...content.sectorsSection, subtitleHtml: value })} rows={3} />
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {content.sectorsSection.items.map((item, index) => (
            <div key={index} className="rounded-xl border border-slate-200 p-4 space-y-3">
              <TextField label="Icon Key" value={item.icon} onChange={(value) => updateArrayItem('sectorsSection', 'items', index, { icon: value })} />
              <TextField label="Title HTML" value={item.titleHtml} onChange={(value) => updateArrayItem('sectorsSection', 'items', index, { titleHtml: value })} rows={2} />
              <TextField label="Description HTML" value={item.descriptionHtml} onChange={(value) => updateArrayItem('sectorsSection', 'items', index, { descriptionHtml: value })} rows={3} />
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 p-5 space-y-4">
        <h3 className="text-lg font-semibold text-[#103456]">Success Stories Section</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextField label="Title HTML" value={content.storiesSection.titleHtml} onChange={(value) => setSection('storiesSection', { ...content.storiesSection, titleHtml: value })} rows={3} />
          <TextField label="Subtitle HTML" value={content.storiesSection.subtitleHtml} onChange={(value) => setSection('storiesSection', { ...content.storiesSection, subtitleHtml: value })} rows={3} />
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {content.storiesSection.items.map((item, index) => (
            <div key={index} className="rounded-xl border border-slate-200 p-4 space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <TextField label="Initials" value={item.initials} onChange={(value) => updateArrayItem('storiesSection', 'items', index, { initials: value })} />
                <TextField label="Meta HTML" value={item.metaHtml} onChange={(value) => updateArrayItem('storiesSection', 'items', index, { metaHtml: value })} rows={2} />
              </div>
              <TextField label="Title HTML" value={item.titleHtml} onChange={(value) => updateArrayItem('storiesSection', 'items', index, { titleHtml: value })} rows={2} />
              <TextField label="Quote HTML" value={item.quoteHtml} onChange={(value) => updateArrayItem('storiesSection', 'items', index, { quoteHtml: value })} rows={5} />
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                <TextField label="Stat 1 Value" value={item.statOneValue} onChange={(value) => updateArrayItem('storiesSection', 'items', index, { statOneValue: value })} />
                <TextField label="Stat 1 Label" value={item.statOneLabel} onChange={(value) => updateArrayItem('storiesSection', 'items', index, { statOneLabel: value })} />
                <TextField label="Stat 2 Value" value={item.statTwoValue} onChange={(value) => updateArrayItem('storiesSection', 'items', index, { statTwoValue: value })} />
                <TextField label="Stat 2 Label" value={item.statTwoLabel} onChange={(value) => updateArrayItem('storiesSection', 'items', index, { statTwoLabel: value })} />
                <TextField label="Stat 3 Value" value={item.statThreeValue} onChange={(value) => updateArrayItem('storiesSection', 'items', index, { statThreeValue: value })} />
                <TextField label="Stat 3 Label" value={item.statThreeLabel} onChange={(value) => updateArrayItem('storiesSection', 'items', index, { statThreeLabel: value })} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 p-5 space-y-4">
        <h3 className="text-lg font-semibold text-[#103456]">FAQ Section</h3>
        <TextField label="Title HTML" value={content.faqSection.titleHtml} onChange={(value) => setSection('faqSection', { ...content.faqSection, titleHtml: value })} rows={3} />
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {content.faqSection.items.map((item, index) => (
            <div key={index} className="rounded-xl border border-slate-200 p-4 space-y-3">
              <TextField label="Question HTML" value={item.questionHtml} onChange={(value) => updateArrayItem('faqSection', 'items', index, { questionHtml: value })} rows={3} />
              <TextField label="Answer HTML" value={item.answerHtml} onChange={(value) => updateArrayItem('faqSection', 'items', index, { answerHtml: value })} rows={4} />
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 p-5 space-y-4">
        <h3 className="text-lg font-semibold text-[#103456]">CTA Section</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextField label="Primary Button Label" value={content.ctaSection.primaryLabel} onChange={(value) => setSection('ctaSection', { ...content.ctaSection, primaryLabel: value })} />
          <TextField label="Primary Button Link" value={content.ctaSection.primaryHref} onChange={(value) => setSection('ctaSection', { ...content.ctaSection, primaryHref: value })} />
          <TextField label="Secondary Button Label" value={content.ctaSection.secondaryLabel} onChange={(value) => setSection('ctaSection', { ...content.ctaSection, secondaryLabel: value })} />
          <TextField label="Secondary Button Link" value={content.ctaSection.secondaryHref} onChange={(value) => setSection('ctaSection', { ...content.ctaSection, secondaryHref: value })} />
        </div>
        <TextField label="Title HTML" value={content.ctaSection.titleHtml} onChange={(value) => setSection('ctaSection', { ...content.ctaSection, titleHtml: value })} rows={3} />
        <TextField label="Description HTML" value={content.ctaSection.descriptionHtml} onChange={(value) => setSection('ctaSection', { ...content.ctaSection, descriptionHtml: value })} rows={4} />
      </div>

      <p className="text-xs text-slate-400">
        All text fields support HTML. Supported icon keys: `check`, `bolt`, `users`, `chart-line`, `shield`, `money-trend`, `leaf`, `industry`, `building`, `laptop-code`, `stethoscope`, `graduation-cap`.
      </p>
    </div>
  );
}
