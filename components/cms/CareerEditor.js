'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';

import Icon from '@/components/Icon';
import MediaPickerModal from '@/components/media/MediaPickerModal';
import { normalizeCareerPageContent } from '@/lib/career-page-content';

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

function ImagePickerField({ label, imageUrl, onSelect, onRemove }) {
  return (
    <div className="space-y-2">
      <label className="mb-1 block text-xs text-blue-500">{label}</label>
      <div className="flex items-center gap-4">
        <div className="flex h-20 w-28 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
          {imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imageUrl} alt={label} className="h-full w-full object-cover" />
          ) : (
            <span className="text-xs text-slate-400">No image</span>
          )}
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={onSelect} className="btn-outline">
            <Icon className="fas fa-upload" /> Choose Image
          </button>
          {imageUrl ? (
            <button type="button" onClick={onRemove} className="btn-outline border-red-200 text-red-600 hover:bg-red-50">
              Remove
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default function CareerEditor({ activePage }) {
  const [content, setContent] = useState(() => normalizeCareerPageContent(activePage.content));
  const [lifeLibraryIndex, setLifeLibraryIndex] = useState(null);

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
      <input type="hidden" name="careerContentJson" value={JSON.stringify(content)} readOnly />

      <div className="rounded-2xl border border-slate-200 p-5 space-y-4">
        <h3 className="text-lg font-semibold text-[#103456]">Hero Section</h3>
        <TextField label="Badge HTML" value={content.hero.badgeHtml} onChange={(value) => setSection('hero', { ...content.hero, badgeHtml: value })} rows={2} />
        <TextField label="Title HTML" value={content.hero.titleHtml} onChange={(value) => setSection('hero', { ...content.hero, titleHtml: value })} rows={4} />
        <TextField
          label="Description HTML"
          value={content.hero.descriptionHtml}
          onChange={(value) => setSection('hero', { ...content.hero, descriptionHtml: value })}
          rows={4}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextField label="Primary Button Label" value={content.hero.primaryLabel} onChange={(value) => setSection('hero', { ...content.hero, primaryLabel: value })} />
          <TextField label="Primary Button Link" value={content.hero.primaryHref} onChange={(value) => setSection('hero', { ...content.hero, primaryHref: value })} />
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 p-5 space-y-4">
        <h3 className="text-lg font-semibold text-[#103456]">Benefits Section</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextField label="Title HTML" value={content.benefitsSection.titleHtml} onChange={(value) => setSection('benefitsSection', { ...content.benefitsSection, titleHtml: value })} rows={3} />
          <TextField label="Subtitle HTML" value={content.benefitsSection.subtitleHtml} onChange={(value) => setSection('benefitsSection', { ...content.benefitsSection, subtitleHtml: value })} rows={2} />
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {content.benefitsSection.items.map((item, index) => (
            <div key={index} className="rounded-xl border border-slate-200 p-4 space-y-3">
              <TextField label="Icon Key" value={item.icon} onChange={(value) => updateArrayItem('benefitsSection', 'items', index, { icon: value })} />
              <TextField label="Title HTML" value={item.titleHtml} onChange={(value) => updateArrayItem('benefitsSection', 'items', index, { titleHtml: value })} rows={3} />
              <TextField label="Description HTML" value={item.descriptionHtml} onChange={(value) => updateArrayItem('benefitsSection', 'items', index, { descriptionHtml: value })} rows={4} />
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 p-5 space-y-4">
        <h3 className="text-lg font-semibold text-[#103456]">Open Positions Section</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextField label="Title HTML" value={content.jobsSection.titleHtml} onChange={(value) => setSection('jobsSection', { ...content.jobsSection, titleHtml: value })} rows={3} />
          <TextField label="Subtitle HTML" value={content.jobsSection.subtitleHtml} onChange={(value) => setSection('jobsSection', { ...content.jobsSection, subtitleHtml: value })} rows={2} />
          <TextField label="Badge Label" value={content.jobsSection.badgeLabel} onChange={(value) => setSection('jobsSection', { ...content.jobsSection, badgeLabel: value })} />
          <TextField label="Publish Prefix" value={content.jobsSection.publishPrefix} onChange={(value) => setSection('jobsSection', { ...content.jobsSection, publishPrefix: value })} />
          <TextField label="Apply Button Label" value={content.jobsSection.applyLabel} onChange={(value) => setSection('jobsSection', { ...content.jobsSection, applyLabel: value })} />
          <TextField label="Load More Label" value={content.jobsSection.loadMoreLabel} onChange={(value) => setSection('jobsSection', { ...content.jobsSection, loadMoreLabel: value })} />
          <TextField label="Fallback Apply Link" value={content.jobsSection.fallbackApplicationHref} onChange={(value) => setSection('jobsSection', { ...content.jobsSection, fallbackApplicationHref: value })} />
        </div>
        <TextField label="Empty State Message" value={content.jobsSection.emptyMessage} onChange={(value) => setSection('jobsSection', { ...content.jobsSection, emptyMessage: value })} rows={3} />
      </div>

      <div className="rounded-2xl border border-slate-200 p-5 space-y-4">
        <h3 className="text-lg font-semibold text-[#103456]">Life at Apyz Venture Section</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextField label="Title HTML" value={content.lifeSection.titleHtml} onChange={(value) => setSection('lifeSection', { ...content.lifeSection, titleHtml: value })} rows={3} />
          <TextField label="Subtitle HTML" value={content.lifeSection.subtitleHtml} onChange={(value) => setSection('lifeSection', { ...content.lifeSection, subtitleHtml: value })} rows={2} />
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          {content.lifeSection.items.map((item, index) => (
            <div key={index} className="rounded-xl border border-slate-200 p-4 space-y-3">
              <TextField label="Title HTML" value={item.titleHtml} onChange={(value) => updateArrayItem('lifeSection', 'items', index, { titleHtml: value })} rows={3} />
              <TextField label="Description HTML" value={item.descriptionHtml} onChange={(value) => updateArrayItem('lifeSection', 'items', index, { descriptionHtml: value })} rows={4} />
              <TextField label="Fallback Emoji" value={item.emoji} onChange={(value) => updateArrayItem('lifeSection', 'items', index, { emoji: value })} />
              <TextField label="Image Alt" value={item.imageAlt} onChange={(value) => updateArrayItem('lifeSection', 'items', index, { imageAlt: value })} />
              <ImagePickerField
                label="Card Image"
                imageUrl={item.imageUrl}
                onSelect={() => setLifeLibraryIndex(index)}
                onRemove={() => updateArrayItem('lifeSection', 'items', index, { imageUrl: '' })}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 p-5 space-y-4">
        <h3 className="text-lg font-semibold text-[#103456]">Hiring Process Section</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextField label="Title HTML" value={content.processSection.titleHtml} onChange={(value) => setSection('processSection', { ...content.processSection, titleHtml: value })} rows={3} />
          <TextField label="Subtitle HTML" value={content.processSection.subtitleHtml} onChange={(value) => setSection('processSection', { ...content.processSection, subtitleHtml: value })} rows={2} />
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {content.processSection.steps.map((step, index) => (
            <div key={index} className="rounded-xl border border-slate-200 p-4 space-y-3">
              <TextField label={`Step ${index + 1} Title HTML`} value={step.titleHtml} onChange={(value) => updateArrayItem('processSection', 'steps', index, { titleHtml: value })} rows={2} />
              <TextField label={`Step ${index + 1} Description HTML`} value={step.descriptionHtml} onChange={(value) => updateArrayItem('processSection', 'steps', index, { descriptionHtml: value })} rows={4} />
            </div>
          ))}
        </div>
      </div>

      <p className="text-xs text-slate-400">
        All text fields support HTML. Supported benefit icon keys: `dollar-sign`, `heart`, `graduation-cap`, `clock`, `users`, `chart-line`.
      </p>

      <MediaPickerModal
        open={lifeLibraryIndex !== null}
        mediaType="image"
        currentUrl={lifeLibraryIndex !== null ? content.lifeSection.items[lifeLibraryIndex]?.imageUrl : ''}
        onClose={() => setLifeLibraryIndex(null)}
        onSelect={(item) => {
          if (lifeLibraryIndex === null) return;
          updateArrayItem('lifeSection', 'items', lifeLibraryIndex, { imageUrl: item.url });
          setLifeLibraryIndex(null);
          toast.success('Life section image selected. Click "Save Page" to persist.');
        }}
      />
    </div>
  );
}
