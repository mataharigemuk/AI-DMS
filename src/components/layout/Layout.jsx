import { Outlet, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import UploadModal from '../upload/UploadModal';
import useStore from '../../store/useStore';
import clsx from 'clsx';

export default function Layout() {
  const { currentUser, theme, sidebarOpen } = useStore();

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  if (!currentUser) return <Navigate to="/login" replace />;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Sidebar />
      <Topbar />
      <main
        className={clsx(
          'pt-16 min-h-screen transition-all duration-200',
          'lg:pl-[240px]',
          !sidebarOpen && 'lg:pl-16'
        )}
      >
        <div className="p-6">
          <Outlet />
        </div>
      </main>
      <UploadModal />
    </div>
  );
}
