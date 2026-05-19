import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import { fetchUnreadCount } from '../../store/slices/notificationSlice';

export default function AppLayout() {
  const dispatch = useDispatch();
  const { darkMode } = useSelector(s => s.ui);

  useEffect(() => {
    dispatch(fetchUnreadCount());
  }, [dispatch]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  return (
    <div className="min-h-screen" style={{ background: '#F3ECDB' }}>
      <Navbar />
      <div className="flex pt-16">
        <Sidebar />
        <main className="flex-1 min-w-0 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
