import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, Clock, Eye, GitBranch, ArrowRight } from 'lucide-react';
import clsx from 'clsx';
import useStore from '../store/useStore';
import { formatDate, canApprove, timeAgo } from '../utils/helpers';
import { StatusBadge, ColorBadge } from '../components/ui/Badge';
import FileIcon from '../components/ui/FileIcon';
import Avatar from '../components/ui/Avatar';
import Modal from '../components/ui/Modal';

export default function ApprovalsPage() {
  const navigate = useNavigate();
  const { documents, users, currentUser, changeDocumentStatus, departments, projects } = useStore();
  const [tab, setTab] = useState('pending');
  const [actionDoc, setActionDoc] = useState(null);
  const [actionType, setActionType] = useState(null);
  const [reason, setReason] = useState('');

  const myDocs = useMemo(() => {
    if (!currentUser) return [];
    if (canApprove(currentUser.role)) {
      // Managers see docs from their department staff
      return documents;
    }
    // Staff see their own docs
    return documents.filter(d => d.uploadedBy === currentUser.id);
  }, [documents, currentUser]);

  const tabDocs = useMemo(() => {
    if (tab === 'pending') return myDocs.filter(d => d.status === 'pending');
    if (tab === 'approved') return myDocs.filter(d => d.status === 'approved');
    if (tab === 'rejected') return myDocs.filter(d => d.status === 'rejected');
    return myDocs;
  }, [myDocs, tab]);

  const handleAction = (doc, type) => {
    setActionDoc(doc);
    setActionType(type);
    setReason('');
  };

  const confirmAction = () => {
    if (actionDoc && actionType) {
      changeDocumentStatus(actionDoc.id, actionType, reason);
      setActionDoc(null);
      setActionType(null);
      setReason('');
    }
  };

  const pendingCount = myDocs.filter(d => d.status === 'pending').length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Approval Workflow</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
          {canApprove(currentUser?.role) ? 'Review and approve documents from your team' : 'Track your document approval status'}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Pending', count: myDocs.filter(d => d.status === 'pending').length, color: 'amber', icon: Clock },
          { label: 'Approved', count: myDocs.filter(d => d.status === 'approved').length, color: 'green', icon: CheckCircle },
          { label: 'Rejected', count: myDocs.filter(d => d.status === 'rejected').length, color: 'red', icon: XCircle },
        ].map(({ label, count, color, icon: Icon }) => (
          <div key={label} className="card p-4 flex items-center gap-3">
            <div className={clsx('w-10 h-10 rounded-xl flex items-center justify-center',
              color === 'amber' ? 'bg-amber-50 dark:bg-amber-950/30' :
              color === 'green' ? 'bg-green-50 dark:bg-green-950/30' :
              'bg-red-50 dark:bg-red-950/30'
            )}>
              <Icon size={18} className={clsx(
                color === 'amber' ? 'text-amber-500' :
                color === 'green' ? 'text-green-500' : 'text-red-500'
              )} />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{count}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-xl p-1 max-w-sm">
        {[
          { key: 'pending', label: 'Pending', count: myDocs.filter(d => d.status === 'pending').length },
          { key: 'approved', label: 'Approved' },
          { key: 'rejected', label: 'Rejected' },
        ].map(({ key, label, count }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={clsx(
              'flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all',
              tab === key
                ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 shadow-md3'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700'
            )}
          >
            {label}
            {count > 0 && <span className="w-4 h-4 rounded-full bg-amber-500 text-white text-xs flex items-center justify-center">{count}</span>}
          </button>
        ))}
      </div>

      {/* Document list */}
      <div className="space-y-3">
        {tabDocs.length === 0 ? (
          <div className="card p-12 text-center">
            <GitBranch size={32} className="mx-auto text-gray-300 dark:text-gray-600 mb-3" />
            <p className="text-gray-500 dark:text-gray-400 font-medium">No {tab} documents</p>
            <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">Documents in {tab} status will appear here</p>
          </div>
        ) : tabDocs.map(doc => {
          const uploader = users.find(u => u.id === doc.uploadedBy);
          const dept = useStore.getState().departments.find(d => d.name === doc.department);
          const proj = useStore.getState().projects.find(p => p.name === doc.project);

          return (
            <div key={doc.id} className="card p-4 flex items-start gap-4 hover:shadow-md3-lg transition-shadow">
              <FileIcon fileType={doc.fileType} fileName={doc.fileName} size={16} className="w-10 h-10 flex-shrink-0 mt-0.5" />

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 flex-wrap">
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-gray-100 hover:text-indigo-600 cursor-pointer transition-colors" onClick={() => navigate(`/documents/${doc.id}`)}>
                      {doc.title}
                    </h3>
                    <div className="flex items-center flex-wrap gap-2 mt-1">
                      <StatusBadge status={doc.status} />
                      {dept && <ColorBadge label={doc.department} color={dept.color} small />}
                      {proj && <ColorBadge label={doc.project} color={proj.color} small />}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button onClick={() => navigate(`/documents/${doc.id}`)} className="btn-ghost py-1.5 text-sm">
                      <Eye size={14} /> View
                    </button>
                    {canApprove(currentUser?.role) && doc.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleAction(doc, 'rejected')}
                          className="btn-ghost py-1.5 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20"
                        >
                          <XCircle size={14} /> Reject
                        </button>
                        <button
                          onClick={() => handleAction(doc, 'approved')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-green-600 text-white text-sm font-medium hover:bg-green-700 transition-colors"
                        >
                          <CheckCircle size={14} /> Approve
                        </button>
                      </>
                    )}
                    {currentUser?.role === 'staff' && doc.status === 'draft' && doc.uploadedBy === currentUser.id && (
                      <button
                        onClick={() => changeDocumentStatus(doc.id, 'pending')}
                        className="btn-primary py-1.5 text-sm"
                      >
                        <ArrowRight size={14} /> Submit
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 mt-2 text-xs text-gray-400 dark:text-gray-500">
                  {uploader && (
                    <div className="flex items-center gap-1.5">
                      <Avatar user={uploader} size="xs" />
                      <span>{uploader.name}</span>
                    </div>
                  )}
                  <span>Uploaded {timeAgo(doc.uploadedAt)}</span>
                  <span>{doc.docType}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Action Modal */}
      <Modal
        open={!!actionDoc}
        onClose={() => setActionDoc(null)}
        title={actionType === 'approved' ? 'Approve Document' : 'Reject Document'}
        size="sm"
        footer={
          <>
            <button onClick={() => setActionDoc(null)} className="btn-secondary">Cancel</button>
            <button
              onClick={confirmAction}
              className={actionType === 'approved' ? 'inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-green-600 text-white font-medium text-sm hover:bg-green-700' : 'btn-danger'}
            >
              {actionType === 'approved' ? <><CheckCircle size={14} /> Approve</> : <><XCircle size={14} /> Reject</>}
            </button>
          </>
        }
      >
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
          {actionType === 'approved' ? 'Confirm approval of' : 'Reject'}: <strong className="text-gray-900 dark:text-gray-100">{actionDoc?.title}</strong>
        </p>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            {actionType === 'approved' ? 'Remarks (optional)' : 'Rejection Reason *'}
          </label>
          <textarea
            value={reason}
            onChange={e => setReason(e.target.value)}
            className="input-field resize-none"
            rows={3}
            placeholder={actionType === 'approved' ? 'Optional remarks...' : 'Please state the reason for rejection...'}
          />
        </div>
      </Modal>
    </div>
  );
}
