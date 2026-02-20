// ID generation
let counter = 0;
export const generateId = (prefix = 'id') => `${prefix}-${Date.now()}-${++counter}`;

// File size formatting
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
};

// Date formatting
export const formatDate = (dateString) => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-MY', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const formatDateTime = (dateString) => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleString('en-MY', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};

export const timeAgo = (dateString) => {
  if (!dateString) return '-';
  const now = new Date();
  const date = new Date(dateString);
  const diff = (now - date) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return formatDate(dateString);
};

// File type helpers
export const getFileIcon = (fileType, fileName = '') => {
  const ext = fileName.split('.').pop()?.toLowerCase();
  if (fileType?.includes('pdf') || ext === 'pdf') return 'pdf';
  if (fileType?.includes('image') || ['jpg','jpeg','png','gif','bmp','tiff','webp'].includes(ext)) return 'image';
  if (fileType?.includes('word') || ['doc','docx'].includes(ext)) return 'word';
  if (fileType?.includes('excel') || ['xls','xlsx'].includes(ext)) return 'excel';
  if (fileType?.includes('powerpoint') || ['ppt','pptx'].includes(ext)) return 'powerpoint';
  return 'file';
};

export const getFileColor = (iconType) => {
  const colors = {
    pdf: '#ef4444',
    image: '#10b981',
    word: '#3b82f6',
    excel: '#22c55e',
    powerpoint: '#f97316',
    file: '#6366f1',
  };
  return colors[iconType] || colors.file;
};

// Role helpers
export const getRoleLabel = (role) => {
  const labels = {
    master_admin: 'Master Admin',
    user_admin: 'User Admin',
    manager: 'Manager',
    staff: 'Staff',
  };
  return labels[role] || role;
};

export const getRoleBadgeColor = (role) => {
  const colors = {
    master_admin: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-400',
    user_admin: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400',
    manager: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400',
    staff: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
  };
  return colors[role] || colors.staff;
};

export const canManageUsers = (role) => ['master_admin', 'user_admin'].includes(role);
export const canAccessSettings = (role) => role === 'master_admin';
export const canApprove = (role) => ['master_admin', 'manager'].includes(role);

// AI Simulation
export const simulateAIProcessing = async (file, settings, departments, projects, docTypes) => {
  await new Promise(r => setTimeout(r, 1500 + Math.random() * 2000));

  const dept = departments[Math.floor(Math.random() * departments.length)];
  const proj = projects[Math.floor(Math.random() * projects.length)];
  const docType = docTypes[Math.floor(Math.random() * docTypes.length)];
  const name = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ');

  const title = `${name.charAt(0).toUpperCase()}${name.slice(1)}`;
  const smartTitle = `${proj.name} ${dept.name} ${docType.name} - ${title}`;
  const fileName = `${proj.name}-${dept.name}-${docType.name}-${title.replace(/\s+/g, '_')}.${file.name.split('.').pop()}`;

  const summaries = [
    `This document contains ${docType.name.toLowerCase()} information for the ${proj.name} project under the ${dept.name} department. It covers key procedures, specifications, and requirements relevant to the project scope.`,
    `A comprehensive ${docType.name.toLowerCase()} document related to ${proj.name} operations. This file outlines critical information for ${dept.name} team members and stakeholders.`,
    `${docType.name} for ${proj.name} project, managed by the ${dept.name} department. Contains detailed information, specifications, and guidelines for implementation.`,
  ];

  const allTags = ['Final', 'Draft', 'Reviewed', 'Urgent', 'Confidential'];
  const assignedTags = allTags.filter(() => Math.random() > 0.6).slice(0, 2);

  return {
    title: smartTitle,
    fileName,
    department: dept.name,
    project: proj.name,
    docType: docType.name,
    tags: assignedTags.length ? assignedTags : ['Draft'],
    summary: summaries[Math.floor(Math.random() * summaries.length)],
    version: '1.0',
    status: 'draft',
  };
};

// Excel export helper
export const exportToExcel = (documents, columns) => {
  const headers = columns.map(c => c.label).join('\t');
  const rows = documents.map(doc =>
    columns.map(c => {
      const val = doc[c.key];
      if (Array.isArray(val)) return val.join(', ');
      if (typeof val === 'object' && val !== null) return JSON.stringify(val);
      return val ?? '';
    }).join('\t')
  ).join('\n');

  const content = `${headers}\n${rows}`;
  const blob = new Blob([content], { type: 'text/tab-separated-values' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `documents_export_${new Date().toISOString().split('T')[0]}.xls`;
  a.click();
  URL.revokeObjectURL(url);
};

// Status helpers
export const getStatusBadgeClass = (status) => {
  const classes = {
    draft: 'status-draft',
    pending: 'status-pending',
    approved: 'status-approved',
    rejected: 'status-rejected',
  };
  return classes[status] || 'status-draft';
};

export const getStatusLabel = (status) => {
  const labels = {
    draft: 'Draft',
    pending: 'Pending Approval',
    approved: 'Approved',
    rejected: 'Rejected',
  };
  return labels[status] || status;
};

// Color utilities
export const hexToRgba = (hex, alpha = 1) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? `rgba(${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}, ${alpha})`
    : `rgba(99, 102, 241, ${alpha})`;
};

// Initials from name
export const getInitials = (name = '') => {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
};

// Avatar color from string
export const getAvatarColor = (str = '') => {
  const colors = ['#6366f1','#8b5cf6','#ec4899','#ef4444','#f97316','#f59e0b','#10b981','#06b6d4','#3b82f6','#84cc16'];
  let hash = 0;
  for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
};
