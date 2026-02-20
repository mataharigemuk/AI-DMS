import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Upload, Menu, Sun, Moon, User, LogOut, Settings, Users, X, Bell } from 'lucide-react';
import clsx from 'clsx';
import useStore from '../../store/useStore';
import Avatar from '../ui/Avatar';
import { canAccessSettings, canManageUsers, getRoleLabel } from '../../utils/helpers';

export default function Topbar() {
  const navigate = useNavigate();
  const {
    currentUser, theme, setTheme, logout, setSidebarOpen, sidebarOpen,
    setUploadModalOpen, globalSearchQuery, setGlobalSearchQuery,
    settings, uploadQueue, updateCurrentUserProfile,
  } = useStore();

  const [profileOpen, setProfileOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const profileRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const activeUploads = uploadQueue.filter(u => u.status === 'uploading' || u.status === 'processing');
  const completedUploads = uploadQueue.filter(u => u.status === 'complete');

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => updateCurrentUserProfile({ avatar: ev.target.result });
    reader.readAsDataURL(file);
    setProfileOpen(false);
  };

  return (
    <header className="fixed top-0 right-0 left-0 z-20 h-16 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 flex items-center px-4 gap-3">
      {/* Hamburger (mobile) */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="btn-ghost p-2 lg:hidden flex-shrink-0"
      >
        <Menu size={20} />
      </button>

      {/* Spacer for sidebar on desktop */}
      <div className="hidden lg:block flex-shrink-0 transition-all duration-200" style={{ width: sidebarOpen ? '224px' : '48px' }} />

      {/* Search bar */}
      <div className={clsx('flex-1 max-w-xl relative', searchFocused && 'z-10')}>
        <div className={clsx(
          'flex items-center gap-2 px-3 py-2 rounded-xl border transition-all duration-150',
          searchFocused
            ? 'border-indigo-500 bg-white dark:bg-gray-800 shadow-md ring-2 ring-indigo-500/20'
            : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 hover:border-gray-300 dark:hover:border-gray-600'
        )}>
          <Search size={16} className="text-gray-400 flex-shrink-0" />
          <input
            type="text"
            value={globalSearchQuery}
            onChange={e => setGlobalSearchQuery(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            placeholder="Search documents..."
            className="flex-1 bg-transparent text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 outline-none"
          />
          {globalSearchQuery && (
            <button onClick={() => setGlobalSearchQuery('')} className="text-gray-400 hover:text-gray-600 transition-colors">
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 ml-auto flex-shrink-0">
        {/* Upload progress indicator */}
        {activeUploads.length > 0 && (
          <button
            onClick={() => setUploadModalOpen(true)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-xs font-medium border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 transition-colors"
          >
            <div className="w-3 h-3 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
            {activeUploads.length} uploading
          </button>
        )}

        {completedUploads.length > 0 && activeUploads.length === 0 && (
          <button
            onClick={() => setUploadModalOpen(true)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-green-50 dark:bg-green-950 text-green-700 dark:text-green-300 text-xs font-medium border border-green-200 dark:border-green-800 hover:bg-green-100 transition-colors"
          >
            <Bell size={12} />
            {completedUploads.length} done
          </button>
        )}

        {/* Upload button */}
        <button
          onClick={() => setUploadModalOpen(true)}
          className="btn-primary"
        >
          <Upload size={16} />
          <span className="hidden sm:inline">Upload</span>
        </button>

        {/* Profile dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2 p-1 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <Avatar user={currentUser} size="sm" />
            <div className="hidden md:block text-left">
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100 leading-tight">{currentUser?.name}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{getRoleLabel(currentUser?.role)}</p>
            </div>
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-full mt-2 w-64 bg-white dark:bg-gray-900 rounded-2xl shadow-md3-xl border border-gray-100 dark:border-gray-800 py-2 animate-slide-down z-50">
              {/* Profile header */}
              <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800">
                <div className="flex items-center gap-3">
                  <Avatar user={currentUser} size="md" />
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-gray-100 text-sm">{currentUser?.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{currentUser?.email}</p>
                  </div>
                </div>
              </div>

              <div className="py-1">
                {/* Theme toggle */}
                <div className="px-4 py-2 flex items-center justify-between">
                  <span className="text-sm text-gray-700 dark:text-gray-300">Theme</span>
                  <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-800 rounded-lg p-0.5">
                    <button
                      onClick={() => { setTheme('light'); }}
                      className={clsx('flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-all', theme === 'light' ? 'bg-white dark:bg-gray-700 shadow text-gray-900 dark:text-gray-100' : 'text-gray-500 hover:text-gray-700')}
                    >
                      <Sun size={13} /> Light
                    </button>
                    <button
                      onClick={() => { setTheme('dark'); }}
                      className={clsx('flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-all', theme === 'dark' ? 'bg-white dark:bg-gray-700 shadow text-gray-900 dark:text-gray-100' : 'text-gray-500 hover:text-gray-700')}
                    >
                      <Moon size={13} /> Dark
                    </button>
                  </div>
                </div>

                {/* Change photo */}
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  <User size={16} className="text-gray-400" />
                  Change Profile Photo
                </button>
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />

                {/* User Management (admin+) */}
                {canManageUsers(currentUser?.role) && (
                  <button
                    onClick={() => { navigate('/users'); setProfileOpen(false); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    <Users size={16} className="text-gray-400" />
                    User Management
                  </button>
                )}

                {/* System Settings (master admin only) */}
                {canAccessSettings(currentUser?.role) && (
                  <button
                    onClick={() => { navigate('/settings'); setProfileOpen(false); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    <Settings size={16} className="text-gray-400" />
                    System Settings
                  </button>
                )}

                <div className="my-1 border-t border-gray-100 dark:border-gray-800" />

                {/* Logout */}
                <button
                  onClick={() => { logout(); navigate('/login'); }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                >
                  <LogOut size={16} />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
