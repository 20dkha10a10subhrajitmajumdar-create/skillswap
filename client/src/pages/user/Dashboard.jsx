import { useState } from 'react';
import { motion } from 'framer-motion';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  ArrowLeftRight, Calendar, Star, Zap, Users, TrendingUp,
  MessageSquare, Bell, ChevronRight, Award, BookOpen, Clock
} from 'lucide-react';
import Avatar from '../../components/ui/Avatar';
import UserCard from '../../components/cards/UserCard';
import useFetch from '../../hooks/useFetch';
import { getMatches } from '../../services/userService';
import { getRequests, updateRequest } from '../../services/requestService';
import { getSessions } from '../../services/sessionService';
import toast from 'react-hot-toast';

const badgeEmojis = { 'Top Mentor': '🎓', 'Fast Learner': '⚡', 'Community Helper': '🤝', 'First Swap': '🔄' };

function StatCard({ label, value, icon, color, sub }) {
  return (
    <div className="ink-card p-5">
      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white mb-3" style={{ backgroundColor: color, border: '1.5px solid #1B2A4E' }}>
        {icon}
      </div>
      <p className="text-2xl font-black" style={{ fontFamily: 'Fraunces, serif', color: '#1B2A4E' }}>{value ?? '—'}</p>
      <p className="text-xs mt-0.5" style={{ color: 'rgba(27,42,78,0.55)' }}>{label}</p>
      {sub && <p className="text-xs text-green-600 font-medium mt-1">{sub}</p>}
    </div>
  );
}

