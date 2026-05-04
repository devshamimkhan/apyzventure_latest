'use client';

import { useMemo, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Icon from '@/components/Icon';
import RichTextQuill from '@/components/RichTextQuill';
import MediaPickerModal from '@/components/media/MediaPickerModal';
import { uploadFiles } from '@/lib/api/uploader-client';
import { createJob, updateJob } from '@/actions/jobs';
import toast from 'react-hot-toast';

function slugify(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function formatBytes(bytes) {
  const size = Number(bytes || 0);
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(2)} MB`;
}

function mapItemToDocument(item) {
  return {
    name: String(item?.originalName || item?.name || item?.url?.split('/').pop() || 'document').trim(),
    url: String(item?.url || '').trim(),
    size: Number(item?.size || 0),
    uploadedAt: item?.uploadedAt || new Date().toISOString(),
  };
}

function normalizeDocuments(list) {
  if (!Array.isArray(list)) return [];
  return list
    .map((doc) => ({
      name: String(doc?.name || '').trim(),
      url: String(doc?.url || '').trim(),
      size: Number(doc?.size || 0),
      uploadedAt: doc?.uploadedAt || new Date().toISOString(),
    }))
    .filter((doc) => doc.name && doc.url);
}

function SectionCard({ title, children }) {
  return (
    <div className="meta-box">
      <h3 className="meta-title">{title}</h3>
      {children}
    </div>
  );
}

export default function JobEditorClient({ mode = 'create', job = null }) {
  const router = useRouter();
  const formRef = useRef(null);
  const deviceInputRef = useRef(null);
  const [isPending, startTransition] = useTransition();

  const initialStatus = String(job?.status || 'draft').toLowerCase() === 'published' ? 'published' : 'draft';
  const [title, setTitle] = useState(job?.title || '');
  const [slug, setSlug] = useState(job?.slug || '');
  const [slugTouched, setSlugTouched] = useState(Boolean(job?.slug));
  const [status, setStatus] = useState(initialStatus);

  const [documents, setDocuments] = useState(normalizeDocuments(job?.documents || []));
  const [showLibrary, setShowLibrary] = useState(false);
  const [replaceIndex, setReplaceIndex] = useState(null);
  const [uploadingDocs, setUploadingDocs] = useState(false);

  const computedSlug = useMemo(() => (slugTouched ? slug : slugify(title)), [slugTouched, slug, title]);

  async function handleDeviceFiles(fileList, indexToReplace = null) {
    const files = Array.from(fileList || []);
    if (!files.length) return;

    setUploadingDocs(true);
    try {
      const uploaded = await uploadFiles(files);
      const mapped = uploaded.map(mapItemToDocument).filter((doc) => doc.url);
      if (!mapped.length) return;

      setDocuments((prev) => {
        if (typeof indexToReplace === 'number' && indexToReplace >= 0 && indexToReplace < prev.length) {
          const next = [...prev];
          next[indexToReplace] = mapped[0];
          if (mapped.length > 1) next.push(...mapped.slice(1));
          return next;
        }
        return [...prev, ...mapped];
      });
      toast.success(`${mapped.length} document(s) uploaded`);
    } catch (error) {
      toast.error(error?.message || 'Document upload failed');
    } finally {
      setUploadingDocs(false);
    }
  }

  function submitWithStatus(nextStatus) {
    const formData = new FormData(formRef.current);
    formData.set('status', nextStatus);
    formData.set('slug', computedSlug);
    formData.set('documentsJson', JSON.stringify(documents));

    startTransition(async () => {
      const result = mode === 'edit'
        ? await updateJob(job._id, formData)
        : await createJob(formData);

      if (!result?.ok) {
        toast.error(result?.error || 'Failed to save job');
        return;
      }
      toast.success(result?.message || 'Saved');
      router.push('/admin/jobs');
    });
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-[#103456]">{mode === 'edit' ? 'Edit Job' : 'Add New Job'}</h1>
        <button type="button" onClick={() => router.push('/admin/jobs')} className="btn-outline">
          <Icon className="fas fa-arrow-left"></Icon> Back
        </button>
      </div>

      <form ref={formRef} onSubmit={(e) => e.preventDefault()}>
        <input type="hidden" name="documentsJson" value={JSON.stringify(documents)} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="meta-box">
              <label className="block text-xs text-blue-500 mb-1">Job Title *</label>
              <input
                name="title"
                required
                className="title-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter title"
              />

              <div className="mt-3">
                <label className="block text-xs text-blue-500 mb-1">Slug</label>
                <div className="flex gap-2">
                  <input
                    name="slug"
                    className="form-input"
                    value={computedSlug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setSlug(slugify(e.target.value));
                    }}
                    placeholder="job-slug"
                  />
                  <button
                    type="button"
                    className="btn-outline whitespace-nowrap"
                    onClick={() => {
                      setSlugTouched(false);
                      setSlug('');
                    }}
                  >
                    Regenerate
                  </button>
                </div>
              </div>

              <div className="mt-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-blue-500 mb-1">Location</label>
                    <input
                      name="location"
                      className="form-input"
                      defaultValue={job?.location || ''}
                      placeholder="Dhaka, Bangladesh"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-blue-500 mb-1">Employment Type</label>
                    <input
                      name="employmentType"
                      className="form-input"
                      defaultValue={job?.employmentType || ''}
                      placeholder="Full-time"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-blue-500 mb-1">Experience</label>
                    <input
                      name="experience"
                      className="form-input"
                      defaultValue={job?.experience || ''}
                      placeholder="5+ years experience"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-blue-500 mb-1">Application Deadline</label>
                    <input
                      type="date"
                      name="applicationDeadline"
                      className="form-input"
                      defaultValue={job?.applicationDeadline ? new Date(job.applicationDeadline).toISOString().slice(0, 10) : ''}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-3">
                <label className="block text-xs text-blue-500 mb-1">Job Application Google Form Link</label>
                <input
                  type="url"
                  name="applicationFormUrl"
                  className="form-input"
                  defaultValue={job?.applicationFormUrl || ''}
                  placeholder="https://forms.gle/... or https://docs.google.com/forms/..."
                />
              </div>
            </div>

            <div className="meta-box !p-0 overflow-hidden">
              <div className="px-6 pt-4 pb-1 border-b border-blue-100">
                <span className="meta-title" style={{ borderBottom: 'none', paddingBottom: 0 }}>Description *</span>
              </div>
              <div className="p-4">
                <RichTextQuill
                  name="description"
                  placeholder="Write job description..."
                  defaultValue={job?.description || ''}
                />
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <SectionCard title="Publish">
              <div className="space-y-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Status:</span>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="font-medium text-blue-600 bg-blue-50 px-3 py-1 rounded-full text-xs border-0 cursor-pointer"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Visibility:</span>
                  <span>Public <Icon className="fas fa-chevron-down ml-1 text-xs"></Icon></span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Publish:</span>
                  <span>Immediately <Icon className="fas fa-chevron-down ml-1 text-xs"></Icon></span>
                </div>
                <button
                  type="button"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-xl flex items-center justify-center gap-2 text-sm font-medium mt-3 transition"
                  disabled={isPending}
                  onClick={() => submitWithStatus('published')}
                >
                  <Icon className="fas fa-cloud-upload-alt"></Icon> {isPending ? 'Publishing...' : 'Publish Job'}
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

            <SectionCard title="Documents">
              <div className="space-y-3">
                <input
                  ref={deviceInputRef}
                  type="file"
                  multiple
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.rtf"
                  className="hidden"
                  onChange={(e) => {
                    handleDeviceFiles(e.target.files, replaceIndex);
                    setReplaceIndex(null);
                    e.target.value = '';
                  }}
                />

                <div className="grid grid-cols-1 gap-2">
                  <button
                    type="button"
                    className="btn-outline justify-center"
                    onClick={() => {
                      setReplaceIndex(null);
                      setShowLibrary(true);
                    }}
                  >
                    <Icon className="fas fa-folder-open"></Icon> Choose from Library
                  </button>
                  <button
                    type="button"
                    className="btn-outline justify-center"
                    disabled={uploadingDocs}
                    onClick={() => deviceInputRef.current?.click()}
                  >
                    <Icon className={`fas ${uploadingDocs ? 'fa-spinner fa-spin' : 'fa-file-upload'}`}></Icon>
                    {uploadingDocs ? 'Uploading...' : 'Upload from Device'}
                  </button>
                </div>

                <div className="border border-blue-100 rounded-xl divide-y divide-blue-50">
                  {documents.length === 0 && (
                    <p className="text-sm text-gray-400 p-4">No documents attached</p>
                  )}
                  {documents.map((doc, idx) => (
                    <div key={`${doc.url}-${idx}`} className="p-3 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#103456] truncate">{doc.name}</p>
                        <p className="text-xs text-gray-500 break-all">{doc.url}</p>
                        <p className="text-xs text-gray-400 mt-1">
                          {formatBytes(doc.size)} · {new Date(doc.uploadedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <a href={doc.url} target="_blank" rel="noreferrer" className="text-blue-500 hover:text-blue-700" title="View">
                          <Icon className="fas fa-external-link-alt"></Icon>
                        </a>
                        <button
                          type="button"
                          className="text-blue-500 hover:text-blue-700"
                          title="Replace"
                          onClick={() => {
                            setReplaceIndex(idx);
                            setShowLibrary(true);
                          }}
                        >
                          <Icon className="fas fa-sync-alt"></Icon>
                        </button>
                        <button
                          type="button"
                          className="text-red-500 hover:text-red-700"
                          title="Remove"
                          onClick={() => setDocuments((prev) => prev.filter((_, i) => i !== idx))}
                        >
                          <Icon className="fas fa-trash"></Icon>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </SectionCard>
          </div>
        </div>
      </form>

      <MediaPickerModal
        open={showLibrary}
        mediaType="pdf"
        currentUrl={typeof replaceIndex === 'number' && documents[replaceIndex] ? documents[replaceIndex].url : ''}
        onClose={() => {
          setShowLibrary(false);
          setReplaceIndex(null);
        }}
        onSelect={(item) => {
          const nextDoc = mapItemToDocument(item);
          setDocuments((prev) => {
            if (typeof replaceIndex === 'number' && replaceIndex >= 0 && replaceIndex < prev.length) {
              const next = [...prev];
              next[replaceIndex] = nextDoc;
              return next;
            }
            return [...prev, nextDoc];
          });
        }}
      />

      <style>{`
        .title-input { width: 100%; padding: 0.6rem 1rem; border-radius: 0.75rem; border: 1px solid #d7e6ff; background: white; font-size: 1rem; outline: none; transition: border-color 0.15s, box-shadow 0.15s; }
        .title-input:focus { border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59,130,246,0.1); }
      `}</style>
    </div>
  );
}
