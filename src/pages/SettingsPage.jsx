import { useState, useRef } from 'react';
import {
  Building2, FileText, FolderOpen, FileType, Tag, Upload as UploadIcon, Pencil,
  Plus, Edit2, Trash2, Save, X, Check, Settings, ChevronRight
} from 'lucide-react';
import clsx from 'clsx';
import useStore from '../store/useStore';
import Modal from '../components/ui/Modal';

const TABS = [
  { key: 'company', label: 'Company Profile', icon: Building2 },
  { key: 'app', label: 'App Name & Icon', icon: Settings },
  { key: 'departments', label: 'Departments', icon: Building2 },
  { key: 'projects', label: 'Projects', icon: FolderOpen },
  { key: 'docTypes', label: 'Document Types', icon: FileType },
  { key: 'tags', label: 'Document Tags', icon: Tag },
  { key: 'upload', label: 'Upload Settings', icon: UploadIcon },
  { key: 'naming', label: 'File Naming', icon: Pencil },
];

function ColorPicker({ value, onChange }) {
  const COLORS = ['#6366f1','#8b5cf6','#ec4899','#3b82f6','#10b981','#f59e0b','#ef4444','#f97316','#06b6d4','#84cc16','#14b8a6','#a78bfa'];
  return (
    <div className="flex flex-wrap gap-2">
      {COLORS.map(c => (
        <button
          key={c}
          onClick={() => onChange(c)}
          className={clsx('w-7 h-7 rounded-lg border-2 transition-all', value === c ? 'border-gray-900 dark:border-white scale-110' : 'border-transparent')}
          style={{ backgroundColor: c }}
          title={c}
        />
      ))}
      <input
        type="color"
        value={value || '#6366f1'}
        onChange={e => onChange(e.target.value)}
        className="w-7 h-7 rounded-lg cursor-pointer border border-gray-200 dark:border-gray-700"
        title="Custom color"
      />
    </div>
  );
}

