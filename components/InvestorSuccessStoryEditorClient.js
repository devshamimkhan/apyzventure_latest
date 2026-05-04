'use client';

import Image from 'next/image';
import { useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

import {
  createInvestorSuccessStory,
  updateInvestorSuccessStory,
} from '@/actions/investor-success-stories';
import Icon from '@/components/Icon';
import MediaPickerModal from '@/components/media/MediaPickerModal';

function SectionCard({ title, children }) {
  return (
    <div className="meta-box">
      <h3 className="meta-title">{title}</h3>
      {children}
    </div>
  );
}

export default function InvestorSuccessStoryEditorClient({ mode = 'create', story = null }) {
  const formRef = useRef(null);
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState(String(story?.status || 'draft').toLowerCase() === 'published' ? 'published' : 'draft');
  const [imageUrl, setImageUrl] = useState(story?.imageUrl || '');
  const [showLibrary, setShowLibrary] = useState(false);

  function submitWithStatus(nextStatus) {
    const formData = new FormData(formRef.current);
    formData.set('status', nextStatus);
    formData.set('imageUrl', imageUrl);

    startTransition(async () => {
      const result = mode === 'edit'
        ? await updateInvestorSuccessStory(story._id, formData)
        : await createInvestorSuccessStory(formData);

      if (!result?.ok) {
        toast.error(result?.error || 'Failed to save investor success story');
        return;
      }

      toast.success(result?.message || 'Saved');
      router.push('/admin/investor-success-stories');
    });
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-[#103456]">
          {mode === 'edit' ? 'Edit Investor Success Story' : 'Add New Investor Success Story'}
        </h1>
        <button type="button" onClick={() => router.push('/admin/investor-success-stories')} className="btn-outline">
          <Icon className="fas fa-arrow-left"></Icon> Back
        </button>
      </div>

      <form ref={formRef} onSubmit={(event) => event.preventDefault()}>
        <input type="hidden" name="imageUrl" value={imageUrl} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="meta-box">
              <label className="block text-xs text-blue-500 mb-1">Investor Name *</label>
              <input
                name="authorName"
                required
                defaultValue={story?.authorName || ''}
                className="title-input"
                placeholder="Enter investor name"
              />

              <div className="mt-3">
                <label className="block text-xs text-blue-500 mb-1">Designation</label>
                <input
                  name="designation"
                  defaultValue={story?.designation || ''}
                  className="form-input"
                  placeholder="Investor title or designation"
                />
              </div>

              <div className="mt-3">
                <label className="block text-xs text-blue-500 mb-1">Sort Order</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  name="sortOrder"
                  defaultValue={story?.sortOrder ?? 0}
                  className="form-input"
                  placeholder="0"
                />
              </div>
            </div>

            <div className="meta-box">
              <label className="block text-xs text-blue-500 mb-2">Story Content *</label>
              <textarea
                name="content"
                required
                defaultValue={story?.content || ''}
                rows={8}
                className="form-input !rounded-2xl !py-3"
                placeholder="Write the investor success story..."
              />
            </div>
          </div>

          <div className="space-y-6">
            <SectionCard title="Publish">
              <div className="space-y-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Status:</span>
                  <select
                    value={status}
                    onChange={(event) => setStatus(event.target.value)}
                    className="font-medium text-blue-600 bg-blue-50 px-3 py-1 rounded-full text-xs border-0 cursor-pointer"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </div>

                <button
                  type="button"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-xl flex items-center justify-center gap-2 text-sm font-medium mt-3 transition"
                  disabled={isPending}
                  onClick={() => submitWithStatus('published')}
                >
                  <Icon className="fas fa-cloud-upload-alt"></Icon> {isPending ? 'Publishing...' : 'Publish Story'}
                </button>
                <button
                  type="button"
                  className="w-full border border-blue-300 hover:bg-blue-50 py-2.5 rounded-xl flex items-center justify-center gap-2 text-sm font-medium transition"
                  disabled={isPending}
                  onClick={() => submitWithStatus('draft')}
                >
                  <Icon className="fas fa-save"></Icon> Save Draft
                </button>
              </div>
            </SectionCard>

            <SectionCard title="Investor Photo">
              <div
                onClick={() => setShowLibrary(true)}
                className="border-2 border-dashed border-blue-300 rounded-xl p-5 text-center bg-blue-50/30 cursor-pointer hover:bg-blue-50 transition"
              >
                {imageUrl ? (
                  <>
                    <div className="mx-auto mb-3 flex justify-center">
                      <Image
                        src={imageUrl}
                        alt="Investor success story"
                        width={96}
                        height={96}
                        unoptimized
                        className="h-24 w-24 rounded-full object-cover border border-blue-100"
                      />
                    </div>
                    <p className="text-xs text-green-600 font-medium">Image selected</p>
                    <p className="text-[10px] text-blue-400 mt-1 break-all">{imageUrl.split('/').pop()}</p>
                  </>
                ) : (
                  <>
                    <Icon className="fas fa-cloud-upload-alt text-xl text-blue-400 mx-auto mb-1 block"></Icon>
                    <p className="text-sm text-blue-500">Click to choose investor image</p>
                    <p className="text-xs text-gray-400 mt-1">Square image works best</p>
                  </>
                )}
              </div>
              {imageUrl ? (
                <button
                  type="button"
                  className="btn-outline text-red-600 border-red-200 hover:bg-red-50 mt-3"
                  onClick={() => setImageUrl('')}
                >
                  Remove
                </button>
              ) : null}
            </SectionCard>
          </div>
        </div>
      </form>

      <MediaPickerModal
        open={showLibrary}
        mediaType="image"
        currentUrl={imageUrl}
        onClose={() => setShowLibrary(false)}
        onSelect={(item) => setImageUrl(item.url)}
      />

      <style>{`
        .title-input { width: 100%; padding: 0.6rem 1rem; border-radius: 0.75rem; border: 1px solid #d7e6ff; background: white; font-size: 1rem; outline: none; transition: border-color 0.15s, box-shadow 0.15s; }
        .title-input:focus { border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59,130,246,0.1); }
      `}</style>
    </div>
  );
}
