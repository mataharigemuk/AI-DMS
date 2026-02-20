import { useState, useMemo, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, Filter, Download, Trash2, Eye, CheckSquare, Square, ChevronDown,
  ChevronUp, SlidersHorizontal, FileDown, MoreVertical, Plus, X, ArrowUpDown
} from 'lucide-react';
import clsx from 'clsx';
import useStore from '../store/useStore';
import { formatDate, formatFileSize, exportToExcel, canApprove } from '../utils/helpers';
import { StatusBadge, ColorBadge } from '../components/ui/Badge';
import FileIcon from '../components/ui/FileIcon';
import Modal from '../components/ui/Modal';

const DEFAULT_COLUMNS = [
  { key: 'title', label: 'Title', visible: true, width: 280 },
  { key: 'department', label: 'Department', visible: true, width: 130 },
  { key: 'project', label: 'Project', visible: true, width: 120 },
  { key: 'docType', label: 'Type', visible: true, width: 120 },
  { key: 'status', label: 'Status', visible: true, width: 130 },
  { key: 'tags', label: 'Tags', visible: true, width: 160 },
  { key: 'fileSize', label: 'Size', visible: false, width: 90 },
  { key: 'uploadedAt', label: 'Date', visible: true, width: 110 },
  { key: 'version', label: 'Version', visible: false, width: 80 },
];

const STATUS_OPTIONS = ['', 'draft', 'pending', 'approved', 'rejected'];

