import { useState, useMemo } from 'react';
import { ClipboardList, Search, Download, X, Shield, Upload, Trash2, CheckCircle, XCircle, Users, Settings, RefreshCw } from 'lucide-react';
import clsx from 'clsx';
import useStore from '../store/useStore';
import { formatDateTime, timeAgo } from '../utils/helpers';
import Avatar from '../components/ui/Avatar';

const ACTION_ICONS = {
  UPLOAD: { icon: Upload, color: '#6366f1', bg: '#6366f120' },
  DELETE: { icon: Trash2, color: '#ef4444', bg: '#ef444420' },
  STATUS_CHANGE: { icon: RefreshCw, color: '#f59e0b', bg: '#f59e0b20' },
  LOGIN: { icon: Shield, color: '#10b981', bg: '#10b98120' },
  USER_CREATE: { icon: Users, color: '#8b5cf6', bg: '#8b5cf620' },
  USER_DELETE: { icon: Users, color: '#ef4444', bg: '#ef444420' },
  SETTINGS: { icon: Settings, color: '#06b6d4', bg: '#06b6d420' },
};

export default function AuditTrailPage() {
  const { auditLogs, users } = useStore();
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [userFilter, setUserFilter] = useState('');

  const filteredLogs = useMemo(() => {
    let result = [...auditLogs];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(l =>
        l.userName?.toLowerCase().includes(q) ||
        l.details?.toLowerCase().includes(q) ||
        l.documentTitle?.toLowerCase().includes(q) ||
        l.action?.toLowerCase().includes(q)
      );
    }
    if (actionFilter) result = result.filter(l => l.action === actionFilter);
    if (userFilter) result = result.filter(l => l.userId === userFilter);
    return result;
  }, [auditLogs, search, actionFilter, userFilter]);

  const uniqueActions = [...new Set(auditLogs.map(l => l.action))];

  const handleExport = () => {
    const headers = 'Timestamp\tUser\tAction\tDocument\tDetails\n';
    const rows = filteredLogs.map(l =>
      `${formatDateTime(l.timestamp)}\t${l.userName}\t${l.action}\t${l.documentTitle || '-'}\t${l.details}`
    ).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/tab-separated-values' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit_log_${new Date().toISOString().split('T')[0]}.xls`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Audit Trail</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Complete, non-editable record of all system actions</p>
        </div>
        <button onClick={handleExport} className="btn-secondary">
          <Download size={14} /> Export Log
        </button>
      </div>

      {/* Filters */}
      <div className="card p-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 flex-1 min-w-48">
            <Search size={14} className="text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search audit logs..."
              className="flex-1 bg-transparent text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 outline-none"
            />
            {search && <button onClick={() => setSearch('')}><X size={12} className="text-gray-400" /></button>}
          </div>

          <select value={actionFilter} onChange={e => setActionFilter(e.target.value)} className="select-field py-2 text-sm w-40">
            <option value="">All Actions</option>
            {uniqueActions.map(a => <option key={a} value={a}>{a.replace('_', ' ')}</option>)}
          </select>

          <select value={userFilter} onChange={e => setUserFilter(e.target.value)} className="select-field py-2 text-sm w-40">
            <option value="">All Users</option>
            {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>

          <span className="text-xs text-gray-500 dark:text-gray-400 ml-auto">
            {filteredLogs.length} of {auditLogs.length} records
          </span>
        </div>
      </div>

      {/* Log list */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className="table-th">Timestamp</th>
                <th className="table-th">User</th>
                <th className="table-th">Action</th>
                <th className="table-th">Document</th>
                <th className="table-th">Details</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-16">
                    <ClipboardList size={32} className="mx-auto text-gray-300 dark:text-gray-600 mb-3" />
                    <p className="text-gray-500 dark:text-gray-400">No audit records found</p>
                  </td>
                </tr>
              ) : filteredLogs.map(log => {
                const actionMeta = ACTION_ICONS[log.action] || ACTION_ICONS.LOGIN;
                const ActionIcon = actionMeta.icon;
                const user = users.find(u => u.id === log.userId);

                return (
                  <tr key={log.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="table-td">
                      <div>
                        <p className="text-gray-700 dark:text-gray-300 text-xs font-medium">{formatDateTime(log.timestamp)}</p>
                        <p className="text-gray-400 dark:text-gray-500 text-xs">{timeAgo(log.timestamp)}</p>
                      </div>
                    </td>
                    <td className="table-td">
                      <div className="flex items-center gap-2">
                        <Avatar user={user || { name: log.userName }} size="xs" />
                        <span className="text-gray-700 dark:text-gray-300">{log.userName}</span>
                      </div>
                    </td>
                    <td className="table-td">
                      <div
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
                        style={{ backgroundColor: actionMeta.bg, color: actionMeta.color }}
                      >
                        <ActionIcon size={11} />
                        {log.action.replace('_', ' ')}
                      </div>
                    </td>
                    <td className="table-td">
                      {log.documentTitle ? (
                        <span className="text-gray-700 dark:text-gray-300 text-xs">{log.documentTitle}</span>
                      ) : (
                        <span className="text-gray-400 dark:text-gray-500 text-xs">-</span>
                      )}
                    </td>
                    <td className="table-td">
                      <span className="text-gray-600 dark:text-gray-400 text-xs">{log.details}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
