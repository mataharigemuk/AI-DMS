import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, Files, Brain, ClipboardList, Users, Settings, ChevronLeft, FileText, GitBranch } from 'lucide-react';
import clsx from 'clsx';
import useStore from '../../store/useStore';
import { canAccessSettings, canManageUsers } from '../../utils/helpers';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', exact: true },
  { to: '/documents', icon: Files, label: 'Documents' },
  { to: '/explorer', icon: Brain, label: 'Knowledge Explorer' },
  { to: '/approvals', icon: GitBranch, label: 'Approvals' },
  { to: '/audit', icon: ClipboardList, label: 'Audit Trail' },
];

export default function Sidebar() {
  const { currentUser, sidebarOpen, setSidebarOpen, settings } = useStore();

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-20 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <aside
        className={clsx(
          'fixed left-0 top-0 bottom-0 z-30 flex flex-col bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800 transition-transform duration-200',
          'sidebar-width',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
          !sidebarOpen && 'lg:w-16 lg:min-w-[64px]'
        )}
        style={!sidebarOpen ? { width: '64px', minWidth: '64px' } : {}}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-4 border-b border-gray-100 dark:border-gray-800 min-h-[64px]">
          <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-indigo-600 flex-shrink-0">
            {settings.appIcon ? (
              <img src={settings.appIcon} alt="logo" className="w-6 h-6 object-contain rounded-lg" />
            ) : (
              <FileText size={16} className="text-white" />
            )}
          </div>
          {sidebarOpen && (
            <span className="font-bold text-gray-900 dark:text-gray-100 text-sm truncate">{settings.appName}</span>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-3 px-2">
          {navItems.map(({ to, icon: Icon, label, exact }) => (
            <NavLink
              key={to}
              to={to}
              end={exact}
              className={({ isActive }) =>
                clsx('nav-item mb-1 group relative', isActive && 'nav-item-active', !sidebarOpen && 'justify-center')
              }
              title={!sidebarOpen ? label : undefined}
            >
              <Icon size={18} className="flex-shrink-0" />
              {sidebarOpen && <span className="text-sm">{label}</span>}
              {!sidebarOpen && (
                <div className="absolute left-full ml-2 px-2 py-1 rounded-lg bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                  {label}
                </div>
              )}
            </NavLink>
          ))}

          {canManageUsers(currentUser?.role) && (
            <NavLink
              to="/users"
              className={({ isActive }) =>
                clsx('nav-item mb-1 group relative', isActive && 'nav-item-active', !sidebarOpen && 'justify-center')
              }
              title={!sidebarOpen ? 'Users' : undefined}
            >
              <Users size={18} className="flex-shrink-0" />
              {sidebarOpen && <span className="text-sm">Users</span>}
              {!sidebarOpen && (
                <div className="absolute left-full ml-2 px-2 py-1 rounded-lg bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                  Users
                </div>
              )}
            </NavLink>
          )}

          {canAccessSettings(currentUser?.role) && (
            <NavLink
              to="/settings"
              className={({ isActive }) =>
                clsx('nav-item mb-1 group relative', isActive && 'nav-item-active', !sidebarOpen && 'justify-center')
              }
              title={!sidebarOpen ? 'Settings' : undefined}
            >
              <Settings size={18} className="flex-shrink-0" />
              {sidebarOpen && <span className="text-sm">Settings</span>}
              {!sidebarOpen && (
                <div className="absolute left-full ml-2 px-2 py-1 rounded-lg bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                  Settings
                </div>
              )}
            </NavLink>
          )}
        </nav>

        {/* Collapse button */}
        <div className="px-2 pb-4 border-t border-gray-100 dark:border-gray-800 pt-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className={clsx('w-full nav-item justify-center hidden lg:flex')}
            title={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          >
            <ChevronLeft size={18} className={clsx('transition-transform duration-200', !sidebarOpen && 'rotate-180')} />
            {sidebarOpen && <span className="text-sm">Collapse</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
