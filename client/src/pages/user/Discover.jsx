import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Search, X, SlidersHorizontal, TrendingUp } from 'lucide-react';
import UserCard from '../../components/cards/UserCard';
import { searchUsers, getMatches } from '../../services/userService';

const skillCategories = [
  { name: 'Technology', icon: '💻' },
  { name: 'Music', icon: '🎵' },
  { name: 'Design', icon: '🎨' },
  { name: 'Language', icon: '🌍' },
  { name: 'Fitness', icon: '💪' },
  { name: 'Cooking', icon: '🍳' },
  { name: 'Business', icon: '💼' },
  { name: 'Arts', icon: '✏️' },
];

const levels = ['All', 'Beginner', 'Intermediate', 'Expert'];
const trendingSkills = ['Python', 'Guitar', 'UI/UX', 'Spanish', 'Yoga', 'Photography'];

export default function Discover() {
  const [search, setSearch] = useState('');
  const [teachSearch, setTeachSearch] = useState('');
  const [learnSearch, setLearnSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('All');
  const [showFilters, setShowFilters] = useState(false);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const hasFilters = search || teachSearch || learnSearch || selectedCategory || selectedLevel !== 'All';
      if (hasFilters) {
        const params = {};
        const q = [search, selectedCategory].filter(Boolean).join(' ');
        if (q) params.q = q;
        if (teachSearch) params.teach = teachSearch;
        if (learnSearch) params.learn = learnSearch;
        if (selectedLevel !== 'All') params.level = selectedLevel.toLowerCase();
        const { data } = await searchUsers(params);
        setUsers(data.data || []);
      } else {
        const { data } = await getMatches();
        setUsers(data.data?.matches || data.data || []);
      }
    } catch {
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [search, teachSearch, learnSearch, selectedCategory, selectedLevel]);

  useEffect(() => {
    const timer = setTimeout(fetchUsers, 300);
    return () => clearTimeout(timer);
  }, [fetchUsers]);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-black text-[#1a2340]">Discover Swap Partners</h1>
        <p className="text-gray-500 mt-1">Find people whose skills perfectly complement yours</p>
      </motion.div>

      {/* Search + Filters */}
      <div className="ink-card p-4 mb-6">
        {/* General search */}
        <div className="flex gap-3 mb-3">
          <div className="flex-1 relative">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, bio..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ width: '100%', paddingLeft: 42, paddingRight: 16, paddingTop: 11, paddingBottom: 11, borderRadius: 12, border: '1.5px solid #1B2A4E', background: 'white', fontFamily: 'DM Sans, sans-serif', fontSize: 14, color: '#1B2A4E', outline: 'none', boxSizing: 'border-box' }}
              onFocus={e => e.target.style.borderColor = '#FF5E3A'}
              onBlur={e => e.target.style.borderColor = '#1B2A4E'}
            />
          </div>
          <button onClick={() => setShowFilters(v => !v)}
            style={showFilters ? { background: 'rgba(255,94,58,0.08)', border: '1.5px solid #FF5E3A', color: '#FF5E3A', boxShadow: '0 2px 0 rgba(255,94,58,0.3)' } : { background: 'white', border: '1.5px solid #1B2A4E', color: '#1B2A4E' }}
            className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer">
            <SlidersHorizontal size={16} />
            <span className="hidden sm:block">Filters</span>
          </button>
        </div>

        {/* Skill-specific search row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-base">🎓</span>
            <input
              type="text"
              placeholder="Skill I can teach..."
              value={teachSearch}
              onChange={e => setTeachSearch(e.target.value)}
              style={{ width: '100%', paddingLeft: 42, paddingRight: teachSearch ? 36 : 16, paddingTop: 11, paddingBottom: 11, borderRadius: 12, border: '1.5px solid rgba(255,94,58,0.4)', background: 'rgba(255,94,58,0.04)', fontFamily: 'DM Sans, sans-serif', fontSize: 14, color: '#1B2A4E', outline: 'none', boxSizing: 'border-box' }}
              onFocus={e => e.target.style.borderColor = '#FF5E3A'}
              onBlur={e => e.target.style.borderColor = 'rgba(255,94,58,0.4)'}
            />
            {teachSearch && (
              <button onClick={() => setTeachSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-400 cursor-pointer">
                <X size={14} />
              </button>
            )}
          </div>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-base">📚</span>
            <input
              type="text"
              placeholder="Skill I want to learn..."
              value={learnSearch}
              onChange={e => setLearnSearch(e.target.value)}
              style={{ width: '100%', paddingLeft: 42, paddingRight: learnSearch ? 36 : 16, paddingTop: 11, paddingBottom: 11, borderRadius: 12, border: '1.5px solid rgba(196,238,79,0.6)', background: 'rgba(196,238,79,0.06)', fontFamily: 'DM Sans, sans-serif', fontSize: 14, color: '#1B2A4E', outline: 'none', boxSizing: 'border-box' }}
              onFocus={e => e.target.style.borderColor = '#1B2A4E'}
              onBlur={e => e.target.style.borderColor = 'rgba(196,238,79,0.6)'}
            />
            {learnSearch && (
              <button onClick={() => setLearnSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-400 cursor-pointer">
                <X size={14} />
              </button>
            )}
          </div>
        </div>
        <p style={{ fontSize: 11, color: 'rgba(27,42,78,0.45)', marginTop: 8 }}>
          "I can teach" finds people who want to learn that skill &nbsp;·&nbsp; "I want to learn" finds people who can teach it
        </p>

        {showFilters && (
          <div className="mt-4 pt-4" style={{ borderTop: '1px dashed rgba(27,42,78,0.18)' }}>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Experience Level</p>
            <div className="flex flex-wrap gap-2">
              {levels.map(lvl => (
                <button key={lvl} onClick={() => setSelectedLevel(lvl)}
                  style={selectedLevel === lvl ? { background: '#FF5E3A', color: 'white', border: '1.5px solid #1B2A4E', boxShadow: '0 2px 0 #1B2A4E' } : { background: 'white', color: 'rgba(27,42,78,0.65)', border: '1.5px solid rgba(27,42,78,0.25)' }}
                  className="px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer">
                  {lvl}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Trending skills */}
      <div className="mb-6">
        <p style={{ fontFamily: 'Caveat, cursive', fontSize: 17, color: '#FF5E3A', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
          <TrendingUp size={14} /> Trending skills
        </p>
        <div className="flex flex-wrap gap-2">
          {trendingSkills.map(skill => (
            <button key={skill} onClick={() => setSearch(search === skill ? '' : skill)}
              style={search === skill
                ? { background: '#FF5E3A', color: 'white', border: '1.5px solid #1B2A4E', boxShadow: '0 2px 0 #1B2A4E' }
                : { background: 'white', color: 'rgba(27,42,78,0.65)', border: '1.5px solid rgba(27,42,78,0.25)' }}
              className="px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer">
              {skill}
            </button>
          ))}
          {(search || teachSearch || learnSearch) && (
            <button onClick={() => { setSearch(''); setTeachSearch(''); setLearnSearch(''); }}
              className="px-3 py-1.5 rounded-full text-xs font-semibold text-gray-400 flex items-center gap-1 hover:text-red-500 cursor-pointer">
              <X size={12} /> Clear all
            </button>
          )}
        </div>
      </div>

      {/* Categories */}
      <div className="grid grid-cols-4 sm:grid-cols-8 gap-3 mb-8">
        {skillCategories.map(cat => (
          <button key={cat.name} onClick={() => setSelectedCategory(selectedCategory === cat.name ? '' : cat.name)}
            style={selectedCategory === cat.name
              ? { border: '1.5px solid #1B2A4E', background: '#F3ECDB', boxShadow: '0 2px 0 #1B2A4E' }
              : { border: '1.5px solid rgba(27,42,78,0.18)', background: 'white' }}
            className="flex flex-col items-center gap-1.5 p-3 rounded-2xl transition-all cursor-pointer">
            <span className="text-2xl">{cat.icon}</span>
            <span style={{ fontSize: 10, fontWeight: 600, color: '#1B2A4E' }}>{cat.name.split(' ')[0]}</span>
          </button>
        ))}
      </div>

      {/* Results */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm font-semibold text-gray-500">
          {loading ? 'Searching...' : `${users.length} ${users.length === 1 ? 'match' : 'matches'} found`}
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1,2,3,4,5,6].map(i => <div key={i} className="h-52 bg-gray-100 rounded-2xl animate-pulse" />)}
        </div>
      ) : users.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: '#F3ECDB', border: '1.5px solid #1B2A4E', boxShadow: '0 3px 0 #1B2A4E' }}>
            <Search size={32} color="rgba(27,42,78,0.3)" />
          </div>
          <h3 className="font-black text-[#1a2340] mb-1" style={{ fontFamily: 'Fraunces, serif' }}>No matches found</h3>
          <p className="text-sm text-gray-400">Try different search terms or add more skills to your profile</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {users.map((u, i) => (
            <motion.div key={u._id || u.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <UserCard user={u} />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
