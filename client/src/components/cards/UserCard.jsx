import { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Zap, ArrowLeftRight, MessageSquare, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Avatar from '../ui/Avatar';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { createRequest } from '../../services/requestService';
import { createOrGetConversation } from '../../services/messageService';
import toast from 'react-hot-toast';

const getSkillName = (s) => (typeof s === 'string' ? s : s?.name || '');

const getLocation = (location) => {
  if (!location) return null;
  if (typeof location === 'string') return location.split(',')[0];
  if (location.city) return location.city;
  return null;
};

export default function UserCard({ user, showMatch = true }) {
  const navigate = useNavigate();
  const { user: currentUser } = useSelector(s => s.auth);
  const [requested, setRequested] = useState(false);
  const [requesting, setRequesting] = useState(false);

  const userId = user._id || user.id;
  const location = getLocation(user.location);
  const offeredSkills = (user.skillsOffered || []).map(getSkillName).filter(Boolean);
  const wantedSkills = (user.skillsWanted || []).map(getSkillName).filter(Boolean);

  const handleRequest = async (e) => {
    e.stopPropagation();
    if (requested || requesting) return;

    const myFirstSkill = (currentUser?.skillsOffered?.[0]);
    const theirFirstSkill = offeredSkills[0];

    if (!theirFirstSkill) {
      toast.error('This user has no skills listed to swap');
      return;
    }

    setRequesting(true);
    try {
      await createRequest({
        to: userId,
        offeredSkill: myFirstSkill ? getSkillName(myFirstSkill) : 'Open to discuss',
        requestedSkill: theirFirstSkill,
      });
      setRequested(true);
      toast.success(`Swap request sent to ${user.name}!`);
    } catch (err) {
      if (err.response?.status === 400) {
        toast.error(err.response.data?.message || 'Request already sent');
        setRequested(true);
      } else {
        toast.error('Failed to send request');
      }
    } finally {
      setRequesting(false);
    }
  };

  const handleMessage = async (e) => {
    e.stopPropagation();
    try {
      await createOrGetConversation(userId);
      navigate('/messages');
    } catch {
      toast.error('Could not open conversation');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="ink-card p-5 cursor-pointer"
      onClick={() => navigate(`/profile/${userId}`)}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <Avatar user={user} size="md" showOnline />
          <div>
            <h3 className="font-bold text-[#1a2340] text-sm">{user.name}</h3>
            <p className="text-xs text-gray-500 flex items-center gap-1">
              <MapPin size={11} />
              {location || 'Anywhere'}
            </p>
          </div>
        </div>
        {showMatch && user.matchPercent != null && (
          <div className="flex flex-col items-end">
            <span className="text-lg font-black text-[#e8472a]">{user.matchPercent}%</span>
            <span className="text-[10px] text-gray-400">match</span>
          </div>
        )}
      </div>

      {/* Bio */}
      {user.bio && <p className="text-xs text-gray-500 line-clamp-2 mb-3">{user.bio}</p>}

      {/* Skills */}
      <div className="space-y-2 mb-4">
        <div>
          <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Teaches</span>
          <div className="flex flex-wrap gap-1 mt-1">
            {offeredSkills.slice(0, 2).map(skill => (
              <Badge key={skill} color="primary" className="text-[11px]">{skill}</Badge>
            ))}
            {offeredSkills.length > 2 && (
              <span className="text-[11px] text-gray-400 self-center">+{offeredSkills.length - 2}</span>
            )}
            {offeredSkills.length === 0 && <span className="text-[11px] text-gray-300">None listed</span>}
          </div>
        </div>
        <div>
          <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Wants to learn</span>
          <div className="flex flex-wrap gap-1 mt-1">
            {wantedSkills.slice(0, 2).map(skill => (
              <Badge key={skill} color="secondary" className="text-[11px] bg-[#1a2340]/5 text-[#1a2340]">{skill}</Badge>
            ))}
            {wantedSkills.length === 0 && <span className="text-[11px] text-gray-300">None listed</span>}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-3" style={{ borderTop: '1px dashed rgba(27,42,78,0.18)' }}>
        <div className="flex items-center gap-3 text-xs text-gray-500">
          <span className="flex items-center gap-1">
            <Star size={12} className="text-amber-400 fill-amber-400" />
            {user.reputation?.toFixed(1) || '—'}
          </span>
          <span className="flex items-center gap-1">
            <Zap size={12} className="text-[#e8472a]" />
            {user.xp || 0} XP
          </span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleMessage}
            className="p-2 rounded-full hover:bg-gray-100 text-gray-500 transition-colors cursor-pointer"
            title="Message"
          >
            <MessageSquare size={15} />
          </button>
          <Button
            size="sm"
            variant={requested ? 'ghost' : 'primary'}
            onClick={handleRequest}
            disabled={requested || requesting}
            loading={requesting}
            className="text-xs"
          >
            {requested ? '✓ Sent' : <><ArrowLeftRight size={13} /> Swap</>}
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
