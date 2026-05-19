import { NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Users, MessageSquare, Bell, Calendar, Star,
  Globe, Shield, X, ArrowLeftRight, TrendingUp, Zap
} from 'lucide-react';
import Avatar from '../ui/Avatar';
import { toggleMobileSidebar } from '../../store/slices/uiSlice';

const navItems = [
  { to: '/dashboard',    icon: <LayoutDashboard size={17} />, label: 'Dashboard' },
  { to: '/discover',     icon: <Users size={17} />,           label: 'Discover' },
  { to: '/requests',     icon: <ArrowLeftRight size={17} />,  label: 'Swap Requests' },
  { to: '/messages',     icon: <MessageSquare size={17} />,   label: 'Messages' },
  { to: '/sessions',     icon: <Calendar size={17} />,        label: 'Sessions' },
  { to: '/notifications',icon: <Bell size={17} />,            label: 'Notifications' },
  { to: '/community',    icon: <Globe size={17} />,           label: 'Community' },
  { to: '/leaderboard',  icon: <TrendingUp size={17} />,      label: 'Leaderboard' },
  { to: '/reviews',      icon: <Star size={17} />,            label: 'Reviews' },
];

const adminItems = [
  { to: '/admin', icon: <Shield size={17} />, label: 'Admin Panel' },
];

const navLinkStyle = (isActive) => ({
  display: 'flex', alignItems: 'center', gap: 10,
  padding: '10px 12px', borderRadius: 12,
  fontSize: 13.5, fontWeight: 500, fontFamily: 'DM Sans, sans-serif',
  marginBottom: 2, transition: 'all 0.15s',
  background: isActive ? '#FF5E3A' : 'transparent',
  color: isActive ? '#fff' : '#1B2A4E',
  boxShadow: isActive ? '0 2px 0 #1B2A4E' : 'none',
  border: isActive ? '1.5px solid #1B2A4E' : '1.5px solid transparent',
  textDecoration: 'none',
});

