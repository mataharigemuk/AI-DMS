import { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Download, MessageSquare, Send, CheckCircle, XCircle, Clock,
  Edit2, Save, X, Tag, Building2, FolderOpen, FileType, Sparkles, AtSign,
  ThumbsUp, ThumbsDown, RotateCcw, Info
} from 'lucide-react';
import clsx from 'clsx';
import useStore from '../store/useStore';
import { formatDateTime, timeAgo, canApprove, getRoleLabel } from '../utils/helpers';
import { StatusBadge, ColorBadge } from '../components/ui/Badge';
import FileIcon from '../components/ui/FileIcon';
import Avatar from '../components/ui/Avatar';

export default function DocumentViewPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { documents, departments, projects, docTypes, tags, updateDocument, changeDocumentStatus, addComment, currentUser, users } = useStore();

  const doc = documents.find(d => d.id === id);
  const [tab, setTab] = useState('details');
  const [chatMessages, setChatMessages] = useState([
    { role: 'assistant', content: `Hello! I've analyzed "${doc?.title || 'this document'}". What would you like to know about it?` }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [comment, setComment] = useState('');
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState(null);
  const [approvalReason, setApprovalReason] = useState('');
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [approvalAction, setApprovalAction] = useState(null);
  const chatEndRef = useRef(null);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [chatMessages]);

  if (!doc) return (
    <div className="flex flex-col items-center justify-center min-h-64 gap-4">
      <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
        <FileType size={24} className="text-gray-400" />
      </div>
      <p className="text-gray-500 dark:text-gray-400">Document not found</p>
      <button onClick={() => navigate('/documents')} className="btn-primary">Back to Documents</button>
    </div>
  );

  const dept = departments.find(d => d.name === doc.department);
  const proj = projects.find(p => p.name === doc.project);
  const dt = docTypes.find(t => t.name === doc.docType);
  const uploadedBy = users.find(u => u.id === doc.uploadedBy);
  const approvedByUser = users.find(u => u.id === doc.approvedBy);

  const startEdit = () => {
    setEditData({ title: doc.title, department: doc.department, project: doc.project, docType: doc.docType, tags: [...(doc.tags || [])], summary: doc.summary });
    setEditing(true);
  };

  const saveEdit = () => {
    updateDocument(id, editData);
    setEditing(false);
  };

  const sendChat = async () => {
    if (!chatInput.trim()) return;
    const userMsg = { role: 'user', content: chatInput };
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');
    setChatLoading(true);

    await new Promise(r => setTimeout(r, 1000 + Math.random() * 1000));

    const q = chatInput.toLowerCase();
    let response = '';
    if (q.includes('summary') || q.includes('about') || q.includes('what')) {
      response = `Based on my analysis of "${doc.title}":\n\n${doc.summary}\n\nThis is a ${doc.docType} document from the ${doc.department} department, associated with the ${doc.project} project.`;
    } else if (q.includes('status') || q.includes('approval')) {
      response = `The current status of this document is **${doc.status.toUpperCase()}**. ${doc.approvedBy ? `It was approved by ${approvedByUser?.name || 'a manager'}.` : 'It is awaiting approval.'}`;
    } else if (q.includes('department') || q.includes('team')) {
      response = `This document belongs to the **${doc.department}** department. The department is responsible for managing and reviewing documents of this type.`;
    } else if (q.includes('version')) {
      response = `This document is currently at version **${doc.version || '1.0'}**. It was last updated on ${formatDateTime(doc.updatedAt)}.`;
    } else if (q.includes('tag') || q.includes('categor')) {
      response = `This document has been tagged with: ${doc.tags?.join(', ') || 'No tags assigned'}. These tags help with document discovery and categorization.`;
    } else {
      const responses = [
        `I've reviewed the document "${doc.title}". Based on the content, this appears to be a ${doc.docType} document covering key information related to the ${doc.project} project. Is there something specific you'd like to know?`,
        `The document contains information relevant to ${doc.department}. The summary indicates: "${doc.summary?.slice(0, 150)}..." Would you like me to elaborate on any specific aspect?`,
        `Based on my analysis, this ${doc.docType} is categorized under ${doc.department} for the ${doc.project} project. The document is currently in ${doc.status} status. What else can I help you with?`,
      ];
      response = responses[Math.floor(Math.random() * responses.length)];
    }

    setChatMessages(prev => [...prev, { role: 'assistant', content: response }]);
    setChatLoading(false);
  };

  const handleApproval = (action) => {
    setApprovalAction(action);
    setShowApprovalModal(true);
  };

  const confirmApproval = () => {
    changeDocumentStatus(id, approvalAction, approvalReason);
    setShowApprovalModal(false);
    setApprovalReason('');
  };

  const submitComment = () => {
    if (!comment.trim()) return;
    addComment(id, comment);
    setComment('');
  };

  const handleDownload = () => {
    if (doc.url) {
      const a = document.createElement('a');
      a.href = doc.url;
      a.download = doc.fileName || doc.title;
      a.click();
    } else {
      alert('File not available for download in demo mode.');
    }
  };

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex items-start gap-4 mb-6">
        <button onClick={() => navigate('/documents')} className="btn-ghost p-2 rounded-xl mt-0.5 flex-shrink-0">
          <ArrowLeft size={18} />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-start gap-3 flex-wrap">
            <FileIcon fileType={doc.fileType} fileName={doc.fileName} size={20} className="w-10 h-10 mt-0.5 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              {editing ? (
                <input
                  value={editData.title}
                  onChange={e => setEditData(p => ({ ...p, title: e.target.value }))}
                  className="input-field text-xl font-bold mb-1"
                />
              ) : (
                <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100 break-words">{doc.title}</h1>
              )}
              <div className="flex items-center flex-wrap gap-2 mt-1">
                <StatusBadge status={doc.status} />
                {dept && <ColorBadge label={doc.department} color={dept.color} />}
                {proj && <ColorBadge label={doc.project} color={proj.color} />}
                {dt && <ColorBadge label={doc.docType} color={dt.color} />}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          {editing ? (
            <>
              <button onClick={() => setEditing(false)} className="btn-secondary"><X size={14} /> Cancel</button>
              <button onClick={saveEdit} className="btn-primary"><Save size={14} /> Save</button>
            </>
          ) : (
            <>
              <button onClick={startEdit} className="btn-secondary"><Edit2 size={14} /> Edit</button>
              <button onClick={handleDownload} className="btn-primary"><Download size={14} /> Download</button>
            </>
          )}
        </div>
      </div>

      {/* Approval actions (for managers/admins) */}
      {canApprove(currentUser?.role) && doc.status === 'pending' && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 mb-6">
          <Clock size={16} className="text-amber-500 flex-shrink-0" />
          <p className="text-sm text-amber-700 dark:text-amber-400 flex-1">This document is awaiting your approval.</p>
          <button onClick={() => handleApproval('rejected')} className="btn-secondary py-1.5 text-sm text-red-600 dark:text-red-400 border-red-200 dark:border-red-800">
            <XCircle size={14} /> Reject
          </button>
          <button onClick={() => handleApproval('approved')} className="btn-primary py-1.5 text-sm bg-green-600 hover:bg-green-700">
            <CheckCircle size={14} /> Approve
          </button>
        </div>
      )}

      {/* Staff submit for approval */}
      {currentUser?.role === 'staff' && doc.status === 'draft' && doc.uploadedBy === currentUser?.id && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 mb-6">
          <Info size={16} className="text-blue-500 flex-shrink-0" />
          <p className="text-sm text-blue-700 dark:text-blue-400 flex-1">Ready for review? Submit for approval.</p>
          <button onClick={() => changeDocumentStatus(id, 'pending')} className="btn-primary py-1.5 text-sm">
            Submit for Approval
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="xl:col-span-2 space-y-4">
          {/* Tabs */}
          <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
            {[
              { key: 'details', label: 'Details', icon: Info },
              { key: 'chat', label: 'Chat with AI', icon: Sparkles },
              { key: 'comments', label: `Comments (${doc.comments?.length || 0})`, icon: MessageSquare },
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={clsx(
                  'flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all',
                  tab === key
                    ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 shadow-md3'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                )}
              >
                <Icon size={14} /> {label}
              </button>
            ))}
          </div>

          {/* Details tab */}
          {tab === 'details' && (
            <div className="card p-6 space-y-4">
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2 flex items-center gap-2">
                  <Sparkles size={16} className="text-indigo-500" /> AI Summary
                </h3>
                {editing ? (
                  <textarea
                    value={editData.summary}
                    onChange={e => setEditData(p => ({ ...p, summary: e.target.value }))}
                    className="input-field min-h-[100px] resize-none"
                    rows={4}
                  />
                ) : (
                  <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900 rounded-xl p-4">
                    {doc.summary || 'No summary available.'}
                  </p>
                )}
              </div>

              {editing && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Department</label>
                    <select value={editData.department} onChange={e => setEditData(p => ({ ...p, department: e.target.value }))} className="select-field">
                      {departments.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Project</label>
                    <select value={editData.project} onChange={e => setEditData(p => ({ ...p, project: e.target.value }))} className="select-field">
                      {projects.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Document Type</label>
                    <select value={editData.docType} onChange={e => setEditData(p => ({ ...p, docType: e.target.value }))} className="select-field">
                      {docTypes.map(t => <option key={t.id} value={t.name}>{t.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tags</label>
                    <div className="flex flex-wrap gap-1.5">
                      {tags.map(t => (
                        <button
                          key={t.id}
                          onClick={() => setEditData(p => ({
                            ...p,
                            tags: p.tags.includes(t.name) ? p.tags.filter(tag => tag !== t.name) : [...p.tags, t.name]
                          }))}
                          className={clsx(
                            'px-2.5 py-1 rounded-full text-xs font-medium border transition-all',
                            editData.tags.includes(t.name)
                              ? 'border-current text-white'
                              : 'border-gray-200 dark:border-gray-700 text-gray-500 hover:border-gray-300'
                          )}
                          style={editData.tags.includes(t.name) ? { backgroundColor: t.color, borderColor: t.color } : {}}
                        >
                          {t.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {!editing && doc.tags?.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-1.5"><Tag size={14} /> Tags</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {doc.tags.map(t => {
                      const tagData = tags.find(tag => tag.name === t);
                      return <span key={t} className="px-2.5 py-1 rounded-full text-xs font-medium border" style={{ backgroundColor: `${tagData?.color || '#6366f1'}20`, color: tagData?.color || '#6366f1', borderColor: `${tagData?.color || '#6366f1'}40` }}>{t}</span>;
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* AI Chat tab */}
          {tab === 'chat' && (
            <div className="card flex flex-col" style={{ height: '450px' }}>
              <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-100 dark:border-gray-800">
                <div className="w-7 h-7 rounded-lg bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center">
                  <Sparkles size={14} className="text-indigo-600 dark:text-indigo-400" />
                </div>
                <p className="font-medium text-sm text-gray-900 dark:text-gray-100">Document AI Assistant</p>
                <span className="ml-auto text-xs text-green-500 flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />Online</span>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scroll">
                {chatMessages.map((msg, i) => (
                  <div key={i} className={clsx('flex', msg.role === 'user' ? 'justify-end' : 'justify-start')}>
                    {msg.role === 'assistant' && (
                      <div className="w-6 h-6 rounded-lg bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center mr-2 mt-1 flex-shrink-0">
                        <Sparkles size={12} className="text-indigo-600" />
                      </div>
                    )}
                    <div className={clsx(
                      'max-w-[80%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed',
                      msg.role === 'user'
                        ? 'bg-indigo-600 text-white rounded-tr-sm'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-tl-sm'
                    )}>
                      {msg.content.split('\n').map((line, j) => (
                        <p key={j} className={j > 0 ? 'mt-1' : ''}>{line}</p>
                      ))}
                    </div>
                  </div>
                ))}
                {chatLoading && (
                  <div className="flex justify-start">
                    <div className="w-6 h-6 rounded-lg bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center mr-2 mt-1 flex-shrink-0">
                      <Sparkles size={12} className="text-indigo-600" />
                    </div>
                    <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1">
                      {[0,1,2].map(i => <span key={i} className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />)}
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>
              <div className="p-3 border-t border-gray-100 dark:border-gray-800">
                <div className="flex gap-2">
                  <input
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendChat()}
                    placeholder="Ask anything about this document..."
                    className="input-field py-2 flex-1"
                    disabled={chatLoading}
                  />
                  <button onClick={sendChat} disabled={!chatInput.trim() || chatLoading} className="btn-primary py-2 px-3">
                    <Send size={14} />
                  </button>
                </div>
                <div className="flex gap-2 mt-2 flex-wrap">
                  {['Summarize this', 'What is the status?', 'Which department?', 'What version?'].map(q => (
                    <button key={q} onClick={() => { setChatInput(q); }} className="px-2.5 py-1 rounded-full text-xs bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 transition-colors border border-indigo-100 dark:border-indigo-900">
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Comments tab */}
          {tab === 'comments' && (
            <div className="card p-4 space-y-4">
              <div className="flex gap-3">
                <Avatar user={currentUser} size="sm" className="flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <textarea
                    value={comment}
                    onChange={e => setComment(e.target.value)}
                    placeholder="Add a comment... Use @name to mention someone"
                    className="input-field resize-none"
                    rows={3}
                  />
                  <div className="flex justify-end mt-2">
                    <button onClick={submitComment} disabled={!comment.trim()} className="btn-primary py-1.5 text-sm">
                      <Send size={13} /> Comment
                    </button>
                  </div>
                </div>
              </div>

              {doc.comments?.length === 0 && (
                <div className="text-center py-8 text-gray-400 dark:text-gray-500">
                  <MessageSquare size={24} className="mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No comments yet. Start the conversation!</p>
                </div>
              )}

              <div className="space-y-3">
                {doc.comments?.map(c => {
                  const commenter = users.find(u => u.id === c.userId);
                  return (
                    <div key={c.id} className="flex gap-3">
                      <Avatar user={commenter || { name: c.userName }} size="sm" className="flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <div className="bg-gray-50 dark:bg-gray-800/50 rounded-2xl px-4 py-3">
                          <p className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">{c.userName}</p>
                          <p className="text-sm text-gray-700 dark:text-gray-300">{c.content}</p>
                        </div>
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 ml-1">{timeAgo(c.timestamp)}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar info */}
        <div className="space-y-4">
          <div className="card p-4 space-y-3">
            <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-sm">Document Information</h3>
            {[
              { label: 'File Name', value: doc.fileName },
              { label: 'Version', value: doc.version || '1.0' },
              { label: 'Uploaded By', value: uploadedBy?.name || doc.uploadedBy },
              { label: 'Upload Date', value: formatDateTime(doc.uploadedAt) },
              { label: 'Last Updated', value: formatDateTime(doc.updatedAt) },
              { label: 'Approved By', value: approvedByUser?.name || (doc.approvedBy ? 'Unknown' : '-') },
            ].map(({ label, value }) => (
              <div key={label} className="flex flex-col gap-0.5">
                <span className="text-xs text-gray-400 dark:text-gray-500 font-medium uppercase tracking-wide">{label}</span>
                <span className="text-sm text-gray-700 dark:text-gray-300">{value}</span>
              </div>
            ))}
          </div>

          <div className="card p-4">
            <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-sm mb-3">Classification</h3>
            <div className="space-y-2">
              {dept && (
                <div className="flex items-center gap-2">
                  <Building2 size={13} className="text-gray-400" />
                  <ColorBadge label={doc.department} color={dept.color} />
                </div>
              )}
              {proj && (
                <div className="flex items-center gap-2">
                  <FolderOpen size={13} className="text-gray-400" />
                  <ColorBadge label={doc.project} color={proj.color} />
                </div>
              )}
              {dt && (
                <div className="flex items-center gap-2">
                  <FileType size={13} className="text-gray-400" />
                  <ColorBadge label={doc.docType} color={dt.color} />
                </div>
              )}
            </div>
          </div>

          {canApprove(currentUser?.role) && doc.status !== 'pending' && (
            <div className="card p-4">
              <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-sm mb-3">Approval Actions</h3>
              <div className="space-y-2">
                {doc.status !== 'approved' && (
                  <button onClick={() => handleApproval('approved')} className="w-full btn-ghost py-2 text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-950/30 justify-center">
                    <CheckCircle size={14} /> Approve Document
                  </button>
                )}
                {doc.status !== 'rejected' && (
                  <button onClick={() => handleApproval('rejected')} className="w-full btn-ghost py-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 justify-center">
                    <XCircle size={14} /> Reject Document
                  </button>
                )}
                {doc.status !== 'draft' && (
                  <button onClick={() => changeDocumentStatus(id, 'draft')} className="w-full btn-ghost py-2 justify-center text-gray-500">
                    <RotateCcw size={14} /> Revert to Draft
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Approval confirmation modal */}
      {showApprovalModal && (
        <div className="modal-overlay">
          <div className="modal-content max-w-md">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800">
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                {approvalAction === 'approved' ? 'Approve Document' : 'Reject Document'}
              </h3>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {approvalAction === 'approved'
                  ? 'You are about to approve this document. It will be accessible to all relevant users.'
                  : 'You are about to reject this document. Please provide a reason below.'
                }
              </p>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  {approvalAction === 'approved' ? 'Remarks (optional)' : 'Rejection Reason'}
                </label>
                <textarea
                  value={approvalReason}
                  onChange={e => setApprovalReason(e.target.value)}
                  className="input-field resize-none"
                  rows={3}
                  placeholder={approvalAction === 'approved' ? 'Add any remarks...' : 'Please provide rejection reason...'}
                />
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-3">
              <button onClick={() => setShowApprovalModal(false)} className="btn-secondary">Cancel</button>
              <button
                onClick={confirmApproval}
                className={approvalAction === 'approved' ? 'btn-primary bg-green-600 hover:bg-green-700' : 'btn-danger'}
              >
                {approvalAction === 'approved' ? <><CheckCircle size={14} /> Approve</> : <><XCircle size={14} /> Reject</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
