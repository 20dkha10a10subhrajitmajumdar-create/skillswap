import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useSelector } from 'react-redux';
import {
  MapPin, Briefcase, Star, Zap, ArrowLeftRight, MessageSquare,
  Edit, CheckCircle, UserPlus, UserMinus
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';
import Avatar from '../../components/ui/Avatar';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import StarRating from '../../components/ui/StarRating';
import Modal from '../../components/ui/Modal';
import { getProfile, followUser } from '../../services/userService';
import { createRequest } from '../../services/requestService';
import { createOrGetConversation } from '../../services/messageService';
import api from '../../services/api';

const tabs = ['About', 'Skills', 'Reviews', 'Sessions'];

export default function Profile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useSelector(s => s.auth);

  const isOwn = !id || id === currentUser?._id?.toString() || id === currentUser?.id;

  const [profileUser, setProfileUser] = useState(isOwn ? currentUser : null);
  const [reviews, setReviews] = useState([]);
  const [reviewStats, setReviewStats] = useState(null);
  const [loading, setLoading] = useState(!isOwn);
  const [activeTab, setActiveTab] = useState('About');
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestSent, setRequestSent] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);

  // Swap request form state
  const [offeredSkill, setOfferedSkill] = useState('');
  const [requestedSkill, setRequestedSkill] = useState('');
  const [requestMessage, setRequestMessage] = useState('');
  const [sendingRequest, setSendingRequest] = useState(false);

  const targetId = isOwn ? currentUser?._id : id;

  useEffect(() => {
    if (isOwn) {
      setProfileUser(currentUser);
      setLoading(false);
      return;
    }
    if (!id) return;
    setLoading(true);
    getProfile(id)
      .then(res => {
        const u = res.data.data?.user || res.data.data;
        setProfileUser(u);
        const followers = u.followers || [];
        setIsFollowing(followers.some(f => f === currentUser?._id || f?._id === currentUser?._id));
      })
      .catch(() => toast.error('Failed to load profile'))
      .finally(() => setLoading(false));
  }, [id, isOwn, currentUser]);

  // Fetch reviews when Reviews tab is opened
  useEffect(() => {
    if (activeTab === 'Reviews' && targetId) {
      Promise.all([
        api.get(`/reviews/user/${targetId}`),
        api.get(`/reviews/stats/${targetId}`),
      ]).then(([revRes, statsRes]) => {
        setReviews(revRes.data.data || []);
        setReviewStats(statsRes.data.data || null);
      }).catch(() => {});
    }
  }, [activeTab, targetId]);

  const handleFollow = async () => {
    if (!profileUser?._id) return;
    setFollowLoading(true);
    try {
      await followUser(profileUser._id);
      setIsFollowing(prev => !prev);
      toast.success(isFollowing ? `Unfollowed ${profileUser.name}` : `Following ${profileUser.name}!`);
    } catch {
      toast.error('Failed to update follow status');
    } finally {
      setFollowLoading(false);
    }
  };

  const handleMessage = async () => {
    if (!profileUser?._id) return;
    try {
      await createOrGetConversation(profileUser._id);
      navigate('/messages');
    } catch {
      toast.error('Could not open conversation');
    }
  };

  const handleSendRequest = async () => {
    if (!offeredSkill || !requestedSkill) {
      toast.error('Please select both skills');
      return;
    }
    setSendingRequest(true);
    try {
      await createRequest({
        to: profileUser._id,
        offeredSkill,
        requestedSkill,
        message: requestMessage,
      });
      setRequestSent(true);
      setShowRequestModal(false);
      toast.success('Swap request sent!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send request');
    } finally {
      setSendingRequest(false);
    }
  };

  const getSkillName = (skill) => (typeof skill === 'string' ? skill : skill?.name || '');

  if (loading) {
    return (
      <div className="p-6 max-w-4xl mx-auto space-y-4">
        <div className="h-64 bg-gray-100 rounded-2xl animate-pulse" />
        <div className="h-12 bg-gray-100 rounded-2xl animate-pulse" />
        <div className="h-48 bg-gray-100 rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (!profileUser) {
    return (
      <div className="p-8 text-center text-gray-400">
        <p>User not found.</p>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto">
      {/* Cover + Avatar */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="ink-card overflow-hidden mb-6">
        <div className="h-36 sm:h-48 relative"
          style={profileUser.coverImage ? { backgroundImage: `url(${profileUser.coverImage})`, backgroundSize: 'cover', backgroundPosition: 'center' } : { background: 'linear-gradient(135deg, #1B2A4E 0%, #2d3a5e 60%, rgba(255,94,58,0.5) 100%)' }}>
          {isOwn && (
            <Link to="/settings" className="absolute top-4 right-4 p-2 bg-white/20 backdrop-blur rounded-full text-white hover:bg-white/30 transition-colors">
              <Edit size={16} />
            </Link>
          )}
        </div>
        <div className="px-6 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 -mt-10 mb-4">
            <Avatar user={profileUser} size="2xl" showOnline className="ring-4 ring-white" />
            <div className="flex gap-3 flex-wrap">
              {!isOwn ? (
                <>
                  <Button variant="outline" icon={<MessageSquare size={16} />} onClick={handleMessage}>
                    Message
                  </Button>
                  <Button variant="outline"
                    icon={isFollowing ? <UserMinus size={16} /> : <UserPlus size={16} />}
                    onClick={handleFollow}
                    loading={followLoading}>
                    {isFollowing ? 'Unfollow' : 'Follow'}
                  </Button>
                  <Button icon={<ArrowLeftRight size={16} />}
                    onClick={() => setShowRequestModal(true)}
                    disabled={requestSent}>
                    {requestSent ? '✓ Request Sent' : 'Request Swap'}
                  </Button>
                </>
              ) : (
                <Link to="/settings">
                  <Button variant="outline" icon={<Edit size={16} />}>Edit Profile</Button>
                </Link>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black text-[#1a2340]">{profileUser.name}</h1>
                {profileUser.emailVerified && <CheckCircle size={18} className="text-blue-500 fill-blue-500" />}
              </div>
              <p className="text-gray-500 text-sm">@{profileUser.username}</p>
              {profileUser.bio && <p className="text-gray-600 text-sm mt-2 max-w-lg leading-relaxed">{profileUser.bio}</p>}
              <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-gray-500">
                {profileUser.location?.city && (
                  <span className="flex items-center gap-1"><MapPin size={14} /> {profileUser.location.city}</span>
                )}
                {typeof profileUser.location === 'string' && profileUser.location && (
                  <span className="flex items-center gap-1"><MapPin size={14} /> {profileUser.location}</span>
                )}
                {profileUser.occupation && (
                  <span className="flex items-center gap-1"><Briefcase size={14} /> {profileUser.occupation}</span>
                )}
              </div>
            </div>

            <div className="flex gap-6 sm:flex-col sm:gap-2 text-center sm:text-right">
              <div>
                <p className="text-2xl font-black text-[#1a2340]">{profileUser.totalSwaps || 0}</p>
                <p className="text-xs text-gray-400">Swaps</p>
              </div>
              <div>
                <StarRating rating={profileUser.reputation || 0} showValue />
              </div>
              <div>
                <p className="text-lg font-black text-[#e8472a] flex items-center gap-1">
                  <Zap size={16} />{profileUser.xp || 0}
                </p>
                <p className="text-xs text-gray-400">XP</p>
              </div>
            </div>
          </div>

          {profileUser.badges?.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {profileUser.badges.map(badge => (
                <span key={badge} className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-100 text-amber-800 text-xs font-semibold rounded-full">
                  🏆 {badge}
                </span>
              ))}
            </div>
          )}
        </div>
      </motion.div>

      {/* Tabs */}
      <div className="flex gap-1 p-1.5 mb-6 ink-card">
        {tabs.map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            style={activeTab === tab ? { background: '#FF5E3A', color: '#fff', border: '1.5px solid #1B2A4E', boxShadow: '0 2px 0 #1B2A4E', borderRadius: 12 } : {}}
            className={`flex-1 py-2.5 text-sm font-semibold rounded-xl transition-all cursor-pointer ${
              activeTab === tab ? '' : 'text-gray-500 hover:text-[#1a2340]'
            }`}>
            {tab}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
        {activeTab === 'About' && (
          <div className="ink-card p-6 space-y-4">
            <div>
              <h3 className="font-bold text-[#1a2340] mb-2">About</h3>
              <p className="text-gray-600 text-sm leading-relaxed">{profileUser.bio || 'No bio added yet.'}</p>
            </div>
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-100">
              {[
                { label: 'Location', value: profileUser.location?.city || (typeof profileUser.location === 'string' ? profileUser.location : '—') },
                { label: 'Occupation', value: profileUser.occupation || '—' },
                { label: 'Joined', value: profileUser.createdAt ? formatDistanceToNow(new Date(profileUser.createdAt), { addSuffix: true }) : 'Recently' },
                { label: 'Followers', value: profileUser.followerCount ?? (profileUser.followers?.length ?? 0) },
              ].map(item => (
                <div key={item.label}>
                  <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">{item.label}</p>
                  <p className="text-sm text-[#1a2340] font-semibold mt-0.5">{item.value}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'Skills' && (
          <div className="space-y-4">
            <div className="ink-card p-6">
              <h3 className="font-bold text-[#1a2340] mb-4 flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#e8472a]" /> Skills I Can Teach
              </h3>
              <div className="flex flex-wrap gap-2">
                {(profileUser.skillsOffered || []).length === 0
                  ? <p className="text-sm text-gray-400">No skills added yet</p>
                  : (profileUser.skillsOffered || []).map((skill, i) => (
                    <Badge key={i} color="primary" className="text-sm px-4 py-1.5">{getSkillName(skill)}</Badge>
                  ))}
              </div>
            </div>
            <div className="ink-card p-6">
              <h3 className="font-bold text-[#1a2340] mb-4 flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#1a2340]" /> Skills I Want to Learn
              </h3>
              <div className="flex flex-wrap gap-2">
                {(profileUser.skillsWanted || []).length === 0
                  ? <p className="text-sm text-gray-400">No skills added yet</p>
                  : (profileUser.skillsWanted || []).map((skill, i) => (
                    <Badge key={i} color="secondary" className="text-sm px-4 py-1.5">{getSkillName(skill)}</Badge>
                  ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'Reviews' && (
          <div className="space-y-4">
            <div className="ink-card p-5 flex items-center justify-between">
              <div>
                <p className="text-4xl font-black text-[#1a2340]">{profileUser.reputation?.toFixed(1) || '—'}</p>
                <StarRating rating={profileUser.reputation || 0} />
                <p className="text-xs text-gray-400 mt-1">{reviews.length} reviews</p>
              </div>
              {reviewStats && (
                <div className="space-y-1">
                  {[5,4,3,2,1].map(n => (
                    <div key={n} className="flex items-center gap-2">
                      <span className="text-xs text-gray-400 w-2">{n}</span>
                      <div className="w-24 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-amber-400 rounded-full"
                          style={{ width: `${((reviewStats.distribution?.[n] || 0) / (reviews.length || 1)) * 100}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {reviews.length === 0 && (
              <div className="ink-card p-8 text-center">
                <p className="text-gray-400 text-sm">No reviews yet</p>
              </div>
            )}

            {reviews.map(review => (
              <div key={review._id} className="ink-card p-5">
                <div className="flex items-start gap-3 mb-3">
                  <Avatar user={review.reviewer} size="sm" />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-sm text-[#1a2340]">{review.reviewer?.name}</p>
                      <span className="text-xs text-gray-400">
                        {review.createdAt ? formatDistanceToNow(new Date(review.createdAt), { addSuffix: true }) : ''}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <StarRating rating={review.rating} size={12} showValue={false} />
                      {review.skill && <Badge color="gray" className="text-[10px]">{review.skill}</Badge>}
                    </div>
                  </div>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">"{review.text}"</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'Sessions' && (
          <div className="ink-card p-6">
            <p className="text-sm text-gray-500 text-center py-8">Session history coming soon</p>
          </div>
        )}
      </motion.div>

      {/* Swap request modal */}
      <Modal isOpen={showRequestModal} onClose={() => setShowRequestModal(false)} title="Send Swap Request">
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-4 rounded-xl" style={{ background: '#F3ECDB', border: '1px solid rgba(27,42,78,0.15)' }}>
            <Avatar user={profileUser} size="md" />
            <div>
              <p className="font-bold text-sm">{profileUser.name}</p>
              <p className="text-xs text-gray-500">
                Teaches: {(profileUser.skillsOffered || []).map(getSkillName).join(', ') || 'No skills listed'}
              </p>
            </div>
          </div>
          <div>
            <label className="text-sm font-bold text-[#1a2340] mb-1 block">I want to learn</label>
            <select value={requestedSkill} onChange={e => setRequestedSkill(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-[#e8472a] outline-none text-sm bg-white">
              <option value="">Select a skill</option>
              {(profileUser.skillsOffered || []).map((s, i) => (
                <option key={i} value={getSkillName(s)}>{getSkillName(s)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm font-bold text-[#1a2340] mb-1 block">I will teach in return</label>
            <select value={offeredSkill} onChange={e => setOfferedSkill(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-[#e8472a] outline-none text-sm bg-white">
              <option value="">Select a skill</option>
              {(currentUser?.skillsOffered || []).map((s, i) => (
                <option key={i} value={getSkillName(s)}>{getSkillName(s)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm font-bold text-[#1a2340] mb-1 block">Message</label>
            <textarea rows={3} value={requestMessage} onChange={e => setRequestMessage(e.target.value)}
              placeholder="Introduce yourself and explain why this swap would be great..."
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-[#e8472a] outline-none text-sm resize-none" />
          </div>
          <Button fullWidth onClick={handleSendRequest} loading={sendingRequest} icon={<ArrowLeftRight size={16} />}>
            Send Swap Request
          </Button>
        </div>
      </Modal>
    </div>
  );
}