export default function DocumentsPage() {
  const navigate = useNavigate();
  const { documents, departments, projects, docTypes, deleteDocument, changeDocumentStatus, currentUser, globalSearchQuery } = useStore();

  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ department: '', project: '', docType: '', status: '' });
  const [showFilters, setShowFilters] = useState(false);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [columns, setColumns] = useState(DEFAULT_COLUMNS);
  const [showColumnConfig, setShowColumnConfig] = useState(false);
  const [sortBy, setSortBy] = useState({ key: 'uploadedAt', dir: 'desc' });
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const effectiveSearch = globalSearchQuery || search;

  const filteredDocs = useMemo(() => {
    let result = [...documents];
    if (effectiveSearch) {
      const q = effectiveSearch.toLowerCase();
      result = result.filter(d =>
        d.title?.toLowerCase().includes(q) ||
        d.department?.toLowerCase().includes(q) ||
        d.project?.toLowerCase().includes(q) ||
        d.docType?.toLowerCase().includes(q) ||
        d.tags?.some(t => t.toLowerCase().includes(q)) ||
        d.summary?.toLowerCase().includes(q)
      );
    }
    if (filters.department) result = result.filter(d => d.department === filters.department);
    if (filters.project) result = result.filter(d => d.project === filters.project);
    if (filters.docType) result = result.filter(d => d.docType === filters.docType);
    if (filters.status) result = result.filter(d => d.status === filters.status);

    result.sort((a, b) => {
      let va = a[sortBy.key], vb = b[sortBy.key];
      if (typeof va === 'string') va = va.toLowerCase();
      if (typeof vb === 'string') vb = vb.toLowerCase();
      if (va < vb) return sortBy.dir === 'asc' ? -1 : 1;
      if (va > vb) return sortBy.dir === 'asc' ? 1 : -1;
      return 0;
    });
    return result;
  }, [documents, effectiveSearch, filters, sortBy]);

  const visibleCols = columns.filter(c => c.visible);
  const allSelected = selectedIds.size === filteredDocs.length && filteredDocs.length > 0;
  const someSelected = selectedIds.size > 0;

  const toggleSelect = (id) => {
    setSelectedIds(prev => {
      const n = new Set(prev);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  };

  const toggleAll = () => {
    if (allSelected) setSelectedIds(new Set());
    else setSelectedIds(new Set(filteredDocs.map(d => d.id)));
  };

  const handleSort = (key) => {
    setSortBy(prev => prev.key === key ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' });
  };

  const handleBatchDelete = () => {
    selectedIds.forEach(id => deleteDocument(id));
    setSelectedIds(new Set());
  };

  const handleExport = () => {
    const docsToExport = someSelected ? filteredDocs.filter(d => selectedIds.has(d.id)) : filteredDocs;
    exportToExcel(docsToExport, visibleCols.filter(c => c.key !== 'tags').map(c => ({ key: c.key, label: c.label })));
  };

  const resetFilters = () => setFilters({ department: '', project: '', docType: '', status: '' });
  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Documents</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{filteredDocs.length} of {documents.length} documents</p>
        </div>
      </div>

      {/* Search & filters bar */}
      <div className="card p-3">
        <div className="flex flex-wrap items-center gap-2">
          {/* Search */}
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 flex-1 min-w-48">
            <Search size={14} className="text-gray-400 flex-shrink-0" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search documents..."
              className="flex-1 bg-transparent text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 outline-none"
            />
            {search && <button onClick={() => setSearch('')} className="text-gray-400 hover:text-gray-600"><X size={12} /></button>}
          </div>

          {/* Filter chips */}
          <select value={filters.department} onChange={e => setFilters(p => ({ ...p, department: e.target.value }))} className="select-field py-2 text-sm w-36">
            <option value="">All Departments</option>
            {departments.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
          </select>

          <select value={filters.project} onChange={e => setFilters(p => ({ ...p, project: e.target.value }))} className="select-field py-2 text-sm w-32">
            <option value="">All Projects</option>
            {projects.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
          </select>

          <select value={filters.docType} onChange={e => setFilters(p => ({ ...p, docType: e.target.value }))} className="select-field py-2 text-sm w-32">
            <option value="">All Types</option>
            {docTypes.map(t => <option key={t.id} value={t.name}>{t.name}</option>)}
          </select>

          <select value={filters.status} onChange={e => setFilters(p => ({ ...p, status: e.target.value }))} className="select-field py-2 text-sm w-36">
            <option value="">All Statuses</option>
            {STATUS_OPTIONS.filter(Boolean).map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
          </select>

          {hasFilters && (
            <button onClick={resetFilters} className="btn-ghost py-2 text-xs text-red-500">
              <X size={12} /> Clear filters
            </button>
          )}

          <div className="ml-auto flex items-center gap-2">
            <button onClick={handleExport} className="btn-secondary py-2 text-sm">
              <FileDown size={14} /> Export
            </button>
            <button onClick={() => setShowColumnConfig(true)} className="btn-secondary py-2 text-sm">
              <SlidersHorizontal size={14} /> Columns
            </button>
          </div>
        </div>
      </div>

      {/* Batch actions */}
      {someSelected && (
        <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 animate-slide-down">
          <span className="text-sm font-medium text-indigo-700 dark:text-indigo-300">{selectedIds.size} selected</span>
          {canApprove(currentUser?.role) && (
            <>
              <button onClick={() => { selectedIds.forEach(id => changeDocumentStatus(id, 'approved')); setSelectedIds(new Set()); }} className="btn-ghost py-1.5 text-xs text-green-600 dark:text-green-400">
                <CheckSquare size={14} /> Approve All
              </button>
            </>
          )}
          <button onClick={() => setDeleteConfirm('batch')} className="btn-ghost py-1.5 text-xs text-red-500">
            <Trash2 size={14} /> Delete
          </button>
          <button onClick={() => setSelectedIds(new Set())} className="btn-ghost py-1.5 text-xs ml-auto">
            <X size={14} /> Deselect
          </button>
        </div>
      )}

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className="table-th w-10 sticky left-0 z-10 bg-gray-50 dark:bg-gray-800/50">
                  <button onClick={toggleAll} className="flex items-center justify-center w-4 h-4 rounded text-gray-400 hover:text-indigo-600 transition-colors">
                    {allSelected ? <CheckSquare size={16} className="text-indigo-600" /> : someSelected ? <Square size={16} className="text-indigo-400" /> : <Square size={16} />}
                  </button>
                </th>
                {visibleCols.map(col => (
                  <th
                    key={col.key}
                    className="table-th cursor-pointer select-none group"
                    style={{ minWidth: col.width }}
                    onClick={() => handleSort(col.key)}
                  >
                    <div className="flex items-center gap-1">
                      {col.label}
                      <ArrowUpDown size={12} className={clsx('opacity-0 group-hover:opacity-60 transition-opacity', sortBy.key === col.key && 'opacity-100 text-indigo-500')} />
                    </div>
                  </th>
                ))}
                <th className="table-th w-20 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredDocs.length === 0 ? (
                <tr>
                  <td colSpan={visibleCols.length + 2} className="text-center py-16 text-gray-400 dark:text-gray-500">
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-12 h-12 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                        <Search size={20} className="text-gray-400" />
                      </div>
                      <p className="font-medium">No documents found</p>
                      <p className="text-xs">Try adjusting your search or filters</p>
                    </div>
                  </td>
                </tr>
              ) : filteredDocs.map(doc => (
                <tr key={doc.id} className={clsx('group hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors', selectedIds.has(doc.id) && 'bg-indigo-50/50 dark:bg-indigo-950/20')}>
                  <td className="table-td sticky left-0 bg-white dark:bg-gray-900 group-hover:bg-gray-50 dark:group-hover:bg-gray-800/50">
                    <button onClick={() => toggleSelect(doc.id)} className="flex items-center justify-center w-4 h-4 rounded text-gray-400 hover:text-indigo-600">
                      {selectedIds.has(doc.id) ? <CheckSquare size={16} className="text-indigo-600" /> : <Square size={16} />}
                    </button>
                  </td>
                  {visibleCols.map(col => (
                    <td key={col.key} className="table-td">
                      {col.key === 'title' ? (
                        <div
                          className="flex items-center gap-2.5 cursor-pointer"
                          onClick={() => navigate(`/documents/${doc.id}`)}
                        >
                          <FileIcon fileType={doc.fileType} fileName={doc.fileName} size={14} className="w-8 h-8 flex-shrink-0" />
                          <div className="min-w-0">
                            <p className="font-medium text-gray-900 dark:text-gray-100 truncate hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">{doc.title}</p>
                            <p className="text-xs text-gray-400 dark:text-gray-500 truncate">{doc.fileName}</p>
                          </div>
                        </div>
                      ) : col.key === 'status' ? (
                        <StatusBadge status={doc.status} />
                      ) : col.key === 'tags' ? (
                        <div className="flex flex-wrap gap-1">
                          {doc.tags?.slice(0, 2).map(t => (
                            <span key={t} className="px-2 py-0.5 rounded-full text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700">{t}</span>
                          ))}
                          {doc.tags?.length > 2 && <span className="text-xs text-gray-400">+{doc.tags.length - 2}</span>}
                        </div>
                      ) : col.key === 'fileSize' ? (
                        formatFileSize(doc.fileSize)
                      ) : col.key === 'uploadedAt' ? (
                        <span className="text-gray-500 dark:text-gray-400">{formatDate(doc.uploadedAt)}</span>
                      ) : col.key === 'department' ? (
                        (() => {
                          const dept = useStore.getState().departments.find(d => d.name === doc.department);
                          return dept ? <ColorBadge label={doc.department} color={dept.color} /> : <span className="text-gray-500">{doc.department}</span>;
                        })()
                      ) : col.key === 'project' ? (
                        (() => {
                          const proj = useStore.getState().projects.find(p => p.name === doc.project);
                          return proj ? <ColorBadge label={doc.project} color={proj.color} /> : <span className="text-gray-500">{doc.project}</span>;
                        })()
                      ) : col.key === 'docType' ? (
                        (() => {
                          const dt = useStore.getState().docTypes.find(t => t.name === doc.docType);
                          return dt ? <ColorBadge label={doc.docType} color={dt.color} /> : <span className="text-gray-500">{doc.docType}</span>;
                        })()
                      ) : (
                        <span className="text-gray-700 dark:text-gray-300">{doc[col.key]}</span>
                      )}
                    </td>
                  ))}
                  <td className="table-td">
                    <div className="flex items-center justify-center gap-1">
                      <button
                        onClick={() => navigate(`/documents/${doc.id}`)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 transition-colors"
                        title="View"
                      >
                        <Eye size={15} />
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(doc.id)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                        title="Delete"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Column configurator modal */}
      <Modal
        open={showColumnConfig}
        onClose={() => setShowColumnConfig(false)}
        title="Configure Columns"
        size="sm"
        footer={<button onClick={() => setShowColumnConfig(false)} className="btn-primary">Done</button>}
      >
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Choose which columns to display and drag to reorder.</p>
        <div className="space-y-2">
          {columns.map((col, idx) => (
            <div key={col.key} className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
              <button
                onClick={() => setColumns(prev => prev.map(c => c.key === col.key ? { ...c, visible: !c.visible } : c))}
                className={clsx('w-5 h-5 rounded border-2 flex items-center justify-center transition-colors flex-shrink-0',
                  col.visible ? 'bg-indigo-600 border-indigo-600' : 'border-gray-300 dark:border-gray-600'
                )}
              >
                {col.visible && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
              </button>
              <span className="text-sm text-gray-700 dark:text-gray-300 flex-1">{col.label}</span>
            </div>
          ))}
        </div>
      </Modal>

      {/* Delete confirm modal */}
      <Modal
        open={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        title="Confirm Delete"
        size="sm"
        footer={
          <>
            <button onClick={() => setDeleteConfirm(null)} className="btn-secondary">Cancel</button>
            <button
              onClick={() => {
                if (deleteConfirm === 'batch') handleBatchDelete();
                else deleteDocument(deleteConfirm);
                setDeleteConfirm(null);
              }}
              className="btn-danger"
            >
              <Trash2 size={14} /> Delete
            </button>
          </>
        }
      >
        <p className="text-gray-600 dark:text-gray-400">
          {deleteConfirm === 'batch'
            ? `Are you sure you want to delete ${selectedIds.size} selected document${selectedIds.size > 1 ? 's' : ''}? This action cannot be undone.`
            : 'Are you sure you want to delete this document? This action cannot be undone.'
          }
        </p>
      </Modal>
    </div>
  );
}
