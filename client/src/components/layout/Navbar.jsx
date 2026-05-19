import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, MessageSquare, Search, Menu, ChevronDown, LogOut, Settings, User } from 'lucide-react';
import { toggleMobileSidebar } from '../../store/slices/uiSlice';
import { logoutAsync } from '../../store/slices/authSlice';
import Avatar from '../ui/Avatar';

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector(s => s.auth);
  const { unreadCount } = useSelector(s => s.notifications);
  const [showDropdown, setShowDropdown] = useState(false);

  const handleLogout = async () => {
    await dispatch(logoutAsync());
    navigate('/');
    setShowDropdown(false);
  };

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 100,
      background: 'rgba(243,236,219,0.92)',
      backdropFilter: 'blur(10px)',
      WebkitBackdropFilter: 'blur(10px)',
      borderBottom: '1.5px solid rgba(27,42,78,0.14)',
    }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Left: hamburger + logo */}
          <div className="flex items-center gap-3">
            {isAuthenticated && (
              <button
                onClick={() => dispatch(toggleMobileSidebar())}
                className="lg:hidden p-2 rounded-xl cursor-pointer transition-colors"
                style={{ border: '1.5px solid rgba(27,42,78,0.2)', background: 'transparent' }}
                onMouseEnter={e => e.currentTarget.style.background = '#EBE2CB'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <Menu size={18} color="#1B2A4E" />
              </button>
            )}
            <Link to="/" className="flex items-center gap-2">
              <span style={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: 22, fontWeight: 600, color: '#1B2A4E', letterSpacing: '-0.04em' }}>
                skillswap
              </span>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#FF5E3A', display: 'inline-block', marginBottom: 2 }} />
            </Link>
          </div>

          {/* Center: search (authenticated) */}
          {isAuthenticated && (
            <div className="hidden md:flex flex-1 max-w-sm mx-8">
              <div className="relative w-full">
                <Search size={14} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'rgba(27,42,78,0.4)' }} />
                <input
                  type="text"
                  placeholder="Search skills, people..."
                  style={{
                    width: '100%', paddingLeft: 38, paddingRight: 16, paddingTop: 9, paddingBottom: 9,
                    borderRadius: 999, border: '1.5px solid rgba(27,42,78,0.25)',
                    background: 'rgba(255,255,255,0.6)', fontFamily: 'DM Sans, sans-serif',
                    fontSize: 13, color: '#1B2A4E', outline: 'none',
                  }}
                  onFocus={e => { e.target.style.borderColor = '#FF5E3A'; e.target.style.background = 'white'; }}
                  onBlur={e => { e.target.style.borderColor = 'rgba(27,42,78,0.25)'; e.target.style.background = 'rgba(255,255,255,0.6)'; }}
                />
              </div>
            </div>
          )}

          {/* Right */}
          <div className="flex items-center gap-2">
            {!isAuthenticated ? (
              <>
                <Link to="/login" style={{
                  padding: '9px 18px', borderRadius: 999, border: '1.5px solid #1B2A4E',
                  fontFamily: 'DM Sans, sans-serif', fontWeight: 600, fontSize: 14,
                  color: '#1B2A4E', background: 'transparent', boxShadow: '0 2px 0 #1B2A4E',
                  transition: 'transform 0.15s, box-shadow 0.15s',
                }}
                  className="hidden sm:inline-flex items-center"
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 3px 0 #1B2A4E'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 2px 0 #1B2A4E'; }}
                >Sign in</Link>
                <Link to="/register" style={{
                  padding: '9px 20px', borderRadius: 999, border: '1.5px solid #1B2A4E',
                  fontFamily: 'DM Sans, sans-serif', fontWeight: 700, fontSize: 14,
                  color: '#fff', background: '#FF5E3A', boxShadow: '0 2px 0 #1B2A4E',
                  transition: 'transform 0.15s, box-shadow 0.15s, background 0.15s',
                }}
                  className="inline-flex items-center"
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 4px 0 #1B2A4E'; e.currentTarget.style.background = '#E94A28'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 2px 0 #1B2A4E'; e.currentTarget.style.background = '#FF5E3A'; }}
                >Get started</Link>
              </>
            ) : (
              <>
                <Link to="/notifications" className="relative p-2 rounded-full transition-colors"
                  style={{ border: '1.5px solid transparent' }}
                  onMouseEnter={e => { e.currentTarget.style.background = '#EBE2CB'; e.currentTarget.style.borderColor = 'rgba(27,42,78,0.2)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'transparent'; }}
                >
                  <Bell size={19} color="#1B2A4E" />
                  {unreadCount > 0 && (
                    <span style={{ position: 'absolute', top: 4, right: 4, width: 16, height: 16, background: '#FF5E3A', border: '1.5px solid #1B2A4E', color: '#fff', fontSize: 9, fontWeight: 700, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {unreadCount}
                    </span>
                  )}
                </Link>

                <Link to="/messages" className="p-2 rounded-full transition-colors"
                  style={{ border: '1.5px solid transparent' }}
                  onMouseEnter={e => { e.currentTarget.style.background = '#EBE2CB'; e.currentTarget.style.borderColor = 'rgba(27,42,78,0.2)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'transparent'; }}
                >
                  <MessageSquare size={19} color="#1B2A4E" />
                </Link>

                <div className="relative">
                  <button
                    onClick={() => setShowDropdown(!showDropdown)}
                    className="flex items-center gap-2 cursor-pointer rounded-full p-1 transition-colors"
                    style={{ border: '1.5px solid transparent' }}
                    onMouseEnter={e => { e.currentTarget.style.background = '#EBE2CB'; e.currentTarget.style.borderColor = 'rgba(27,42,78,0.2)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'transparent'; }}
                  >
                    <Avatar user={user} size="sm" showOnline />
                    <ChevronDown size={13} color="rgba(27,42,78,0.5)" className="hidden sm:block" />
                  </button>

                  <AnimatePresence>
                    {showDropdown && (
                      <>
                        <div className="fixed inset-0 z-10" onClick={() => setShowDropdown(false)} />
                        <motion.div
                          initial={{ opacity: 0, y: 8, scale: 0.97 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 8, scale: 0.97 }}
                          transition={{ duration: 0.15 }}
                          style={{
                            position: 'absolute', right: 0, top: 52, width: 220,
                            background: '#F3ECDB', border: '1.5px solid #1B2A4E',
                            boxShadow: '0 6px 0 #1B2A4E', borderRadius: 18,
                            overflow: 'hidden', zIndex: 20,
                          }}
                        >
                          <div style={{ padding: '16px 18px', borderBottom: '1px dashed rgba(27,42,78,0.2)' }}>
                            <p style={{ fontFamily: 'Fraunces, serif', fontWeight: 600, fontSize: 16, color: '#1B2A4E' }}>{user?.name}</p>
                            <p style={{ fontSize: 12, color: 'rgba(27,42,78,0.55)', marginTop: 2 }}>@{user?.username}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <span style={{ fontSize: 11, color: '#FF5E3A', fontWeight: 700 }}>★ {user?.reputation}</span>
                              <span style={{ fontSize: 11, color: 'rgba(27,42,78,0.4)' }}>· {user?.xp} XP</span>
                            </div>
                          </div>
                          <div style={{ padding: 8 }}>
                            {[
                              { to: `/profile/${user?.id}`, icon: <User size={14} />, label: 'View Profile' },
                              { to: '/settings', icon: <Settings size={14} />, label: 'Settings' },
                            ].map(item => (
                              <Link key={item.to} to={item.to} onClick={() => setShowDropdown(false)}
                                style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 12, fontSize: 14, color: '#1B2A4E', fontFamily: 'DM Sans, sans-serif', fontWeight: 500, transition: 'background 0.15s' }}
                                onMouseEnter={e => e.currentTarget.style.background = '#EBE2CB'}
                                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                              >
                                {item.icon} {item.label}
                              </Link>
                            ))}
                            <button onClick={handleLogout}
                              style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 12, fontSize: 14, color: '#FF5E3A', fontFamily: 'DM Sans, sans-serif', fontWeight: 600, border: 'none', background: 'transparent', cursor: 'pointer', transition: 'background 0.15s' }}
                              onMouseEnter={e => e.currentTarget.style.background = '#F4C9B8'}
                              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                            >
                              <LogOut size={14} /> Logout
                            </button>
                          </div>
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
