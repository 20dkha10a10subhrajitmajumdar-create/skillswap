import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, BarChart2, Flag, Shield, Ban, CheckCircle } from 'lucide-react';
import Avatar from '../../components/ui/Avatar';
import { getStats, getUsers, banUser, unbanUser } from '../../services/adminService';
import toast from 'react-hot-toast';

const tabs = ['Overview', 'Users', 'Reports'];

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('Overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [statsRes, usersRes] = await Promise.all([getStats(), getUsers()]);
        setStats(statsRes.data.data);
        setUsers(usersRes.data.data?.users || usersRes.data.data || []);
      } catch { toast.error('Failed to load admin data'); }
      finally { setLoading(false); }
    };
    fetchData();
  }, []);

  const handleBan = async (id, isBanned) => {
    try {
      if (isBanned) { await unbanUser(id); toast.success('User unbanned'); }
      else { await banUser(id, { reason: 'Admin action' }); toast.success('User banned'); }
      setUsers(prev => prev.map(u => u._id === id ? { ...u, isBanned: !isBanned } : u));
    } catch { toast.error('Action failed'); }
  };

  const statCards = stats ? [
    { label: 'Total Users', value: stats.totalUsers ?? 0, icon: <Users size={20} />, color: '#e8472a' },
    { label: 'Active Users', value: stats.activeUsers ?? 0, icon: <CheckCircle size={20} />, color: '#059669' },
    { label: 'Completed Swaps', value: stats.completedSwaps ?? 0, icon: <BarChart2 size={20} />, color: '#7c3aed' },
    { label: 'Pending Reports', value: stats.pendingReports ?? 0, icon: <Flag size={20} />, color: '#f59e0b' },
  ] : [];

  const formatGrowthLabel = (item) => {
    if (!item._id) return '';
    const { year, month } = item._id;
    return new Date(year, month - 1).toLocaleString('default', { month: 'short' });
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <div className="flex items-center gap-3 mb-1">
          <Shield size={24} className="text-[#e8472a]" />
          <h1 className="text-2xl sm:text-3xl font-black text-[#1a2340]">Admin Panel</h1>
        </div>
        <p className="text-gray-500">Platform management and analytics</p>
      </motion.div>

      <div className="flex gap-1 p-1.5 mb-6 ink-card">
        {tabs.map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            style={activeTab === tab ? { background: '#1B2A4E', color: '#F3ECDB', border: '1.5px solid #1B2A4E', boxShadow: '0 2px 0 rgba(27,42,78,0.4)', borderRadius: 12 } : {}}
            className={`flex-1 py-2.5 text-sm font-semibold rounded-xl transition-all cursor-pointer ${activeTab === tab ? '' : 'text-gray-500 hover:text-[#1a2340]'}`}>
            {tab}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <div key={i} className="h-28 bg-gray-100 rounded-2xl animate-pulse" />)}
        </div>
      ) : (
        <>
          {activeTab === 'Overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {statCards.map((card, i) => (
                  <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                    className="ink-card p-5">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white mb-3" style={{ backgroundColor: card.color }}>
                      {card.icon}
                    </div>
                    <p className="text-2xl font-black text-[#1a2340]">{card.value}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{card.label}</p>
                  </motion.div>
                ))}
              </div>
              {stats?.userGrowth?.length > 0 && (
                <div className="ink-card p-6">
                  <h3 className="font-black text-[#1a2340] mb-4">User Growth (Last 6 Months)</h3>
                  <div className="flex items-end gap-3 h-32">
                    {stats.userGrowth.map((item, i) => {
                      const max = Math.max(...stats.userGrowth.map(d => d.count), 1);
                      const height = Math.max((item.count / max) * 100, 4);
                      return (
                        <div key={i} className="flex-1 flex flex-col items-center gap-1">
                          <span className="text-xs font-bold text-gray-600">{item.count}</span>
                          <div className="w-full rounded-t-lg bg-[#e8472a]/80" style={{ height: `${height}%` }} />
                          <span className="text-[10px] text-gray-400">{formatGrowthLabel(item)}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'Users' && (
            <div className="ink-card overflow-hidden">
              <div className="p-5 border-b border-gray-100">
                <h3 className="font-black text-[#1a2340]">All Users ({users.length})</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      {['User', 'Role', 'Swaps', 'XP', 'Status', 'Action'].map(h => (
                        <th key={h} className="text-left text-xs font-bold text-gray-400 uppercase tracking-wider px-5 py-3">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {users.map(u => (
                      <tr key={u._id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <Avatar user={u} size="sm" />
                            <div>
                              <p className="font-semibold text-sm text-[#1a2340]">{u.name}</p>
                              <p className="text-xs text-gray-400">{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3">
                          <span className={`text-xs font-bold px-2 py-1 rounded-full ${u.role === 'admin' ? 'bg-[#e8472a]/10 text-[#e8472a]' : 'bg-gray-100 text-gray-600'}`}>{u.role}</span>
                        </td>
                        <td className="px-5 py-3 text-sm text-gray-600">{u.totalSwaps}</td>
                        <td className="px-5 py-3 text-sm text-gray-600">{u.xp}</td>
                        <td className="px-5 py-3">
                          <span className={`text-xs font-bold px-2 py-1 rounded-full ${u.isBanned ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                            {u.isBanned ? 'Banned' : 'Active'}
                          </span>
                        </td>
                        <td className="px-5 py-3">
                          <button onClick={() => handleBan(u._id, u.isBanned)}
                            className={`flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-full transition-colors cursor-pointer ${u.isBanned ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-red-100 text-red-700 hover:bg-red-200'}`}>
                            <Ban size={12} /> {u.isBanned ? 'Unban' : 'Ban'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {users.length === 0 && <div className="text-center py-12 text-gray-400 text-sm">No users found</div>}
              </div>
            </div>
          )}

          {activeTab === 'Reports' && (
            <div className="text-center py-20">
              <Flag size={32} className="mx-auto mb-2 text-gray-300" />
              <p className="text-gray-400 text-sm">No pending reports</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