export default function Dashboard() {
  const { user } = useSelector(s => s.auth);
  const [requests, setRequests] = useState(null);

  const { data: matchesData, loading: matchesLoading } = useFetch(getMatches);
  const { data: sessionsData, loading: sessionsLoading } = useFetch(getSessions);
  const { loading: reqLoading } = useFetch(async () => {
    const res = await getRequests('incoming');
    setRequests(res.data.data);
    return res;
  });

  const matches = matchesData?.matches || matchesData || [];
  const sessions = Array.isArray(sessionsData) ? sessionsData : sessionsData?.sessions || [];
  const upcoming = sessions.filter(s => s.status === 'upcoming').slice(0, 3);
  const pending = Array.isArray(requests) ? requests.filter(r => r.status === 'pending').slice(0, 3) : [];

  const handleAccept = async (id) => {
    try {
      await updateRequest(id, { status: 'accepted' });
      setRequests(prev => prev.map(r => r._id === id ? { ...r, status: 'accepted' } : r));
      toast.success('Swap request accepted! 🎉');
    } catch { toast.error('Failed to accept request'); }
  };

  const handleDecline = async (id) => {
    try {
      await updateRequest(id, { status: 'declined' });
      setRequests(prev => prev.filter(r => r._id !== id));
      toast.success('Request declined');
    } catch { toast.error('Failed to decline request'); }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-black text-[#1a2340]">
          Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}, {user?.name?.split(' ')[0]}! 👋
        </h1>
        <p className="text-gray-500 mt-1">Here's what's happening with your skill swaps today.</p>
      </motion.div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Swaps', value: user?.totalSwaps ?? 0, icon: <ArrowLeftRight size={20} />, color: '#e8472a' },
          { label: 'Reputation', value: user?.reputation ?? 0, icon: <Star size={20} />, color: '#f59e0b' },
          { label: 'XP Earned', value: user?.xp ?? 0, icon: <Zap size={20} />, color: '#7c3aed' },
          { label: 'Reviews', value: user?.totalReviews ?? 0, icon: <TrendingUp size={20} />, color: '#059669' },
        ].map((stat, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
            <StatCard {...stat} />
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          {/* Pending requests */}
          {!reqLoading && pending.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
              className="ink-card p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-black text-[#1a2340] text-lg">Pending Requests</h2>
                <Link to="/requests" className="text-sm text-[#e8472a] font-semibold flex items-center gap-1 hover:underline">
                  View all <ChevronRight size={14} />
                </Link>
              </div>
              <div className="space-y-4">
                {pending.map(req => (
                  <div key={req._id} className="flex items-start gap-4 p-4 rounded-xl" style={{ background: '#F3ECDB', border: '1px solid rgba(27,42,78,0.12)' }}>
                    <Avatar user={req.from} size="md" showOnline />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-[#1a2340]">{req.from?.name || 'Unknown'}</p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Offers <strong>{req.offeredSkill}</strong> · Wants <strong>{req.requestedSkill}</strong>
                      </p>
                      {req.message && <p className="text-xs text-gray-400 mt-1 line-clamp-1">{req.message}</p>}
                    </div>
                    <div className="flex flex-col gap-2 shrink-0">
                      <button onClick={() => handleAccept(req._id)} className="px-3 py-1.5 bg-[#e8472a] text-white text-xs font-bold rounded-full hover:bg-[#c93d22] transition-colors cursor-pointer">Accept</button>
                      <button onClick={() => handleDecline(req._id)} className="px-3 py-1.5 border border-gray-300 text-gray-600 text-xs font-medium rounded-full hover:bg-gray-50 transition-colors cursor-pointer">Decline</button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Upcoming sessions */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="ink-card p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-black text-[#1a2340] text-lg">Upcoming Sessions</h2>
              <Link to="/sessions" className="text-sm text-[#e8472a] font-semibold flex items-center gap-1 hover:underline">
                View all <ChevronRight size={14} />
              </Link>
            </div>
            {sessionsLoading ? (
              <div className="space-y-3">{[1,2].map(i => <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />)}</div>
            ) : upcoming.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <Calendar size={32} className="mx-auto mb-2 opacity-30" />
                <p className="text-sm">No upcoming sessions</p>
                <Link to="/sessions" className="text-xs text-[#e8472a] font-semibold mt-2 inline-block">Schedule one →</Link>
              </div>
            ) : (
              <div className="space-y-3">
                {upcoming.map(session => (
                  <div key={session._id} className="flex items-center gap-4 p-4 border border-gray-100 rounded-xl hover:bg-gray-50 transition-colors">
                    <div className="w-12 h-12 bg-[#e8472a]/10 rounded-xl flex flex-col items-center justify-center shrink-0">
                      <span className="text-[10px] font-bold text-[#e8472a] uppercase">
                        {new Date(session.scheduledAt).toLocaleString('en', { month: 'short' })}
                      </span>
                      <span className="text-lg font-black text-[#e8472a]">{new Date(session.scheduledAt).getDate()}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-[#1a2340]">{session.skill}</p>
                      <p className="text-xs text-gray-500 flex items-center gap-2 mt-0.5">
                        <Clock size={11} /> {new Date(session.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-[10px] font-semibold">{session.mode || 'Online'}</span>
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>

          {/* Top matches */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-black text-[#1a2340] text-lg">Your Top Matches</h2>
              <Link to="/discover" className="text-sm text-[#e8472a] font-semibold flex items-center gap-1 hover:underline">
                See all <ChevronRight size={14} />
              </Link>
            </div>
            {matchesLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[1,2,3].map(i => <div key={i} className="h-48 bg-gray-100 rounded-2xl animate-pulse" />)}
              </div>
            ) : matches.length === 0 ? (
              <div className="text-center py-10 bg-white rounded-2xl border border-gray-100">
                <Users size={32} className="mx-auto mb-2 text-gray-300" />
                <p className="text-sm text-gray-400">Add skills to your profile to get matched!</p>
                <Link to="/settings" className="text-xs text-[#e8472a] font-semibold mt-2 inline-block">Add skills →</Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {matches.slice(0, 3).map(u => <UserCard key={u._id} user={u} />)}
              </div>
            )}
          </motion.div>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
            className="ink-card overflow-hidden">
            <div className="h-20 bg-gradient-to-r from-[#e8472a] to-[#ff6b4a]" />
            <div className="px-5 pb-5">
              <div className="flex items-end justify-between -mt-7 mb-4">
                <Avatar user={user} size="xl" showOnline className="ring-4 ring-white" />
                <Link to="/settings" className="px-3 py-1.5 border-2 border-gray-200 rounded-full text-xs font-semibold text-[#1a2340] hover:border-[#e8472a] hover:text-[#e8472a] transition-colors">
                  Edit profile
                </Link>
              </div>
              <h3 className="font-black text-[#1a2340]">{user?.name}</h3>
              <p className="text-xs text-gray-500">@{user?.username}</p>
              <p className="text-sm text-gray-600 mt-2 leading-relaxed line-clamp-2">{user?.bio || 'Add a bio to attract better matches!'}</p>
              <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-gray-100 text-center">
                <div><p className="font-black text-[#1a2340]">{user?.totalSwaps ?? 0}</p><p className="text-[10px] text-gray-400">Swaps</p></div>
                <div><p className="font-black text-[#1a2340]">{user?.reputation ?? 0}</p><p className="text-[10px] text-gray-400">Rating</p></div>
                <div><p className="font-black text-[#1a2340]">{user?.xp ?? 0}</p><p className="text-[10px] text-gray-400">XP</p></div>
              </div>
            </div>
          </motion.div>

          {user?.badges?.length > 0 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
              className="ink-card p-5">
              <div className="flex items-center gap-2 mb-4">
                <Award size={18} className="text-[#e8472a]" />
                <h3 className="font-black text-[#1a2340]">Badges</h3>
              </div>
              <div className="space-y-2">
                {user.badges.map(badge => (
                  <div key={badge} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: '#F3ECDB', border: '1px solid rgba(27,42,78,0.12)' }}>
                    <span className="text-xl">{badgeEmojis[badge] || '🏆'}</span>
                    <p className="font-semibold text-sm text-[#1a2340]">{badge}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}
            className="ink-card p-5">
            <h3 className="font-black text-[#1a2340] mb-4">Quick Actions</h3>
            <div className="space-y-2">
              {[
                { to: '/discover', icon: <Users size={16} />, label: 'Find a swap partner', color: '#e8472a' },
                { to: '/messages', icon: <MessageSquare size={16} />, label: 'Open messages', color: '#7c3aed' },
                { to: '/sessions', icon: <Calendar size={16} />, label: 'Schedule a session', color: '#059669' },
                { to: '/community', icon: <BookOpen size={16} />, label: 'Browse community', color: '#0891b2' },
              ].map(action => (
                <Link key={action.to} to={action.to}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-[#F3ECDB] transition-colors group">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0" style={{ backgroundColor: action.color }}>
                    {action.icon}
                  </div>
                  <span className="text-sm font-medium text-[#1a2340]">{action.label}</span>
                  <ChevronRight size={14} className="ml-auto text-gray-400 group-hover:text-[#1a2340] transition-colors" />
                </Link>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
