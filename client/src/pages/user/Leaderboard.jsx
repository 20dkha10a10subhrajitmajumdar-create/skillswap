import { useState } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Zap, Star, ArrowLeftRight } from 'lucide-react';
import Avatar from '../../components/ui/Avatar';
import { useSelector } from 'react-redux';
import useFetch from '../../hooks/useFetch';
import { getLeaderboard } from '../../services/userService';

const medals = { 1: '🥇', 2: '🥈', 3: '🥉' };
const sortOptions = [
  { label: 'XP', key: 'xp' },
  { label: 'Swaps', key: 'swaps' },
  { label: 'Reputation', key: 'reputation' },
];

export default function Leaderboard() {
  const { user } = useSelector(s => s.auth);
  const [sortBy, setSortBy] = useState('xp');
  const { data, loading } = useFetch(() => getLeaderboard({ sort: sortBy, limit: 20 }), [sortBy]);

  const users = data?.users || data || [];
  const myRank = users.findIndex(u => u._id === user?._id) + 1;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-2xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-black text-[#1a2340]">Leaderboard</h1>
        <p className="text-gray-500 mt-1">Top skill exchangers in the community</p>
      </motion.div>

      {/* Sort tabs */}
      <div className="flex gap-2 mb-6">
        {sortOptions.map(opt => (
          <button key={opt.key} onClick={() => setSortBy(opt.key)}
            style={sortBy === opt.key ? { background: '#FF5E3A', color: '#fff', border: '1.5px solid #1B2A4E', boxShadow: '0 2px 0 #1B2A4E' } : { background: 'white', color: 'rgba(27,42,78,0.65)', border: '1.5px solid rgba(27,42,78,0.25)' }}
            className="px-4 py-2 rounded-full text-sm font-semibold transition-all cursor-pointer">
            {opt.label}
          </button>
        ))}
      </div>

      {/* Top 3 podium */}
      {!loading && users.length >= 3 && (
        <div className="flex items-end justify-center gap-3 mb-8">
          {[users[1], users[0], users[2]].map((u, idx) => {
            const rank = idx === 0 ? 2 : idx === 1 ? 1 : 3;
            const heights = { 1: 'h-28', 2: 'h-20', 3: 'h-16' };
            return (
              <motion.div key={u._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }}
                className="flex flex-col items-center gap-2">
                <span className="text-2xl">{medals[rank]}</span>
                <Avatar user={u} size="lg" />
                <p className="text-xs font-bold text-[#1a2340] text-center truncate max-w-[80px]">{u.name?.split(' ')[0]}</p>
                <div className={`${heights[rank]} w-20 rounded-t-2xl flex flex-col items-center justify-end pb-3 ${rank === 1 ? 'bg-[#e8472a]' : rank === 2 ? 'bg-[#1a2340]' : 'bg-gray-300'}`}>
                  <p className="text-white text-xs font-black">#{rank}</p>
                  <p className="text-white/80 text-[10px]">{sortBy === 'xp' ? `${u.xp} XP` : sortBy === 'swaps' ? `${u.totalSwaps} swaps` : `★ ${u.reputation}`}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Full list */}
      {loading ? (
        <div className="space-y-3">{[1,2,3,4,5].map(i => <div key={i} className="h-16 bg-gray-100 rounded-2xl animate-pulse" />)}</div>
      ) : (
        <div className="space-y-2">
          {users.map((u, i) => {
            const rank = i + 1;
            const isMe = u._id === user?._id;
            return (
              <motion.div key={u._id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}
                className={`flex items-center gap-4 p-4 rounded-2xl transition-all ${isMe ? 'ink-card' : ''}`}
                style={!isMe ? { background: 'white', border: '1.5px solid rgba(27,42,78,0.12)', borderRadius: 18 } : { background: 'rgba(255,94,58,0.06)' }}>
                <div className="w-8 text-center">
                  {medals[rank] ? (
                    <span className="text-lg">{medals[rank]}</span>
                  ) : (
                    <span className="text-sm font-black text-gray-400">#{rank}</span>
                  )}
                </div>
                <Avatar user={u} size="md" showOnline={u.isOnline} />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm text-[#1a2340] truncate">{u.name} {isMe && <span className="text-[#e8472a] text-xs">(you)</span>}</p>
                  <p className="text-xs text-gray-400">@{u.username}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-black text-[#1a2340] text-sm flex items-center gap-1 justify-end">
                    {sortBy === 'xp' && <><Zap size={12} className="text-[#e8472a]" /> {u.xp}</>}
                    {sortBy === 'swaps' && <><ArrowLeftRight size={12} className="text-[#e8472a]" /> {u.totalSwaps}</>}
                    {sortBy === 'reputation' && <><Star size={12} className="text-amber-500" /> {u.reputation}</>}
                  </p>
                </div>
              </motion.div>
            );
          })}
          {users.length === 0 && (
            <div className="text-center py-16 text-gray-400">
              <Trophy size={32} className="mx-auto mb-2 opacity-30" />
              <p className="text-sm">No data yet — start swapping skills!</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