function SidebarContent({ onClose }) {
  const { user } = useSelector(s => s.auth);
  const { unreadCount } = useSelector(s => s.notifications);
  const navigate = useNavigate();

  return (
    <div className="flex flex-col h-full" style={{ background: '#FAFAF5' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 20px', borderBottom: '1.5px solid rgba(27,42,78,0.12)' }}>
        <span style={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: 22, fontWeight: 600, color: '#1B2A4E', letterSpacing: '-0.04em' }}>
          skillswap<span style={{ color: '#FF5E3A' }}>.</span>
        </span>
        {onClose && (
          <button onClick={onClose} style={{ padding: 6, borderRadius: 8, border: '1.5px solid rgba(27,42,78,0.2)', background: 'transparent', cursor: 'pointer' }}
            onMouseEnter={e => e.currentTarget.style.background = '#EBE2CB'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            <X size={16} color="#1B2A4E" />
          </button>
        )}
      </div>

      {/* User card */}
      <div
        onClick={() => { navigate(`/profile/${user?.id}`); onClose?.(); }}
        style={{
          margin: 12, padding: 14, background: '#F3ECDB',
          border: '1.5px solid #1B2A4E', boxShadow: '0 3px 0 #1B2A4E',
          borderRadius: 16, cursor: 'pointer', transition: 'transform 0.2s',
        }}
        onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
        onMouseLeave={e => e.currentTarget.style.transform = ''}
      >
        <div className="flex items-center gap-3">
          <Avatar user={user} size="md" showOnline />
          <div className="min-w-0">
            <p style={{ fontFamily: 'Fraunces, serif', fontWeight: 600, fontSize: 15, color: '#1B2A4E', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</p>
            <p style={{ fontSize: 12, color: 'rgba(27,42,78,0.55)', marginTop: 1 }}>@{user?.username}</p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10, fontSize: 12 }}>
          <span style={{ color: '#E94A28', fontWeight: 700 }}>★ {user?.reputation}</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 3, color: '#FF5E3A', fontWeight: 700 }}>
            <Zap size={11} />{user?.xp} XP
          </span>
          <span style={{ color: 'rgba(27,42,78,0.55)' }}>{user?.totalSwaps} swaps</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-2 overflow-y-auto scrollbar-hide">
        <p style={{ fontFamily: 'Caveat, cursive', fontSize: 16, color: '#FF5E3A', padding: '4px 12px', marginBottom: 6, transform: 'rotate(-1deg)', display: 'inline-block' }}>Main</p>
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onClose}
            style={({ isActive }) => navLinkStyle(isActive)}
            onMouseEnter={e => { if (!e.currentTarget.style.background.includes('FF5E3A')) e.currentTarget.style.background = '#EBE2CB'; }}
            onMouseLeave={e => { if (!e.currentTarget.style.background.includes('FF5E3A')) e.currentTarget.style.background = 'transparent'; }}
          >
            {item.icon}
            <span>{item.label}</span>
            {item.to === '/notifications' && unreadCount > 0 && (
              <span style={{ marginLeft: 'auto', background: '#FF5E3A', color: '#fff', border: '1.5px solid #1B2A4E', fontSize: 10, fontWeight: 700, width: 20, height: 20, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {unreadCount}
              </span>
            )}
          </NavLink>
        ))}

        {user?.role === 'admin' && (
          <>
            <p style={{ fontFamily: 'Caveat, cursive', fontSize: 16, color: '#FF5E3A', padding: '4px 12px', marginBottom: 6, marginTop: 12, transform: 'rotate(-1deg)', display: 'inline-block' }}>Admin</p>
            {adminItems.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                style={({ isActive }) => ({
                  ...navLinkStyle(isActive),
                  background: isActive ? '#1B2A4E' : 'transparent',
                  color: isActive ? '#F3ECDB' : '#1B2A4E',
                })}
              >
                {item.icon} {item.label}
              </NavLink>
            ))}
          </>
        )}
      </nav>

      {/* XP Progress */}
      <div style={{ padding: '14px 18px', borderTop: '1.5px solid rgba(27,42,78,0.12)' }}>
        <div className="flex items-center justify-between" style={{ fontSize: 12, marginBottom: 6 }}>
          <span style={{ color: 'rgba(27,42,78,0.55)', fontFamily: 'DM Sans, sans-serif' }}>Level Progress</span>
          <span style={{ fontWeight: 700, color: '#FF5E3A', fontFamily: 'DM Sans, sans-serif' }}>{user?.xp} / 3000 XP</span>
        </div>
        <div style={{ height: 8, background: '#EBE2CB', borderRadius: 999, border: '1px solid rgba(27,42,78,0.2)', overflow: 'hidden' }}>
          <div style={{
            height: '100%', borderRadius: 999, transition: 'width 0.5s',
            background: 'linear-gradient(90deg, #FF5E3A, #C4EE4F)',
            width: `${Math.min(((user?.xp || 0) / 3000) * 100, 100)}%`,
          }} />
        </div>
      </div>
    </div>
  );
}

export default function Sidebar() {
  const dispatch = useDispatch();
  const { mobileSidebarOpen } = useSelector(s => s.ui);

  return (
    <>
      {/* Desktop Sidebar */}
      <aside style={{ borderRight: '1.5px solid rgba(27,42,78,0.12)', background: '#FAFAF5' }}
        className="hidden lg:flex flex-col w-64 shrink-0 h-[calc(100vh-64px)] sticky top-16 overflow-hidden">
        <SidebarContent />
      </aside>

      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{ position: 'fixed', inset: 0, background: 'rgba(27,42,78,0.4)', zIndex: 40 }}
              className="lg:hidden"
              onClick={() => dispatch(toggleMobileSidebar())}
            />
            <motion.aside
              initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              style={{ position: 'fixed', left: 0, top: 0, bottom: 0, width: 272, zIndex: 50, boxShadow: '4px 0 0 #1B2A4E', overflow: 'hidden' }}
              className="lg:hidden"
            >
              <SidebarContent onClose={() => dispatch(toggleMobileSidebar())} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
