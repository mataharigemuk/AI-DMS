import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { Files, CheckCircle, Clock, TrendingUp, Users, Upload, FileText, AlertTriangle, ArrowRight } from 'lucide-react';
import useStore from '../store/useStore';
import { formatDate, timeAgo } from '../utils/helpers';
import FileIcon from '../components/ui/FileIcon';
import { StatusBadge } from '../components/ui/Badge';
import clsx from 'clsx';

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#84cc16', '#f97316'];

export default function DashboardPage() {
  const { documents, users, currentUser, departments, projects, docTypes, auditLogs, setUploadModalOpen } = useStore();
  const navigate = useNavigate();

  const stats = useMemo(() => ({
    total: documents.length,
    approved: documents.filter(d => d.status === 'approved').length,
    pending: documents.filter(d => d.status === 'pending').length,
    draft: documents.filter(d => d.status === 'draft').length,
    rejected: documents.filter(d => d.status === 'rejected').length,
  }), [documents]);

  const byDept = useMemo(() => {
    const map = {};
    documents.forEach(d => { map[d.department] = (map[d.department] || 0) + 1; });
    return Object.entries(map).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 8);
  }, [documents]);

  const byProject = useMemo(() => {
    const map = {};
    documents.forEach(d => { map[d.project] = (map[d.project] || 0) + 1; });
    return Object.entries(map).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [documents]);

  const byDocType = useMemo(() => {
    const map = {};
    documents.forEach(d => { map[d.docType] = (map[d.docType] || 0) + 1; });
    return Object.entries(map).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [documents]);

  const byStatus = useMemo(() => [
    { name: 'Approved', value: stats.approved, color: '#10b981' },
    { name: 'Pending', value: stats.pending, color: '#f59e0b' },
    { name: 'Draft', value: stats.draft, color: '#6b7280' },
    { name: 'Rejected', value: stats.rejected, color: '#ef4444' },
  ].filter(s => s.value > 0), [stats]);

  // Monthly trend (simulated)
  const monthlyTrend = useMemo(() => {
    const months = ['Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan'];
    return months.map((month, i) => ({
      month,
      uploads: Math.floor(Math.random() * 20) + 5 + i * 3,
      approved: Math.floor(Math.random() * 15) + 3 + i * 2,
    }));
  }, []);

  const recentDocs = useMemo(() => [...documents].sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt)).slice(0, 5), [documents]);
  const recentLogs = useMemo(() => auditLogs.slice(0, 5), [auditLogs]);
  const pendingApproval = useMemo(() => documents.filter(d => d.status === 'pending').slice(0, 4), [documents]);

  const statCards = [
    { label: 'Total Documents', value: stats.total, icon: Files, color: 'indigo', trend: '+12%' },
    { label: 'Approved', value: stats.approved, icon: CheckCircle, color: 'green', trend: '+8%' },
    { label: 'Pending Review', value: stats.pending, icon: Clock, color: 'amber', trend: stats.pending > 0 ? 'Action needed' : 'All clear' },
    { label: 'Active Users', value: users.filter(u => u.active).length, icon: Users, color: 'blue', trend: `${users.length} total` },
  ];

  const colorMap = {
    indigo: 'bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400',
    green: 'bg-green-50 dark:bg-green-950/30 text-green-600 dark:text-green-400',
    amber: 'bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400',
    blue: 'bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400',
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl shadow-md3-lg px-3 py-2">
        {label && <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">{label}</p>}
        {payload.map((entry, i) => (
          <p key={i} className="text-sm font-semibold" style={{ color: entry.color || entry.fill }}>
            {entry.name}: {entry.value}
          </p>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}, {currentUser?.name?.split(' ')[0]}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">Here's an overview of your document management system</p>
        </div>
        <button onClick={() => setUploadModalOpen(true)} className="btn-primary">
          <Upload size={16} /> Upload Files
        </button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ label, value, icon: Icon, color, trend }) => (
          <div key={label} className="card p-5">
            <div className="flex items-start justify-between mb-4">
              <div className={clsx('w-10 h-10 rounded-xl flex items-center justify-center', colorMap[color])}>
                <Icon size={20} />
              </div>
              <span className="text-xs font-medium text-gray-400 dark:text-gray-500">{trend}</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{value}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Volume trend */}
        <div className="lg:col-span-2 card p-5">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">Upload Trend</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={monthlyTrend}>
              <defs>
                <linearGradient id="uploadGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="approvedGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" className="dark:opacity-20" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="uploads" name="Uploads" stroke="#6366f1" strokeWidth={2} fill="url(#uploadGrad)" />
              <Area type="monotone" dataKey="approved" name="Approved" stroke="#10b981" strokeWidth={2} fill="url(#approvedGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Status pie */}
        <div className="card p-5">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">Status Distribution</h3>
          <ResponsiveContainer width="100%" height={150}>
            <PieChart>
              <Pie data={byStatus} cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={3} dataKey="value">
                {byStatus.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5">
            {byStatus.map(s => (
              <div key={s.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: s.color }} />
                  <span className="text-gray-600 dark:text-gray-400">{s.name}</span>
                </div>
                <span className="font-semibold text-gray-900 dark:text-gray-100">{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* By Department */}
        <div className="card p-5">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">Documents by Department</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={byDept} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" className="dark:opacity-20" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} width={90} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" name="Documents" radius={[0, 4, 4, 0]}>
                {byDept.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* By Document Type */}
        <div className="card p-5">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">Documents by Type</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={byDocType}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" className="dark:opacity-20" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" name="Documents" radius={[4, 4, 0, 0]}>
                {byDocType.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Recent documents */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-800">
            <h3 className="font-semibold text-gray-900 dark:text-gray-100">Recent Documents</h3>
            <button onClick={() => navigate('/documents')} className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1">
              View all <ArrowRight size={12} />
            </button>
          </div>
          <div className="divide-y divide-gray-50 dark:divide-gray-800">
            {recentDocs.map(doc => (
              <div
                key={doc.id}
                className="flex items-center gap-3 px-5 py-3 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer"
                onClick={() => navigate(`/documents/${doc.id}`)}
              >
                <FileIcon fileType={doc.fileType} fileName={doc.fileName} size={14} className="w-8 h-8 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{doc.title}</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500">{doc.department} &bull; {timeAgo(doc.uploadedAt)}</p>
                </div>
                <StatusBadge status={doc.status} />
              </div>
            ))}
          </div>
        </div>

        {/* Pending approvals & activity */}
        <div className="space-y-4">
          {pendingApproval.length > 0 && (
            <div className="card">
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-800">
                <div className="flex items-center gap-2">
                  <AlertTriangle size={14} className="text-amber-500" />
                  <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-sm">Pending Approval</h3>
                </div>
                <span className="badge bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400">{pendingApproval.length}</span>
              </div>
              <div className="divide-y divide-gray-50 dark:divide-gray-800">
                {pendingApproval.map(doc => (
                  <div
                    key={doc.id}
                    className="flex items-center gap-2 px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer"
                    onClick={() => navigate('/approvals')}
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-amber-500 flex-shrink-0" />
                    <p className="text-xs text-gray-700 dark:text-gray-300 truncate flex-1">{doc.title}</p>
                    <ArrowRight size={12} className="text-gray-400 flex-shrink-0" />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="card">
            <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800">
              <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-sm">Recent Activity</h3>
            </div>
            <div className="divide-y divide-gray-50 dark:divide-gray-800">
              {recentLogs.map(log => (
                <div key={log.id} className="px-4 py-2.5">
                  <p className="text-xs font-medium text-gray-700 dark:text-gray-300">{log.userName}</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 truncate">{log.details}</p>
                  <p className="text-xs text-gray-300 dark:text-gray-600 mt-0.5">{timeAgo(log.timestamp)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
