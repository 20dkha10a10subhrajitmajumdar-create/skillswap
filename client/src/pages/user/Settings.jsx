import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { User, Bell, Shield, Palette, Save, Camera, Sun, Moon, Monitor } from 'lucide-react';
import Avatar from '../../components/ui/Avatar';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { updateProfile } from '../../store/slices/authSlice';
import { toggleDarkMode } from '../../store/slices/uiSlice';
import { updateProfile as updateProfileAPI } from '../../services/userService';
import api from '../../services/api';
import toast from 'react-hot-toast';

const tabs = [
  { id: 'profile', label: 'Profile', icon: <User size={16} /> },
  { id: 'notifications', label: 'Notifications', icon: <Bell size={16} /> },
  { id: 'privacy', label: 'Privacy', icon: <Shield size={16} /> },
  { id: 'appearance', label: 'Appearance', icon: <Palette size={16} /> },
];

export default function Settings() {
  const dispatch = useDispatch();
  const { user } = useSelector(s => s.auth);
  const { darkMode } = useSelector(s => s.ui);
  const [activeTab, setActiveTab] = useState('profile');
  const [isSaving, setIsSaving] = useState(false);
  const [offeredSkills, setOfferedSkills] = useState((user?.skillsOffered || []).map(s => typeof s === 'string' ? s : s?.name || ''));
  const [wantedSkills, setWantedSkills] = useState((user?.skillsWanted || []).map(s => typeof s === 'string' ? s : s?.name || ''));
  const [newSkill, setNewSkill] = useState({ offered: '', wanted: '' });

  const avatarInputRef = useRef(null);

  const getSkillName = (s) => (typeof s === 'string' ? s : s?.name || '');

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      name: user?.name || '',
      username: user?.username || '',
      email: user?.email || '',
      bio: user?.bio || '',
      location: typeof user?.location === 'string' ? user.location : user?.location?.city || '',
      occupation: user?.occupation || '',
    },
  });

  const onSave = async (data) => {
    setIsSaving(true);
    try {
      const payload = {
        name: data.name,
        bio: data.bio,
        location: data.location,
        occupation: data.occupation,
        skillsOffered: offeredSkills.map(s => ({ name: getSkillName(s), level: 'beginner' })),
        skillsWanted: wantedSkills.map(s => ({ name: getSkillName(s), level: 'beginner' })),
      };
      const { data: res } = await updateProfileAPI(payload);
      dispatch(updateProfile(res.data.user));
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save changes');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('avatar', file);
    try {
      const { data } = await api.put('/users/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      dispatch(updateProfile({ avatar: data.data.avatar }));
      toast.success('Photo updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to upload photo');
    } finally {
      e.target.value = '';
    }
  };

  const addSkill = (type) => {
    const val = newSkill[type].trim();
    if (!val) return;
    if (type === 'offered' && !offeredSkills.includes(val)) setOfferedSkills(p => [...p, val]);
    if (type === 'wanted' && !wantedSkills.includes(val)) setWantedSkills(p => [...p, val]);
    setNewSkill(p => ({ ...p, [type]: '' }));
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-black text-[#1a2340]">Settings</h1>
        <p className="text-gray-500 mt-1">Manage your account and preferences</p>
      </motion.div>

      <div className="flex flex-col sm:flex-row gap-6">
        {/* Tab list */}
        <div className="sm:w-52 shrink-0">
          <nav className="ink-card p-2">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={activeTab === tab.id ? { background: '#FF5E3A', color: '#fff', border: '1.5px solid #1B2A4E', boxShadow: '0 2px 0 #1B2A4E', borderRadius: 12 } : {}}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer mb-1 ${
                  activeTab === tab.id ? '' : 'text-gray-600 hover:bg-[#F3ECDB]'
                }`}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab content */}
        <div className="flex-1">
          <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            {activeTab === 'profile' && (
              <form onSubmit={handleSubmit(onSave)} className="space-y-5">
                {/* Avatar */}
                <div className="ink-card p-6">
                  <h2 className="font-bold text-[#1a2340] mb-4">Profile Photo</h2>
                  <div className="flex items-center gap-4">
                    <Avatar user={user} size="xl" />
                    <div>
                      <input
                        ref={avatarInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={handleAvatarChange}
                      />
                      <button type="button"
                        onClick={() => avatarInputRef.current?.click()}
                        className="flex items-center gap-2 px-4 py-2 border-2 border-gray-200 rounded-full text-sm font-semibold text-gray-600 hover:border-[#e8472a] hover:text-[#e8472a] transition-all cursor-pointer">
                        <Camera size={15} /> Change photo
                      </button>
                      <p className="text-xs text-gray-400 mt-1">JPG, PNG, WebP. Max 5MB.</p>
                    </div>
                  </div>
                </div>

                {/* Basic info */}
                <div className="ink-card p-6 space-y-4">
                  <h2 className="font-bold text-[#1a2340]">Basic Information</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input label="Full name" {...register('name')} error={errors.name?.message} />
                    <Input label="Username" {...register('username')} />
                  </div>
                  <Input label="Email" type="email" {...register('email')} />
                  <div>
                    <label className="text-sm font-semibold text-[#1a2340] mb-1.5 block">Bio</label>
                    <textarea
                      rows={3}
                      placeholder="Tell others about yourself..."
                      className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-[#e8472a] outline-none text-sm resize-none"
                      {...register('bio')}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input label="Location" placeholder="City, Country" {...register('location')} />
                    <Input label="Occupation" placeholder="Your job title" {...register('occupation')} />
                  </div>
                </div>

                {/* Skills */}
                <div className="ink-card p-6 space-y-4">
                  <h2 className="font-bold text-[#1a2340]">Skills</h2>
                  <div>
                    <p className="text-sm font-semibold text-[#1a2340] mb-2">I can teach</p>
                    <div className="flex gap-2 mb-2">
                      <input
                        value={newSkill.offered}
                        onChange={e => setNewSkill(p => ({ ...p, offered: e.target.value }))}
                        onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSkill('offered'))}
                        placeholder="Add a skill..."
                        className="flex-1 px-3 py-2 rounded-xl border-2 border-gray-200 focus:border-[#e8472a] outline-none text-sm"
                      />
                      <button type="button" onClick={() => addSkill('offered')} className="px-4 py-2 bg-[#e8472a] text-white text-sm font-semibold rounded-xl cursor-pointer">Add</button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {offeredSkills.map(s => (
                        <span key={s} className="flex items-center gap-1 px-3 py-1 bg-[#e8472a] text-white text-xs rounded-full font-medium">
                          {s} <button type="button" onClick={() => setOfferedSkills(p => p.filter(x => x !== s))} className="ml-1 cursor-pointer hover:opacity-70">×</button>
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-[#1a2340] mb-2">I want to learn</p>
                    <div className="flex gap-2 mb-2">
                      <input
                        value={newSkill.wanted}
                        onChange={e => setNewSkill(p => ({ ...p, wanted: e.target.value }))}
                        onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSkill('wanted'))}
                        placeholder="Add a skill..."
                        className="flex-1 px-3 py-2 rounded-xl border-2 border-gray-200 focus:border-[#1a2340] outline-none text-sm"
                      />
                      <button type="button" onClick={() => addSkill('wanted')} className="px-4 py-2 bg-[#1a2340] text-white text-sm font-semibold rounded-xl cursor-pointer">Add</button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {wantedSkills.map(s => (
                        <span key={s} className="flex items-center gap-1 px-3 py-1 bg-[#1a2340] text-white text-xs rounded-full font-medium">
                          {s} <button type="button" onClick={() => setWantedSkills(p => p.filter(x => x !== s))} className="ml-1 cursor-pointer hover:opacity-70">×</button>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <Button type="submit" loading={isSaving} icon={<Save size={16} />} size="lg">
                  Save Changes
                </Button>
              </form>
            )}

            {activeTab === 'notifications' && (
              <div className="ink-card p-6 space-y-5">
                <h2 className="font-bold text-[#1a2340]">Notification Preferences</h2>
                {[
                  { label: 'Swap requests', desc: 'When someone sends you a swap request', defaultOn: true },
                  { label: 'New messages', desc: 'When you receive a new chat message', defaultOn: true },
                  { label: 'Session reminders', desc: 'Reminders before scheduled sessions', defaultOn: true },
                  { label: 'Badge unlocks', desc: 'When you earn a new achievement badge', defaultOn: true },
                  { label: 'Community activity', desc: 'Likes and comments on your posts', defaultOn: false },
                  { label: 'Weekly digest', desc: 'Weekly summary of your activity', defaultOn: false },
                ].map(item => (
                  <div key={item.label} className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold text-sm text-[#1a2340]">{item.label}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{item.desc}</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0">
                      <input type="checkbox" defaultChecked={item.defaultOn} className="sr-only peer" />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-[#e8472a] after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all" />
                    </label>
                  </div>
                ))}
                <Button onClick={() => toast.success('Preferences saved!')} icon={<Save size={16} />}>Save Preferences</Button>
              </div>
            )}

            {activeTab === 'privacy' && (
              <div className="ink-card p-6 space-y-5">
                <h2 className="font-bold text-[#1a2340]">Privacy Settings</h2>
                {[
                  { label: 'Public profile', desc: 'Anyone can view your profile', defaultOn: true },
                  { label: 'Show location', desc: 'Display your city on your profile', defaultOn: true },
                  { label: 'Show online status', desc: 'Others can see when you are online', defaultOn: true },
                  { label: 'Allow direct messages', desc: 'Anyone can message you', defaultOn: true },
                  { label: 'Appear in search', desc: 'Show in skill discovery results', defaultOn: true },
                ].map(item => (
                  <div key={item.label} className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold text-sm text-[#1a2340]">{item.label}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{item.desc}</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0">
                      <input type="checkbox" defaultChecked={item.defaultOn} className="sr-only peer" />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-[#e8472a] after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all" />
                    </label>
                  </div>
                ))}
                <Button onClick={() => toast.success('Privacy settings saved!')} icon={<Save size={16} />}>Save Privacy Settings</Button>
              </div>
            )}

            {activeTab === 'appearance' && (
              <div className="ink-card p-6 space-y-5">
                <h2 className="font-bold text-[#1a2340]">Appearance</h2>
                <div>
                  <p className="font-semibold text-sm text-[#1a2340] mb-3">Theme</p>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { label: 'Light', icon: <Sun size={16} />, active: !darkMode },
                      { label: 'Dark', icon: <Moon size={16} />, active: darkMode },
                      { label: 'System', icon: <Monitor size={16} />, active: false },
                    ].map(theme => (
                      <button
                        key={theme.label}
                        onClick={() => {
                          if (theme.label === 'Light' && darkMode) dispatch(toggleDarkMode());
                          if (theme.label === 'Dark' && !darkMode) dispatch(toggleDarkMode());
                          if (theme.label === 'System') {
                            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                            if (prefersDark !== darkMode) dispatch(toggleDarkMode());
                          }
                        }}
                        className={`p-4 rounded-xl border-2 text-sm font-semibold transition-all cursor-pointer flex flex-col items-center gap-2 ${
                          theme.active ? 'border-[#e8472a] bg-[#e8472a]/5 text-[#e8472a]' : 'border-gray-200 text-gray-600 hover:border-gray-300'
                        }`}
                      >
                        {theme.icon} {theme.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="font-semibold text-sm text-[#1a2340] mb-3">Language</p>
                  <select className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-[#e8472a] outline-none text-sm bg-white">
                    <option>English</option>
                    <option>Hindi</option>
                    <option>Bengali</option>
                    <option>Spanish</option>
                  </select>
                </div>
                <Button onClick={() => toast.success('Appearance settings saved!')} icon={<Save size={16} />}>Save Settings</Button>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
