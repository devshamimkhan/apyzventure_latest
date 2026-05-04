'use client';
import Icon from '@/components/Icon';

import { useEffect, useMemo, useState } from 'react';
import { uploadFiles, uploaderFetch } from '@/lib/api/uploader-client';
import toast from 'react-hot-toast';

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function previewNode(item) {
  if (!item) return null;
  if (item.mediaType === 'image') {
    return <img src={item.url} alt={item.originalName} className="h-full w-full object-cover" />;
  }
  if (item.mediaType === 'video') {
    return (
      <video className="h-full w-full object-cover" controls preload="metadata">
        <source src={item.url} type={item.mimeType} />
      </video>
    );
  }
  return (
    <div className="h-full w-full flex items-center justify-center bg-red-50 text-red-500">
      <Icon className="fas fa-file-pdf text-5xl"></Icon>
    </div>
  );
}

function mediaConfig(mediaType) {
  if (mediaType === 'pdf') {
    return { label: 'PDF', plural: 'PDFs', accept: '.pdf', icon: 'fa-file-pdf' };
  }
  if (mediaType === 'video') {
    return { label: 'Video', plural: 'Videos', accept: '.mp4,.mov', icon: 'fa-film' };
  }
  return { label: 'Image', plural: 'Images', accept: '.jpg,.jpeg,.png,.webp', icon: 'fa-image' };
}

