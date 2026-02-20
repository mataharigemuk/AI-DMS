import { useState, useCallback, useRef } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, X, CheckCircle, AlertCircle, FileText, Loader2, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import clsx from 'clsx';
import useStore from '../../store/useStore';
import { generateId, formatFileSize, simulateAIProcessing, getFileIcon, getFileColor } from '../../utils/helpers';
import FileIcon from '../ui/FileIcon';

export default function UploadModal() {
  const {
    uploadModalOpen, setUploadModalOpen,
    settings, departments, projects, docTypes,
    addDocument, addToUploadQueue, updateUploadItem, removeFromUploadQueue,
    clearCompletedUploads, uploadQueue, currentUser,
  } = useStore();

  const [isDragActive, setIsDragActive] = useState(false);
  const [expandedItems, setExpandedItems] = useState({});

  const processFile = async (file) => {
    // Check file size
    const maxBytes = settings.maxFileSize * 1024 * 1024;
    if (file.size > maxBytes) {
      return { error: `File exceeds ${settings.maxFileSize}MB limit` };
    }

    // Check extension
    const ext = `.${file.name.split('.').pop().toLowerCase()}`;
    const allowed = settings.allowedExtensions.map(e => e.toLowerCase());
    if (!allowed.includes(ext) && !file.type.startsWith('image/')) {
      return { error: `File type ${ext} not allowed` };
    }

    const queueId = generateId('upload');
    addToUploadQueue({
      id: queueId, fileName: file.name, fileSize: file.size, fileType: file.type,
      status: 'uploading', progress: 0, aiResult: null, error: null,
    });

    // Simulate upload progress
    for (let p = 10; p <= 80; p += 10) {
      await new Promise(r => setTimeout(r, 150));
      updateUploadItem(queueId, { progress: p });
    }

    updateUploadItem(queueId, { status: 'processing', progress: 85 });

    try {
      const aiResult = await simulateAIProcessing(file, settings, departments, projects, docTypes);
      updateUploadItem(queueId, { progress: 100, status: 'complete', aiResult });

      // Add to documents store
      const url = URL.createObjectURL(file);
      addDocument({
        ...aiResult,
        originalName: file.name,
        fileType: file.type,
        fileSize: file.size,
        uploadedBy: currentUser?.id,
        url,
      });
    } catch (err) {
      updateUploadItem(queueId, { status: 'error', error: 'AI processing failed', progress: 100 });
    }
  };

  const handleFiles = useCallback(async (files) => {
    const filesToProcess = Array.from(files).slice(0, 20);
    // Start processing concurrently
    filesToProcess.forEach(file => processFile(file));
  }, [settings, departments, projects, docTypes, currentUser]);

  const { getRootProps, getInputProps } = useDropzone({
    onDrop: (acceptedFiles) => { setIsDragActive(false); handleFiles(acceptedFiles); },
    onDragEnter: () => setIsDragActive(true),
    onDragLeave: () => setIsDragActive(false),
    maxFiles: 20,
    noClick: true,
  });

  const fileInputRef = useRef(null);

  if (!uploadModalOpen) return null;

  const activeUploads = uploadQueue.filter(u => u.status === 'uploading' || u.status === 'processing');
  const completedUploads = uploadQueue.filter(u => u.status === 'complete');
  const failedUploads = uploadQueue.filter(u => u.status === 'error');

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
      {/* Backdrop - only close if no active uploads */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={() => activeUploads.length === 0 && setUploadModalOpen(false)}
      />

      <div className="relative z-10 w-full sm:max-w-2xl bg-white dark:bg-gray-900 rounded-t-3xl sm:rounded-3xl shadow-md3-xl border border-gray-100 dark:border-gray-800 animate-slide-up max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center">
              <Upload size={16} className="text-indigo-600 dark:text-indigo-400" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900 dark:text-gray-100">Upload Documents</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">AI will auto-process and categorize your files</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {completedUploads.length > 0 && (
              <button onClick={clearCompletedUploads} className="text-xs text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors">
                Clear done
              </button>
            )}
            <button onClick={() => setUploadModalOpen(false)} className="btn-ghost p-1.5 rounded-lg">
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Upload zone */}
        <div className="p-6 flex-1 overflow-y-auto custom-scroll">
          <div
            {...getRootProps()}
            className={clsx(
              'border-2 border-dashed rounded-2xl p-8 text-center transition-all duration-150 cursor-pointer mb-4',
              isDragActive
                ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/30'
                : 'border-gray-200 dark:border-gray-700 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-gray-50 dark:hover:bg-gray-800/50'
            )}
            onClick={() => fileInputRef.current?.click()}
          >
            <input {...getInputProps()} ref={fileInputRef} />
            <div className={clsx('w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3 transition-colors', isDragActive ? 'bg-indigo-100 dark:bg-indigo-900' : 'bg-gray-100 dark:bg-gray-800')}>
              <Upload size={22} className={isDragActive ? 'text-indigo-600' : 'text-gray-400'} />
            </div>
            <p className="font-medium text-gray-700 dark:text-gray-300 mb-1">
              {isDragActive ? 'Drop files here' : 'Click to browse or drag & drop'}
            </p>
            <p className="text-sm text-gray-400 dark:text-gray-500">
              Up to 20 files &bull; Max {settings.maxFileSize}MB each
            </p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
              {settings.allowedExtensions.join(', ')}
            </p>
          </div>

          {/* Upload queue */}
          {uploadQueue.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {activeUploads.length > 0 ? `Processing ${activeUploads.length} file${activeUploads.length > 1 ? 's' : ''}...` : `${completedUploads.length} file${completedUploads.length > 1 ? 's' : ''} ready`}
                </p>
                <div className="flex items-center gap-3 text-xs text-gray-500">
                  {completedUploads.length > 0 && <span className="text-green-600 dark:text-green-400 font-medium">{completedUploads.length} done</span>}
                  {failedUploads.length > 0 && <span className="text-red-600 dark:text-red-400 font-medium">{failedUploads.length} failed</span>}
                </div>
              </div>

              {uploadQueue.map((item) => (
                <UploadQueueItem
                  key={item.id}
                  item={item}
                  expanded={expandedItems[item.id]}
                  onToggle={() => setExpandedItems(prev => ({ ...prev, [item.id]: !prev[item.id] }))}
                  onRemove={() => removeFromUploadQueue(item.id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function UploadQueueItem({ item, expanded, onToggle, onRemove }) {
  const isActive = item.status === 'uploading' || item.status === 'processing';
  const isDone = item.status === 'complete';
  const isError = item.status === 'error';

  return (
    <div className={clsx(
      'rounded-xl border transition-all duration-150',
      isDone ? 'border-green-200 dark:border-green-800 bg-green-50/50 dark:bg-green-950/20' :
      isError ? 'border-red-200 dark:border-red-800 bg-red-50/50 dark:bg-red-950/20' :
      'border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50'
    )}>
      <div className="flex items-center gap-3 p-3">
        <FileIcon fileType={item.fileType} fileName={item.fileName} size={14} className="w-8 h-8" />

        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
            {item.aiResult?.fileName || item.fileName}
          </p>
          <div className="flex items-center gap-2 mt-0.5">
            {isActive && (
              <p className="text-xs text-indigo-600 dark:text-indigo-400 flex items-center gap-1">
                {item.status === 'uploading' ? (
                  <><Loader2 size={10} className="animate-spin" /> Uploading...</>
                ) : (
                  <><Sparkles size={10} className="animate-pulse" /> AI Processing...</>
                )}
              </p>
            )}
            {isDone && (
              <p className="text-xs text-green-600 dark:text-green-400 flex items-center gap-1">
                <CheckCircle size={10} /> Processed
              </p>
            )}
            {isError && (
              <p className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
                <AlertCircle size={10} /> {item.error}
              </p>
            )}
          </div>

          {isActive && (
            <div className="mt-1.5 h-1 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <div
                className={clsx('h-full rounded-full transition-all duration-500', item.status === 'processing' ? 'progress-shimmer' : 'bg-indigo-500')}
                style={{ width: `${item.progress}%` }}
              />
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 flex-shrink-0">
          {isDone && (
            <button onClick={onToggle} className="btn-ghost p-1.5 rounded-lg text-xs" title="View AI result">
              {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
          )}
          {!isActive && (
            <button onClick={onRemove} className="btn-ghost p-1.5 rounded-lg text-gray-400 hover:text-red-500">
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* AI result details */}
      {isDone && expanded && item.aiResult && (
        <div className="px-3 pb-3 border-t border-green-200/50 dark:border-green-800/50 mt-1 pt-2">
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div><span className="text-gray-500">Title:</span> <span className="font-medium text-gray-800 dark:text-gray-200">{item.aiResult.title}</span></div>
            <div><span className="text-gray-500">Dept:</span> <span className="font-medium text-gray-800 dark:text-gray-200">{item.aiResult.department}</span></div>
            <div><span className="text-gray-500">Project:</span> <span className="font-medium text-gray-800 dark:text-gray-200">{item.aiResult.project}</span></div>
            <div><span className="text-gray-500">Type:</span> <span className="font-medium text-gray-800 dark:text-gray-200">{item.aiResult.docType}</span></div>
            {item.aiResult.tags?.length > 0 && (
              <div className="col-span-2 flex items-center gap-1">
                <span className="text-gray-500">Tags:</span>
                {item.aiResult.tags.map(t => (
                  <span key={t} className="px-1.5 py-0.5 bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 rounded-md text-xs">{t}</span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
