import { useState, useMemo } from 'react';
import { Plus, Edit2, Trash2, Search, X, Shield, UserCheck } from 'lucide-react';
import clsx from 'clsx';
import useStore from '../store/useStore';
import { getRoleLabel, getRoleBadgeColor, canManageUsers } from '../utils/helpers';
import Avatar from '../components/ui/Avatar';
import Modal from '../components/ui/Modal';

const ROLES = [
  { value: 'master_admin', label: 'Master Admin' },
  { value: 'user_admin', label: 'User Admin' },
  { value: 'manager', label: 'Manager' },
  { value: 'staff', label: 'Staff' },
];

const EMPTY_USER = { name: '', email: '', role: 'staff', department: '', supervisor: '', remark: '', active: true, avatar: null };

export default function UsersPage() {
  const { users, departments, addUser, updateUser, deleteUser, currentUser } = useStore();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState(EMPTY_USER);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [errors, setErrors] = useState({});

  const canManage = canManageUsers(currentUser?.role);

  const filteredUsers = useMemo(() => {
    let result = [...users];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(u =>
        u.name?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        u.department?.toLowerCase().includes(q)
      );
    }
    if (roleFilter) result = result.filter(u => u.role === roleFilter);
    return result;
  }, [users, search, roleFilter]);

  const managers = users.filter(u => ['manager', 'master_admin'].includes(u.role));

  const openCreate = () => {
    setEditingUser(null);
    setFormData(EMPTY_USER);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (user) => {
    setEditingUser(user);
    setFormData({ ...user });
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const errs = {};
    if (!formData.name.trim()) errs.name = 'Name is required';
    if (!formData.email.trim()) errs.email = 'Email is required';
    if (!/^\S+@\S+\.\S+$/.test(formData.email)) errs.email = 'Invalid email format';
    const existingByEmail = users.find(u => u.email === formData.email && u.id !== editingUser?.id);
    if (existingByEmail) errs.email = 'Email already exists';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    if (editingUser) {
      updateUser(editingUser.id, formData);
    } else {
      addUser(formData);
    }
    setModalOpen(false);
  };

  const setField = (key, val) => setFormData(p => ({ ...p, [key]: val }));

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">User Management</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{users.length} users in the system</p>
        </div>
        {canManage && (
          <button onClick={openCreate} className="btn-primary">
            <Plus size={16} /> Add User
          </button>
        )}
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
              placeholder="Search users..."
              className="flex-1 bg-transparent text-sm outline-none text-gray-900 dark:text-gray-100 placeholder-gray-400"
            />
            {search && <button onClick={() => setSearch('')}><X size={12} className="text-gray-400" /></button>}
          </div>
          <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)} className="select-field py-2 text-sm w-36">
            <option value="">All Roles</option>
            {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
          </select>
        </div>
      </div>

      {/* Users table */}
      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th className="table-th">User</th>
              <th className="table-th">Role</th>
              <th className="table-th">Department</th>
              <th className="table-th">Supervisor</th>
              <th className="table-th">Remark</th>
              <th className="table-th">Status</th>
              {canManage && <th className="table-th text-center">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map(user => {
              const supervisor = users.find(u => u.id === user.supervisor);
              return (
                <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                  <td className="table-td">
                    <div className="flex items-center gap-3">
                      <Avatar user={user} size="sm" />
                      <div>
                        <p className="font-medium text-gray-900 dark:text-gray-100">{user.name}</p>
                        <p className="text-xs text-gray-400 dark:text-gray-500">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="table-td">
                    <span className={clsx('badge', getRoleBadgeColor(user.role))}>
                      {getRoleLabel(user.role)}
                    </span>
                  </td>
                  <td className="table-td text-gray-600 dark:text-gray-400">{user.department || '-'}</td>
                  <td className="table-td text-gray-600 dark:text-gray-400">{supervisor?.name || '-'}</td>
                  <td className="table-td text-gray-500 dark:text-gray-400 text-xs">{user.remark || '-'}</td>
                  <td className="table-td">
                    <span className={clsx('badge', user.active ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400' : 'bg-gray-100 text-gray-500')}>
                      <span className={clsx('w-1.5 h-1.5 rounded-full', user.active ? 'bg-green-500' : 'bg-gray-400')} />
                      {user.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  {canManage && (
                    <td className="table-td">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => openEdit(user)}
                          disabled={user.id === currentUser?.id && currentUser.role === 'master_admin' && user.role === 'master_admin'}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 transition-colors disabled:opacity-30"
                          title="Edit"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(user)}
                          disabled={user.id === currentUser?.id}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors disabled:opacity-30"
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* User form modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingUser ? 'Edit User' : 'Add New User'}
        size="md"
        footer={
          <>
            <button onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleSave} className="btn-primary">
              <UserCheck size={14} /> {editingUser ? 'Update User' : 'Create User'}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Full Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={e => setField('name', e.target.value)}
                className={clsx('input-field', errors.name && 'border-red-500 focus:ring-red-500')}
                placeholder="John Doe"
              />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Email *</label>
              <input
                type="email"
                value={formData.email}
                onChange={e => setField('email', e.target.value)}
                className={clsx('input-field', errors.email && 'border-red-500 focus:ring-red-500')}
                placeholder="user@company.com"
              />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Role (User Type)</label>
              <select value={formData.role} onChange={e => setField('role', e.target.value)} className="select-field">
                {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Department</label>
              <select value={formData.department} onChange={e => setField('department', e.target.value)} className="select-field">
                <option value="">Select Department</option>
                {departments.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
              </select>
            </div>
          </div>

          {formData.role === 'staff' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Approval Supervisor</label>
              <select value={formData.supervisor || ''} onChange={e => setField('supervisor', e.target.value)} className="select-field">
                <option value="">Select Supervisor</option>
                {managers.map(m => <option key={m.id} value={m.id}>{m.name} ({getRoleLabel(m.role)})</option>)}
              </select>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Remark</label>
            <textarea
              value={formData.remark}
              onChange={e => setField('remark', e.target.value)}
              className="input-field resize-none"
              rows={2}
              placeholder="Additional notes about this user..."
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setField('active', !formData.active)}
              className={clsx(
                'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
                formData.active ? 'bg-indigo-600' : 'bg-gray-300 dark:bg-gray-600'
              )}
            >
              <span className={clsx('inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform', formData.active ? 'translate-x-6' : 'translate-x-1')} />
            </button>
            <label className="text-sm text-gray-700 dark:text-gray-300">Active Account</label>
          </div>
        </div>
      </Modal>

      {/* Delete confirm */}
      <Modal
        open={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        title="Delete User"
        size="sm"
        footer={
          <>
            <button onClick={() => setDeleteConfirm(null)} className="btn-secondary">Cancel</button>
            <button onClick={() => { deleteUser(deleteConfirm.id); setDeleteConfirm(null); }} className="btn-danger">
              <Trash2 size={14} /> Delete User
            </button>
          </>
        }
      >
        <p className="text-gray-600 dark:text-gray-400">
          Are you sure you want to delete <strong className="text-gray-900 dark:text-gray-100">{deleteConfirm?.name}</strong>? This action cannot be undone.
        </p>
      </Modal>
    </div>
  );
}
