'use client';

import Icon from '@/components/Icon';
import MediaPickerModal from '@/components/media/MediaPickerModal';
import { defaultAboutPageContent, normalizeAboutPageContent } from '@/lib/about-page-content';
import { useState } from 'react';
import toast from 'react-hot-toast';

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

export default function AboutEditor({ activePage }) {
  const [content, setContent] = useState(() => normalizeAboutPageContent(activePage.content));
  const [showStoryLibrary, setShowStoryLibrary] = useState(false);
  const [memberLibraryIndex, setMemberLibraryIndex] = useState(null);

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

  function addMember() {
    setSection('leadershipSection', (section) => ({
      ...section,
      members: [
        ...section.members,
        {
          nameHtml: 'New Member',
          roleHtml: 'Leadership Role',
          descriptionHtml: 'Add a short leadership bio here.',
          initials: 'NM',
          imageUrl: '',
        },
      ],
    }));
  }

  function removeMember(index) {
    setSection('leadershipSection', (section) => ({
      ...section,
      members: section.members.filter((_, itemIndex) => itemIndex !== index),
    }));
  }

  return (
    <div className="space-y-6">
      <input type="hidden" name="aboutContentJson" value={JSON.stringify(content)} readOnly />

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
      </div>

      <div className="rounded-2xl border border-slate-200 p-5 space-y-4">
        <h3 className="text-lg font-semibold text-[#103456]">Principles Section</h3>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {content.principlesSection.cards.map((card, index) => (
            <div key={index} className="rounded-xl border border-slate-200 p-4 space-y-3">
              <TextField
                label="Icon Key"
                value={card.icon}
                onChange={(value) => updateArrayItem('principlesSection', 'cards', index, { icon: value })}
                placeholder="diagram-project"
              />
              <TextField
                label="Title HTML"
                value={card.titleHtml}
                onChange={(value) => updateArrayItem('principlesSection', 'cards', index, { titleHtml: value })}
                rows={3}
              />
              <TextField
                label="Description HTML"
                value={card.descriptionHtml}
                onChange={(value) => updateArrayItem('principlesSection', 'cards', index, { descriptionHtml: value })}
                rows={8}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 p-5 space-y-4">
        <h3 className="text-lg font-semibold text-[#103456]">Our Story Section</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextField label="Title HTML" value={content.storySection.titleHtml} onChange={(value) => setSection('storySection', { ...content.storySection, titleHtml: value })} rows={3} />
          <TextField label="Subtitle HTML" value={content.storySection.subtitleHtml} onChange={(value) => setSection('storySection', { ...content.storySection, subtitleHtml: value })} rows={2} />
          <TextField label="Image Alt" value={content.storySection.imageAlt} onChange={(value) => setSection('storySection', { ...content.storySection, imageAlt: value })} />
          <TextField label="Year Label" value={content.storySection.yearLabel} onChange={(value) => setSection('storySection', { ...content.storySection, yearLabel: value })} />
        </div>
        <TextField label="Intro HTML" value={content.storySection.introHtml} onChange={(value) => setSection('storySection', { ...content.storySection, introHtml: value })} rows={8} />
        <TextField label="Body HTML" value={content.storySection.bodyHtml} onChange={(value) => setSection('storySection', { ...content.storySection, bodyHtml: value })} rows={6} />
        <ImagePickerField
          label="Story Image"
          imageUrl={content.storySection.imageUrl}
          onSelect={() => setShowStoryLibrary(true)}
          onRemove={() => setSection('storySection', { ...content.storySection, imageUrl: '' })}
        />
      </div>

      <div className="rounded-2xl border border-slate-200 p-5 space-y-4">
        <h3 className="text-lg font-semibold text-[#103456]">Values Section</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextField label="Title HTML" value={content.valuesSection.titleHtml} onChange={(value) => setSection('valuesSection', { ...content.valuesSection, titleHtml: value })} rows={3} />
          <TextField label="Subtitle HTML" value={content.valuesSection.subtitleHtml} onChange={(value) => setSection('valuesSection', { ...content.valuesSection, subtitleHtml: value })} rows={2} />
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {content.valuesSection.items.map((item, index) => (
            <div key={index} className="rounded-xl border border-slate-200 p-4 space-y-3">
              <TextField label="Icon Key" value={item.icon} onChange={(value) => updateArrayItem('valuesSection', 'items', index, { icon: value })} />
              <TextField label="Title HTML" value={item.titleHtml} onChange={(value) => updateArrayItem('valuesSection', 'items', index, { titleHtml: value })} rows={3} />
              <TextField label="Description HTML" value={item.descriptionHtml} onChange={(value) => updateArrayItem('valuesSection', 'items', index, { descriptionHtml: value })} rows={5} />
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <TextField label="Section Title HTML" value={content.leadershipSection.titleHtml} onChange={(value) => setSection('leadershipSection', { ...content.leadershipSection, titleHtml: value })} rows={3} />
          <TextField label="Section Subtitle HTML" value={content.leadershipSection.subtitleHtml} onChange={(value) => setSection('leadershipSection', { ...content.leadershipSection, subtitleHtml: value })} rows={2} />
        </div>
        <div className="space-y-4">
          {content.leadershipSection.members.map((member, index) => (
            <div key={`${member.nameHtml}-${index}`} className="rounded-xl border border-slate-200 p-4 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h4 className="font-semibold text-[#103456]">Member {index + 1}</h4>
                {content.leadershipSection.members.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => removeMember(index)}
                    className="rounded-lg border border-red-200 px-3 py-2 text-sm text-red-600 transition hover:bg-red-50"
                  >
                    Remove
                  </button>
                ) : null}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <TextField label="Initials" value={member.initials} onChange={(value) => updateArrayItem('leadershipSection', 'members', index, { initials: value })} />
                <ImagePickerField
                  label="Member Image"
                  imageUrl={member.imageUrl}
                  onSelect={() => setMemberLibraryIndex(index)}
                  onRemove={() => updateArrayItem('leadershipSection', 'members', index, { imageUrl: '' })}
                />
              </div>
              <TextField label="Name HTML" value={member.nameHtml} onChange={(value) => updateArrayItem('leadershipSection', 'members', index, { nameHtml: value })} rows={2} />
              <TextField label="Role HTML" value={member.roleHtml} onChange={(value) => updateArrayItem('leadershipSection', 'members', index, { roleHtml: value })} rows={2} />
              <TextField
                label="Description HTML"
                value={member.descriptionHtml}
                onChange={(value) => updateArrayItem('leadershipSection', 'members', index, { descriptionHtml: value })}
                rows={5}
              />
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-lg font-semibold text-[#103456]">Meet Our Leadership</h3>
          <button type="button" onClick={addMember} className="btn-outline">
            <Icon className="fas fa-plus" /> Add Member
          </button>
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
        All text fields support HTML. Supported About icon keys: `diagram-project`, `handshake`, `lightbulb`, `chart-line`, `shield`, `crescent`, `users`, `seedling`, `medal`.
      </p>

      <MediaPickerModal
        open={showStoryLibrary}
        mediaType="image"
        currentUrl={content.storySection.imageUrl}
        onClose={() => setShowStoryLibrary(false)}
        onSelect={(item) => {
          setSection('storySection', { ...content.storySection, imageUrl: item.url });
          setShowStoryLibrary(false);
          toast.success('Story image selected. Click "Save Page" to persist.');
        }}
      />

      <MediaPickerModal
        open={memberLibraryIndex !== null}
        mediaType="image"
        currentUrl={memberLibraryIndex !== null ? content.leadershipSection.members[memberLibraryIndex]?.imageUrl : ''}
        onClose={() => setMemberLibraryIndex(null)}
        onSelect={(item) => {
          if (memberLibraryIndex === null) return;
          updateArrayItem('leadershipSection', 'members', memberLibraryIndex, { imageUrl: item.url });
          setMemberLibraryIndex(null);
          toast.success('Leader image selected. Click "Save Page" to persist.');
        }}
      />
    </div>
  );
}