export default function MediaPickerModal({ open, onClose, onSelect, currentUrl = '', mediaType = 'image' }) {
  const cfg = mediaConfig(mediaType);
  const [tab, setTab] = useState('library');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState('');
  const [month, setMonth] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  const selectedItem = useMemo(
    () => items.find((item) => item.id === selectedId) || null,
    [items, selectedId]
  );

  async function loadMedia() {
    setLoading(true);
    try {
      const params = new URLSearchParams({ 
        type: mediaType, 
        page: '1', 
        limit: '80' 
      });
      if (search.trim()) params.set('search', search.trim());
      if (month) params.set('month', month);
      
      const res = await uploaderFetch(`/api/media?${params.toString()}`, { 
        method: 'GET' 
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to load media');
      
      setItems(data.items || []);
      if (currentUrl && !selectedId) {
        const found = (data.items || []).find((item) => item.url === currentUrl);
        if (found) setSelectedId(found.id);
      }
    } catch (error) {
      toast.error(error.message || 'Failed to load media');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!open) return;
    setTab('library');
    setSelectedId(null);
    loadMedia();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, mediaType]);

  useEffect(() => {
    if (!open || tab !== 'library') return;
    const t = setTimeout(() => loadMedia(), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, month]);

  async function handleUploadFiles(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    
    setUploading(true);
    try {
      const uploaded = await uploadFiles(files);
      setTab('library');
      await loadMedia();
      if (uploaded.length) {
        setSelectedId(uploaded[0].id);
        toast.success(`${uploaded.length} file(s) uploaded successfully`);
      }
    } catch (error) {
      toast.error(error.message || 'Upload failed');
    } finally {
      setUploading(false);
      setDragActive(false);
    }
  }

  function handleDrag(e) {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }

  function handleDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleUploadFiles(e.dataTransfer.files);
    }
  }

  if (!open) return null;

  return (
    <>
      <div 
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200"
        onClick={onClose}
      >
        <div 
          className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-300"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-lg">
                <Icon className="fas fa-images text-lg"></Icon>
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">Media Library</h3>
                <p className="text-sm text-gray-500">Choose or upload an image for your content</p>
              </div>
            </div>
            <button 
              type="button" 
              onClick={onClose} 
              className="h-10 w-10 rounded-lg hover:bg-gray-100 flex items-center justify-center text-gray-500 hover:text-gray-700 transition-colors"
            >
              <Icon className="fas fa-times text-xl"></Icon>
            </button>
          </div>

          {/* Tabs */}
          <div className="border-b border-gray-100 px-6">
            <div className="flex gap-2 overflow-x-auto">
              <button
                type="button"
                onClick={() => setTab('library')}
                className={`relative inline-flex min-h-[56px] items-center gap-2 border-b-2 px-4 text-sm font-semibold transition-colors ${
                  tab === 'library' 
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <Icon className="fas fa-book-open text-sm"></Icon>
                Media Library
              </button>
              <button
                type="button"
                onClick={() => setTab('upload')}
                className={`relative inline-flex min-h-[56px] items-center gap-2 border-b-2 px-4 text-sm font-semibold transition-colors ${
                  tab === 'upload' 
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <Icon className="fas fa-cloud-upload-alt text-sm"></Icon>
                Upload Files
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-auto">
            {tab === 'upload' ? (
              <div className="p-6">
                <div
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  className={`relative overflow-hidden rounded-2xl border-2 border-dashed transition-all duration-200 ${
                    dragActive 
                      ? 'border-blue-400 bg-blue-50/80 shadow-lg shadow-blue-100' 
                      : 'border-gray-200 bg-white hover:border-blue-300 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="file"
                    accept={cfg.accept}
                    multiple
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    onChange={(e) => {
                      handleUploadFiles(e.target.files);
                      e.target.value = '';
                    }}
                  />
                  <div className="flex min-h-[160px] flex-col items-center justify-center px-8 py-8 text-center">
                    <div
                      className={`mb-6 flex h-10 w-10 items-center justify-center transition-transform duration-200 ${
                        dragActive
                          ? 'scale-110 text-blue-600'
                          : 'text-slate-300'
                      }`}
                    >
                      <Icon className={`fas ${
                        uploading ? 'fa-spinner fa-spin' : dragActive ? 'fa-cloud-upload-alt' : 'fa-cloud-upload-alt'
                      } text-5xl`}></Icon>
                    </div>
                    <p className="mb-2 text-lg font-semibold tracking-[-0.03em] text-slate-700">
                      {uploading ? 'Uploading...' : dragActive ? 'Drop files here' : 'Drag & drop files here'}
                    </p>
                    <p className="mb-5 text-lg text-slate-500">
                      or <span className="font-semibold text-blue-600">browse files</span>
                    </p>
                    <p className="text-sm text-slate-400">
                      Supported formats: {cfg.accept.replaceAll('.', '').toUpperCase().replaceAll(',', ', ')} (Max: 50MB each)
                    </p>
                  </div>
                </div>

                {uploading && (
                  <div className="mt-4">
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full animate-pulse" 
                             style={{ width: '60%' }}></div>
                      </div>
                      <span className="text-sm text-gray-600">Uploading...</span>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] divide-y lg:divide-y-0 lg:divide-x divide-gray-100">
                {/* Library Grid */}
                <div className="p-6">
                  {/* Filters */}
                  <div className="flex flex-col sm:flex-row gap-3 mb-6">
                    <div className="relative flex-1">
                      <Icon className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></Icon>
                      <input 
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all text-sm"
                        placeholder={`Search ${cfg.plural.toLowerCase()}...`} 
                        value={search} 
                        onChange={(e) => setSearch(e.target.value)} 
                      />
                    </div>
                    <div className="relative w-full sm:w-40">
                      <Icon className="fas fa-calendar absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></Icon>
                      <input 
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all text-sm" 
                        type="month" 
                        value={month} 
                        onChange={(e) => setMonth(e.target.value)} 
                      />
                    </div>
                  </div>

                  {/* Grid */}
                  {loading ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                      {Array.from({ length: 15 }).map((_, i) => (
                        <div key={i} className="animate-pulse">
                          <div className="aspect-square rounded-xl bg-gray-100"></div>
                          <div className="h-4 bg-gray-100 rounded mt-2 w-3/4"></div>
                        </div>
                      ))}
                    </div>
                  ) : items.length === 0 ? (
                    <div className="text-center py-16">
                      <div className="h-20 w-20 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                        <Icon className="fas fa-images text-3xl text-gray-400"></Icon>
                      </div>
                      <p className="text-gray-600 font-medium mb-1">No {cfg.plural.toLowerCase()} found</p>
                      <p className="text-sm text-gray-400">Try adjusting your search or upload new {cfg.plural.toLowerCase()}</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 max-h-[400px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent">
                      {items.map((item) => {
                        const selected = item.id === selectedId;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setSelectedId(item.id)}
                            className={`group relative aspect-square rounded-xl overflow-hidden border-2 transition-all ${
                              selected 
                                ? 'border-blue-500 shadow-lg shadow-blue-100 scale-[1.02]' 
                                : 'border-transparent hover:border-gray-200 hover:shadow-md'
                            }`}
                          >
                            <div className="h-full w-full transition-transform group-hover:scale-110">
                              {previewNode(item)}
                            </div>
                            
                            {/* Overlay */}
                            <div className={`absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity ${
                              selected ? 'opacity-100' : ''
                            }`}>
                              <div className="absolute bottom-2 left-2 right-2">
                                <p className="text-xs text-white truncate">{item.originalName}</p>
                              </div>
                            </div>

                            {/* Selected Check */}
                            {selected && (
                              <span className="absolute top-2 right-2 h-6 w-6 rounded-lg bg-blue-500 text-white flex items-center justify-center text-xs shadow-lg">
                                <Icon className="fas fa-check"></Icon>
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Details Panel */}
                <div className="p-6 bg-gray-50/50">
                  <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">
                    Selected {cfg.label}
                  </h4>
                  
                  {selectedItem ? (
                    <div className="space-y-4">
                      <div className="aspect-video rounded-xl overflow-hidden border border-gray-200 bg-white shadow-sm">
                        {previewNode(selectedItem)}
                      </div>
                      
                      <div className="space-y-3">
                        <div>
                          <p className="text-sm font-medium text-gray-700 mb-1 truncate">
                            {selectedItem.originalName}
                          </p>
                          <div className="flex items-center gap-2 text-xs text-gray-500">
                            <span>{new Date(selectedItem.uploadedAt).toLocaleDateString()}</span>
                            <span>•</span>
                            <span>{formatBytes(selectedItem.size)}</span>
                          </div>
                        </div>

                        <div className="bg-white rounded-lg p-3 border border-gray-100">
                          <p className="text-xs font-medium text-gray-400 mb-1">URL</p>
                          <p className="text-xs text-gray-600 break-all">{selectedItem.url}</p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <div className="h-16 w-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
                        <Icon className="fas fa-image text-2xl text-gray-300"></Icon>
                      </div>
                      <p className="text-sm text-gray-500">No {cfg.label.toLowerCase()} selected</p>
                      <p className="text-xs text-gray-400 mt-1">Click on a {cfg.label.toLowerCase()} to view details</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/50 flex items-center justify-between">
            <button 
              type="button" 
              onClick={onClose} 
              className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              className={`px-6 py-2.5 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${
                selectedItem
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-200 hover:shadow-xl hover:scale-105'
                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'
              }`}
              disabled={!selectedItem}
              onClick={() => {
                if (!selectedItem) return;
                onSelect(selectedItem);
                onClose();
              }}
            >
              <Icon className="fas fa-check-circle"></Icon>
              Add {cfg.label}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}





