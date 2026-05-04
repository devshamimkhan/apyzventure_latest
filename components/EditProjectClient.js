'use client';
import Icon from '@/components/Icon';
import { useEffect, useState, useTransition, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { updateProject } from '@/actions/projects';
import {
  sanitizeProfitPercentInput,
  validateExpectedProfitPercent,
  formatProfitPercentForInput,
} from '@/lib/profit-percent';
import { FILE_SERVER, uploadFile } from '@/lib/api/uploader-client';
import MediaPickerModal from '@/components/media/MediaPickerModal';
import RichTextQuill from '@/components/RichTextQuill';

const CYCLES = ['Monthly', 'Quarterly', 'Bi-annually', 'Annually', 'At maturity'];

async function uploadToFileServer(file) {
  const data = await uploadFile(file);
  return data.url;
}

function UploadZone({ label, name, accept = 'image/*', subtext = 'JPG, PNG, GIF up to 50MB', defaultUrl = '' }) {
  const [url, setUrl] = useState(defaultUrl);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [showLibrary, setShowLibrary] = useState(false);
  const inputRef = useRef(null);

  async function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true); setError('');
    try { const u = await uploadToFileServer(file); setUrl(u); }
    catch (err) { setError(err.message); }
    finally { setUploading(false); }
  }

  return (
    <div>
      <label className="block text-xs text-blue-500 mb-2">{label}</label>
      <input ref={inputRef} type="file" accept={accept} onChange={handleFile} style={{ display: 'none' }} />
      <input type="hidden" name={name} value={url} />
      <div onClick={() => !uploading && setShowLibrary(true)}
        className="border-2 border-dashed border-blue-300 rounded-xl p-5 text-center bg-blue-50/30 cursor-pointer hover:bg-blue-50 transition">
        {uploading ? (
          <><Icon className="fas fa-spinner fa-spin text-blue-400 text-xl mb-1 block"></Icon><p className="text-sm text-blue-500">Uploading...</p></>
        ) : url ? (
          <>
            {accept.startsWith('image') && <img src={url} alt="" className="h-28 object-cover mx-auto rounded-lg mb-2" onError={e => e.target.style.display='none'} />}
            <p className="text-xs text-green-600 font-medium">File uploaded</p>
            <p className="text-[10px] text-blue-400 mt-1 break-all">{url.split('/').pop()}</p>
          </>
        ) : (
          <>
            <Icon className="fas fa-cloud-upload-alt text-xl text-blue-400 mx-auto mb-1 block"></Icon>
            <p className="text-sm text-blue-500">Click to upload</p>
            <p className="text-xs text-gray-400 mt-1">{subtext}</p>
          </>
        )}
      </div>
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
      {accept.startsWith('image') && (
        <MediaPickerModal
          open={showLibrary}
          mediaType="image"
          currentUrl={url}
          onClose={() => setShowLibrary(false)}
          onSelect={(item) => setUrl(item.url)}
        />
      )}
    </div>
  );
}
function GalleryGrid({ defaultUrls = [] }) {
  const [slots, setSlots] = useState([
    defaultUrls[0]||null, defaultUrls[1]||null, defaultUrls[2]||null, defaultUrls[3]||null,
  ]);
  const [showLibrary, setShowLibrary] = useState(false);
  const [activeSlot, setActiveSlot] = useState(0);

  return (
    <div>
      <label className="block text-xs text-blue-500 mb-2">Project Gallery (Images)</label>
      {slots.map((s, i) => s && <input key={i} type="hidden" name="gallery" value={s} />)}
      <div className="grid grid-cols-4 gap-2">
        {slots.map((slot, i) => (
          <div key={i}>
            <button
              type="button"
              onClick={() => { setActiveSlot(i); setShowLibrary(true); }}
              className="border border-dashed border-blue-300 rounded-lg h-14 flex items-center justify-center cursor-pointer hover:bg-blue-50 overflow-hidden block transition w-full"
            >
              {slot ? <img src={slot} alt="" className="w-full h-full object-cover rounded-lg" />
                : <Icon className="fas fa-plus text-blue-400"></Icon>}
            </button>
          </div>
        ))}
      </div>
      <MediaPickerModal
        open={showLibrary}
        mediaType="image"
        currentUrl={slots[activeSlot] || ''}
        onClose={() => setShowLibrary(false)}
        onSelect={(item) => {
          setSlots((prev) => {
            const next = [...prev];
            next[activeSlot] = item.url;
            return next;
          });
        }}
      />
    </div>
  );
}
function PDFZone({ name, defaultUrl = '' }) {
  const [url, setUrl] = useState(defaultUrl);
  const [files, setFiles] = useState(defaultUrl ? [defaultUrl.split('/').pop()] : []);
  const [showLibrary, setShowLibrary] = useState(false);

  return (
    <div>
      <label className="block text-xs text-blue-500 mb-1">Project Documents (PDF)</label>
      <input type="hidden" name={name} value={url} />
      <div onClick={() => setShowLibrary(true)}
        className="border-2 border-dashed border-blue-300 rounded-xl p-3 text-center bg-blue-50/30 mb-2 cursor-pointer hover:bg-blue-50 transition">
        <div className="flex flex-col items-center justify-center gap-1">
          <Icon className="fas fa-file-pdf text-red-400 text-lg"></Icon>
          <span className="text-sm text-blue-500">Choose PDF from Library</span>
        </div>
      </div>
      {files.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-2">
          {files.map((f, i) => (
            <span key={i} className="bg-blue-50 px-3 py-1.5 rounded-full text-xs flex items-center gap-1 text-green-700">
              <Icon className="fas fa-file-pdf text-red-400"></Icon>{f}
              {url && <a href={url} target="_blank" rel="noreferrer" className="text-blue-500 ml-1"><Icon className="fas fa-external-link-alt"></Icon></a>}
            </span>
          ))}
        </div>
      )}
      <input type="url" placeholder="...or paste URL" value={url} onChange={e => setUrl(e.target.value)} className="form-input mt-2 text-xs" />
      <MediaPickerModal
        open={showLibrary}
        mediaType="pdf"
        currentUrl={url}
        onClose={() => setShowLibrary(false)}
        onSelect={(item) => {
          setUrl(item.url);
          setFiles([item.originalName]);
        }}
      />
    </div>
  );
}
export default function EditProjectPage({ project, projectId }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [faq, setFaq] = useState(project.faq?.length ? project.faq : [{ question: '', answer: '' }]);
  const [status, setStatus] = useState(project.status || 'Draft');
  const [projectType, setProjectType] = useState(project.projectType || 'Murabaha');
  const [profitPercent, setProfitPercent] = useState(() =>
    formatProfitPercentForInput(project.profitPercent)
  );
  const [profitDisbursementCycle, setProfitDisbursementCycle] = useState(project.profitDisbursementCycle || CYCLES[0]);
  const [investmentDisbursementCycle, setInvestmentDisbursementCycle] = useState(project.investmentDisbursementCycle || CYCLES[0]);
  const [error, setError] = useState('');
  const formRef = useRef(null);
  const isMaturityOnlyType = projectType === 'Mudaraba' || projectType === 'Musharaka';

  useEffect(() => {
    if (isMaturityOnlyType) {
      setProfitDisbursementCycle('At maturity');
      setInvestmentDisbursementCycle('At maturity');
    }
  }, [isMaturityOnlyType]);

  function addFaq() { setFaq(prev => [...prev, { question: '', answer: '' }]); }
  function updateFaq(i, field, val) { setFaq(prev => prev.map((f, idx) => idx === i ? { ...f, [field]: val } : f)); }
  function removeFaq(i) { setFaq(prev => prev.filter((_, idx) => idx !== i)); }

  function handleSubmit(e, publishStatus) {
    e.preventDefault(); setError('');
    if (!isMaturityOnlyType) {
      const parsed = validateExpectedProfitPercent(profitPercent);
      if (!parsed.ok) {
        setError(parsed.error);
        return;
      }
    }
    const form = new FormData(formRef.current);
    form.set('faq', JSON.stringify(faq));
    form.set('status', publishStatus || status);
    startTransition(async () => {
      const result = await updateProject(projectId, form);
      if (result?.error) { setError(result.error); return; }
      router.push('/admin/projects');
    });
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="text-3xl font-semibold text-[#103456] tracking-tight">Edit Project</h1>
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => router.push('/admin/projects')}
            className="bg-white border border-blue-200 hover:bg-blue-50 text-blue-700 px-5 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 shadow-sm transition">
            <Icon className="fas fa-arrow-left"></Icon> Back
          </button>
          <button type="button" onClick={e => handleSubmit(e, status)} disabled={isPending}
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 shadow-sm transition">
            <Icon className="fas fa-save"></Icon> {isPending ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm flex items-center gap-2">
          <Icon className="fas fa-circle-exclamation"></Icon> {error}
        </div>
      )}

      <form ref={formRef} onSubmit={e => handleSubmit(e, status)}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">

          {/* ════ LEFT ════ */}
          <div className="lg:col-span-2 space-y-6">
            <div className="meta-box">
              <label className="block text-sm font-medium text-blue-800 mb-2">Project Title</label>
              <input name="title" required defaultValue={project.title} className="title-input" placeholder="Project title" />
            </div>

            <div className="meta-box">
              <h3 className="meta-title">Funding Targets</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><label className="block text-xs text-blue-500 mb-1">Targeted Amount (৳)</label>
                  <input name="targetAmount" type="number" defaultValue={project.targetAmount} required className="form-input" /></div>
                <div><label className="block text-xs text-blue-500 mb-1">Minimum Investment (৳)</label>
                  <input name="minInvestment" type="number" defaultValue={project.minInvestment} required className="form-input" /></div>
              </div>
            </div>

            <div className="meta-box">
              <h3 className="meta-title">Financial Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><label className="block text-xs text-blue-500 mb-1">Project Type</label>
                  <select
                    name="projectType"
                    value={projectType}
                    onChange={e => setProjectType(e.target.value)}
                    className="form-input"
                  >
                    {['Murabaha','Mudaraba','Musharaka'].map(t => <option key={t} value={t}>{t}</option>)}
                  </select></div>
                {!isMaturityOnlyType ? (
                  <div><label className="block text-xs text-blue-500 mb-1">Expected Profit %</label>
                    <input
                      name="profitPercent"
                      type="number"
                      step="0.01"
                      min="0"
                      inputMode="decimal"
                      autoComplete="off"
                      value={profitPercent}
                      onChange={e => setProfitPercent(sanitizeProfitPercentInput(e.target.value))}
                      required
                      className="form-input"
                      placeholder="28.95"
                    /></div>
                ) : (
                  <input type="hidden" name="profitPercent" value={profitPercent || '0'} />
                )}
                <div><label className="block text-xs text-blue-500 mb-1">Duration (months) <span className="text-red-400">*</span></label>
                  <input
                    name="duration"
                    type="number"
                    min="1"
                    max="100"
                    required
                    defaultValue={project.duration}
                    className="form-input"
                    placeholder="e.g. 12"
                  /></div>
                <div><label className="block text-xs text-blue-500 mb-1">Profit Disbursement Cycle</label>
                  <select
                    name="profitDisbursementCycle"
                    value={profitDisbursementCycle}
                    onChange={e => setProfitDisbursementCycle(e.target.value)}
                    className="form-input"
                    disabled={isMaturityOnlyType}
                  >
                    {CYCLES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select></div>
                <div className="md:col-span-2"><label className="block text-xs text-blue-500 mb-1">Investment Disbursement Cycle</label>
                  <select
                    name="investmentDisbursementCycle"
                    value={investmentDisbursementCycle}
                    onChange={e => setInvestmentDisbursementCycle(e.target.value)}
                    className="form-input"
                    disabled={isMaturityOnlyType}
                  >
                    {CYCLES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select></div>
              </div>
            </div>

            <div className="meta-box !p-0 overflow-hidden">
              <div className="px-6 pt-4 pb-1 border-b border-blue-100">
                <span className="meta-title" style={{ borderBottom:'none', paddingBottom:0 }}>Description</span>
              </div>
              <div className="p-4"><RichTextQuill name="description" placeholder="Short description..." defaultValue={project.description || ''} /></div>
            </div>

            <div className="meta-box">
              <div className="flex items-center justify-between mb-3">
                <span className="meta-title flex items-center" style={{ borderBottom:'none', marginBottom:0, paddingBottom:0 }}>
                  <Icon className="fas fa-circle-question text-blue-500 mr-2"></Icon> FAQs
                </span>
                <button type="button" onClick={addFaq} className="text-blue-600 border border-blue-200 rounded-lg px-3 py-1.5 text-sm hover:bg-blue-50">
                  <Icon className="fas fa-plus mr-1"></Icon>Add FAQ
                </button>
              </div>
              <div className="space-y-4">
                {faq.map((f, i) => (
                  <div key={i} className={i > 0 ? 'border-t border-blue-100 pt-4' : ''}>
                    <div className="flex items-center gap-2 mb-2">
                      <input value={f.question} onChange={e => updateFaq(i, 'question', e.target.value)} className="form-input flex-1" placeholder="Question" />
                      {faq.length > 1 && <button type="button" onClick={() => removeFaq(i)} className="text-red-400 hover:text-red-600 px-2"><Icon className="fas fa-times"></Icon></button>}
                    </div>
                    <textarea value={f.answer} onChange={e => updateFaq(i, 'answer', e.target.value)} rows={2} className="form-input" placeholder="Answer" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ════ RIGHT ════ */}
          <div className="space-y-6">
            <div className="meta-box">
              <h3 className="meta-title">Publish</h3>
              <div className="space-y-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Status:</span>
                  <select value={status} onChange={e => setStatus(e.target.value)}
                    className="font-medium text-blue-600 bg-blue-50 px-3 py-1 rounded-full text-xs border-0 cursor-pointer">
                    {['Draft','Active','Completed','Suspended'].map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <button type="button" onClick={e => handleSubmit(e, status)} disabled={isPending}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-xl flex items-center justify-center gap-2 text-sm font-medium mt-3 transition">
                  <Icon className="fas fa-save"></Icon> {isPending ? 'Saving…' : 'Save Changes'}
                </button>
                <button type="button" onClick={e => handleSubmit(e, 'Draft')} disabled={isPending}
                  className="w-full border border-blue-300 hover:bg-blue-50 py-2.5 rounded-xl flex items-center justify-center gap-2 text-sm font-medium transition">
                  <Icon className="fas fa-file-alt"></Icon> Save as Draft
                </button>
              </div>
            </div>

            <div className="meta-box">
              <h3 className="meta-title">Media &amp; Documents</h3>
              <div className="space-y-5">
                <UploadZone label="Project Thumbnail" name="thumbnail" accept="image/*" defaultUrl={project.thumbnail || ''} />
                <GalleryGrid defaultUrls={project.gallery || []} />
                <div>
                  <label className="block text-xs text-blue-500 mb-1">Project Video (URL)</label>
                  <input name="videoUrl" type="url" defaultValue={project.videoUrl || ''} className="form-input" placeholder="https://youtube.com/…" />
                </div>
                <PDFZone name="pdf" defaultUrl={project.pdf || ''} />
              </div>
            </div>

          </div>
        </div>
      </form>

      <style>{`
        .title-input { width:100%; padding:0.6rem 1rem; border-radius:0.75rem; border:1px solid #d7e6ff; background:white; font-size:1rem; outline:none; transition:border-color 0.15s,box-shadow 0.15s; }
        .title-input:focus { border-color:#3b82f6; box-shadow:0 0 0 3px rgba(59,130,246,0.1); }
      `}</style>
    </>
  );
}