function MasterList({ items, onAdd, onEdit, onDelete, renderItem, modalContent, emptyItem, title }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState(emptyItem);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const openCreate = () => {
    setEditingItem(null);
    setFormData({ ...emptyItem });
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setFormData({ ...item });
    setModalOpen(true);
  };

  const handleSave = () => {
    if (editingItem) onEdit(editingItem.id, formData);
    else onAdd(formData);
    setModalOpen(false);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-gray-500 dark:text-gray-400">{items.length} {title.toLowerCase()}</p>
        <button onClick={openCreate} className="btn-primary py-1.5 text-sm">
          <Plus size={14} /> Add {title.replace(/s$/, '')}
        </button>
      </div>

      <div className="space-y-2">
        {items.map(item => (
          <div key={item.id} className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/30 group">
            {item.color && (
              <div className="w-3 h-10 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
            )}
            <div className="flex-1 min-w-0">
              {renderItem(item)}
            </div>
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => openEdit(item)} className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 transition-colors">
                <Edit2 size={14} />
              </button>
              <button onClick={() => setDeleteConfirm(item)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors">
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? `Edit ${title.replace(/s$/, '')}` : `Add ${title.replace(/s$/, '')}`}
        size="md"
        footer={
          <>
            <button onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleSave} className="btn-primary"><Save size={14} /> Save</button>
          </>
        }
      >
        {modalContent(formData, setFormData)}
      </Modal>

      <Modal
        open={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        title={`Delete ${title.replace(/s$/, '')}`}
        size="sm"
        footer={
          <>
            <button onClick={() => setDeleteConfirm(null)} className="btn-secondary">Cancel</button>
            <button onClick={() => { onDelete(deleteConfirm.id); setDeleteConfirm(null); }} className="btn-danger"><Trash2 size={14} /> Delete</button>
          </>
        }
      >
        <p className="text-gray-600 dark:text-gray-400">Delete <strong className="text-gray-900 dark:text-gray-100">{deleteConfirm?.name}</strong>? This cannot be undone.</p>
      </Modal>
    </div>
  );
}

export default function SettingsPage() {
  const { settings, updateSettings, departments, projects, docTypes, tags,
    addDepartment, updateDepartment, deleteDepartment,
    addProject, updateProject, deleteProject,
    addDocType, updateDocType, deleteDocType,
    addTag, updateTag, deleteTag,
  } = useStore();

  const [activeTab, setActiveTab] = useState('company');
  const [saved, setSaved] = useState(false);
  const [companyForm, setCompanyForm] = useState({ ...settings });
  const iconInputRef = useRef(null);

  const handleSaveSettings = (updates) => {
    updateSettings(updates || companyForm);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleIconUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      updateSettings({ appIcon: ev.target.result });
    };
    reader.readAsDataURL(file);
  };

  const setCompField = (key, val) => setCompanyForm(p => ({ ...p, [key]: val }));

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">System Settings</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Configure your AI DMS system</p>
      </div>

      <div className="flex gap-6 min-h-[600px]">
        {/* Sidebar */}
        <div className="w-52 flex-shrink-0">
          <nav className="space-y-1">
            {TABS.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={clsx(
                  'w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all text-left',
                  activeTab === key
                    ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                )}
              >
                <Icon size={16} className="flex-shrink-0" />
                {label}
                {activeTab === key && <ChevronRight size={14} className="ml-auto" />}
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1 card p-6">
          {/* Company Profile */}
          {activeTab === 'company' && (
            <div className="space-y-4 max-w-lg">
              <h2 className="font-semibold text-gray-900 dark:text-gray-100 text-lg">Company Profile</h2>
              {[
                { key: 'companyName', label: 'Company Name', placeholder: 'Acme Corporation' },
                { key: 'companyAddress', label: 'Company Address', placeholder: '123 Business Street' },
                { key: 'companyEmail', label: 'Company Email', placeholder: 'info@company.com', type: 'email' },
              ].map(({ key, label, placeholder, type }) => (
                <div key={key}>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">{label}</label>
                  <input
                    type={type || 'text'}
                    value={companyForm[key] || ''}
                    onChange={e => setCompField(key, e.target.value)}
                    className="input-field"
                    placeholder={placeholder}
                  />
                </div>
              ))}
              <button onClick={() => handleSaveSettings(companyForm)} className="btn-primary">
                {saved ? <><Check size={14} /> Saved!</> : <><Save size={14} /> Save Changes</>}
              </button>
            </div>
          )}

          {/* App Name & Icon */}
          {activeTab === 'app' && (
            <div className="space-y-6 max-w-lg">
              <h2 className="font-semibold text-gray-900 dark:text-gray-100 text-lg">App Name & Icon</h2>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Application Name</label>
                <input
                  type="text"
                  value={companyForm.appName || ''}
                  onChange={e => setCompField('appName', e.target.value)}
                  className="input-field"
                  placeholder="AI DMS"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">App Icon</label>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-indigo-600 flex items-center justify-center overflow-hidden border-2 border-gray-200 dark:border-gray-700">
                    {settings.appIcon ? (
                      <img src={settings.appIcon} alt="App icon" className="w-full h-full object-cover" />
                    ) : (
                      <FileText size={28} className="text-white" />
                    )}
                  </div>
                  <div>
                    <input ref={iconInputRef} type="file" accept="image/*" className="hidden" onChange={handleIconUpload} />
                    <button onClick={() => iconInputRef.current?.click()} className="btn-secondary text-sm">
                      <UploadIcon size={14} /> Upload Icon
                    </button>
                    {settings.appIcon && (
                      <button onClick={() => updateSettings({ appIcon: null })} className="ml-2 btn-ghost text-sm text-red-500">
                        <X size={14} /> Remove
                      </button>
                    )}
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">PNG, JPG, SVG. Recommended 64x64px</p>
                  </div>
                </div>
              </div>
              <button onClick={() => handleSaveSettings(companyForm)} className="btn-primary">
                {saved ? <><Check size={14} /> Saved!</> : <><Save size={14} /> Save Changes</>}
              </button>
            </div>
          )}

          {/* Departments */}
          {activeTab === 'departments' && (
            <div>
              <h2 className="font-semibold text-gray-900 dark:text-gray-100 text-lg mb-4">Departments</h2>
              <MasterList
                title="Departments"
                items={departments}
                onAdd={addDepartment}
                onEdit={updateDepartment}
                onDelete={deleteDepartment}
                emptyItem={{ name: '', color: '#6366f1', description: '', aiGuide: '' }}
                renderItem={item => (
                  <div>
                    <p className="font-medium text-gray-900 dark:text-gray-100 text-sm">{item.name}</p>
                    {item.description && <p className="text-xs text-gray-400 dark:text-gray-500 truncate">{item.description}</p>}
                  </div>
                )}
                modalContent={(form, setForm) => (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Department Name *</label>
                      <input type="text" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className="input-field" placeholder="e.g., Engineering" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Color</label>
                      <ColorPicker value={form.color} onChange={c => setForm(p => ({ ...p, color: c }))} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Description</label>
                      <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} className="input-field resize-none" rows={2} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">AI Categorization Guide</label>
                      <p className="text-xs text-gray-400 dark:text-gray-500 mb-1.5">Describe what documents AI should auto-assign to this department</p>
                      <textarea value={form.aiGuide} onChange={e => setForm(p => ({ ...p, aiGuide: e.target.value }))} className="input-field resize-none" rows={3} placeholder="e.g., Documents related to engineering designs, CAD drawings..." />
                    </div>
                  </div>
                )}
              />
            </div>
          )}

          {/* Projects */}
          {activeTab === 'projects' && (
            <div>
              <h2 className="font-semibold text-gray-900 dark:text-gray-100 text-lg mb-4">Projects</h2>
              <MasterList
                title="Projects"
                items={projects}
                onAdd={addProject}
                onEdit={updateProject}
                onDelete={deleteProject}
                emptyItem={{ name: '', color: '#6366f1', description: '', aiGuide: '' }}
                renderItem={item => (
                  <div>
                    <p className="font-medium text-gray-900 dark:text-gray-100 text-sm">{item.name}</p>
                    {item.description && <p className="text-xs text-gray-400 dark:text-gray-500 truncate">{item.description}</p>}
                  </div>
                )}
                modalContent={(form, setForm) => (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Project Name *</label>
                      <input type="text" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className="input-field" placeholder="e.g., Shell Platform A" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Color</label>
                      <ColorPicker value={form.color} onChange={c => setForm(p => ({ ...p, color: c }))} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Project Description</label>
                      <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} className="input-field resize-none" rows={2} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">AI Categorization Guidance</label>
                      <textarea value={form.aiGuide} onChange={e => setForm(p => ({ ...p, aiGuide: e.target.value }))} className="input-field resize-none" rows={3} placeholder="Describe what documents belong to this project..." />
                    </div>
                  </div>
                )}
              />
            </div>
          )}

          {/* Document Types */}
          {activeTab === 'docTypes' && (
            <div>
              <h2 className="font-semibold text-gray-900 dark:text-gray-100 text-lg mb-4">Document Types</h2>
              <MasterList
                title="Document Types"
                items={docTypes}
                onAdd={addDocType}
                onEdit={updateDocType}
                onDelete={deleteDocType}
                emptyItem={{ name: '', color: '#6366f1', description: '', aiGuide: '' }}
                renderItem={item => (
                  <div>
                    <p className="font-medium text-gray-900 dark:text-gray-100 text-sm">{item.name}</p>
                    {item.description && <p className="text-xs text-gray-400 dark:text-gray-500 truncate">{item.description}</p>}
                  </div>
                )}
                modalContent={(form, setForm) => (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Document Type Name *</label>
                      <input type="text" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className="input-field" placeholder="e.g., Drawings" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Color</label>
                      <ColorPicker value={form.color} onChange={c => setForm(p => ({ ...p, color: c }))} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Description</label>
                      <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} className="input-field resize-none" rows={2} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">AI Categorization Guidance</label>
                      <textarea value={form.aiGuide} onChange={e => setForm(p => ({ ...p, aiGuide: e.target.value }))} className="input-field resize-none" rows={3} placeholder="e.g., CAD files, blueprints, technical drawings..." />
                    </div>
                  </div>
                )}
              />
            </div>
          )}

          {/* Tags */}
          {activeTab === 'tags' && (
            <div>
              <h2 className="font-semibold text-gray-900 dark:text-gray-100 text-lg mb-4">Document Tags</h2>
              <MasterList
                title="Tags"
                items={tags}
                onAdd={addTag}
                onEdit={updateTag}
                onDelete={deleteTag}
                emptyItem={{ name: '', color: '#6366f1' }}
                renderItem={item => (
                  <span className="px-2.5 py-1 rounded-full text-xs font-medium border" style={{ backgroundColor: `${item.color}20`, color: item.color, borderColor: `${item.color}40` }}>
                    {item.name}
                  </span>
                )}
                modalContent={(form, setForm) => (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Tag Name *</label>
                      <input type="text" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className="input-field" placeholder="e.g., Urgent" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Color</label>
                      <ColorPicker value={form.color} onChange={c => setForm(p => ({ ...p, color: c }))} />
                    </div>
                    {form.name && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Preview</label>
                        <span className="px-2.5 py-1 rounded-full text-xs font-medium border" style={{ backgroundColor: `${form.color}20`, color: form.color, borderColor: `${form.color}40` }}>
                          {form.name}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              />
            </div>
          )}

          {/* Upload Settings */}
          {activeTab === 'upload' && (
            <div className="space-y-6 max-w-lg">
              <h2 className="font-semibold text-gray-900 dark:text-gray-100 text-lg">Upload Settings</h2>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Max File Size (MB)
                </label>
                <input
                  type="number"
                  value={companyForm.maxFileSize || 50}
                  onChange={e => setCompField('maxFileSize', Number(e.target.value))}
                  className="input-field"
                  min={1}
                  max={500}
                />
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Maximum size per individual file upload</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Allowed File Extensions
                </label>
                <div className="flex flex-wrap gap-2 p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 min-h-[60px]">
                  {(companyForm.allowedExtensions || []).map((ext, i) => (
                    <div key={i} className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 text-xs font-medium">
                      {ext}
                      <button
                        onClick={() => setCompField('allowedExtensions', (companyForm.allowedExtensions || []).filter((_, j) => j !== i))}
                        className="hover:text-red-500 transition-colors ml-0.5"
                      >
                        <X size={10} />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2 mt-2">
                  <input
                    type="text"
                    placeholder="Add extension (e.g., .pdf)"
                    className="input-field"
                    onKeyDown={e => {
                      if (e.key === 'Enter' && e.target.value.trim()) {
                        const ext = e.target.value.trim().startsWith('.') ? e.target.value.trim() : `.${e.target.value.trim()}`;
                        if (!(companyForm.allowedExtensions || []).includes(ext)) {
                          setCompField('allowedExtensions', [...(companyForm.allowedExtensions || []), ext]);
                        }
                        e.target.value = '';
                      }
                    }}
                  />
                </div>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Press Enter to add an extension</p>
              </div>

              <button onClick={() => handleSaveSettings(companyForm)} className="btn-primary">
                {saved ? <><Check size={14} /> Saved!</> : <><Save size={14} /> Save Changes</>}
              </button>
            </div>
          )}

          {/* File Naming */}
          {activeTab === 'naming' && (
            <div className="space-y-6 max-w-lg">
              <h2 className="font-semibold text-gray-900 dark:text-gray-100 text-lg">File Naming Convention</h2>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  AI Naming Format Prompt
                </label>
                <textarea
                  value={companyForm.namingFormat || ''}
                  onChange={e => setCompField('namingFormat', e.target.value)}
                  className="input-field resize-none"
                  rows={5}
                  placeholder="Describe how AI should rename uploaded files..."
                />
                <div className="mt-2 p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900">
                  <p className="text-xs font-medium text-indigo-700 dark:text-indigo-400 mb-1">Available placeholders:</p>
                  <div className="flex flex-wrap gap-1">
                    {['[Project]', '[Department]', '[Document Type]', '[Date]', '[Title]'].map(p => (
                      <span key={p} className="px-2 py-0.5 bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 rounded text-xs font-mono cursor-pointer hover:bg-indigo-200 transition-colors"
                        onClick={() => setCompField('namingFormat', (companyForm.namingFormat || '') + p)}>
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Preview</label>
                <div className="p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 font-mono text-sm text-indigo-600 dark:text-indigo-400">
                  Shell-Engineering-Drawings-PID_Diagram_Rev3.pdf
                </div>
              </div>
              <button onClick={() => handleSaveSettings(companyForm)} className="btn-primary">
                {saved ? <><Check size={14} /> Saved!</> : <><Save size={14} /> Save Changes</>}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
