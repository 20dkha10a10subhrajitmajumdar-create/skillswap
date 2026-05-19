import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useSelector } from 'react-redux';
import { Calendar, Clock, Video, MapPin, Plus, X, Check, RefreshCw, Star, MessageSquare } from 'lucide-react';
import Avatar from '../../components/ui/Avatar';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import { getSessions, createSession, updateSession, deleteSession } from '../../services/sessionService';
import { getRequests } from '../../services/requestService';
import { createReview } from '../../services/reviewService';
import toast from 'react-hot-toast';

const tabs = ['Upcoming', 'Completed', 'Cancelled'];
const statusMap = { Upcoming: 'upcoming', Completed: 'completed', Cancelled: 'cancelled' };
const durations = [30, 45, 60, 90, 120];

const emptyForm = {
  swapRequestId: '', skill: '', scheduledAt: '',
  duration: 60, mode: 'online', meetingLink: '', location: '', notes: '',
};

export default function Sessions() {
  const { user } = useSelector(s => s.auth);
  const [activeTab, setActiveTab] = useState('Upcoming');
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [acceptedRequests, setAcceptedRequests] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [scheduling, setScheduling] = useState(false);
  const [form, setForm] = useState(emptyForm);

  // Review modal state
  const [reviewModal, setReviewModal] = useState(false);
  const [reviewSession, setReviewSession] = useState(null);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewHover, setReviewHover] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [reviewTags, setReviewTags] = useState([]);
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchSessions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getSessions();
      setSessions(res.data.data || []);
    } catch {
      setSessions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchSessions(); }, [fetchSessions]);

  const openModal = async () => {
    setForm(emptyForm);
    setShowModal(true);
    setLoadingRequests(true);
    try {
      const [inRes, outRes] = await Promise.all([
        getRequests('incoming'),
        getRequests('sent'),
      ]);
      const all = [
        ...(inRes.data.data || []),
        ...(outRes.data.data || []),
      ].filter(r => r.status === 'accepted');
      setAcceptedRequests(all);
    } catch {
      setAcceptedRequests([]);
    } finally {
      setLoadingRequests(false);
    }
  };

  const handleRequestSelect = (e) => {
    const reqId = e.target.value;
    const req = acceptedRequests.find(r => r._id === reqId);
    setForm(f => ({ ...f, swapRequestId: reqId, skill: req?.requestedSkill || '' }));
  };

  const handleSchedule = async () => {
    if (!form.swapRequestId || !form.skill.trim() || !form.scheduledAt) {
      toast.error('Swap request, skill and date/time are required');
      return;
    }
    setScheduling(true);
    try {
      const payload = { ...form, scheduledAt: new Date(form.scheduledAt).toISOString() };
      if (form.mode === 'online') delete payload.location;
      if (form.mode === 'in-person') delete payload.meetingLink;
      const res = await createSession(payload);
      setSessions(prev => [res.data.data.session, ...prev]);
      setShowModal(false);
      toast.success('Session scheduled!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to schedule session');
    } finally {
      setScheduling(false);
    }
  };

  const handleComplete = async (id) => {
    try {
      await updateSession(id, { status: 'completed' });
      setSessions(prev => prev.map(s => s._id === id ? { ...s, status: 'completed' } : s));
      toast.success('Session marked as completed!');
    } catch { toast.error('Failed to mark complete'); }
  };

  const handleCancel = async (id) => {
    try {
      await deleteSession(id);
      setSessions(prev => prev.map(s => s._id === id ? { ...s, status: 'cancelled' } : s));
      toast.success('Session cancelled');
    } catch { toast.error('Failed to cancel session'); }
  };

  const openReviewModal = (session) => {
    setReviewSession(session);
    setReviewRating(0);
    setReviewHover(0);
    setReviewText('');
    setReviewTags([]);
    setReviewModal(true);
  };

  const toggleTag = (tag) => {
    setReviewTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);
  };

  const handleSubmitReview = async () => {
    if (reviewRating === 0) { toast.error('Please select a star rating'); return; }
    setSubmittingReview(true);
    try {
      await createReview({
        sessionId: reviewSession._id,
        rating: reviewRating,
        text: reviewText.trim() || undefined,
        tags: reviewTags.length > 0 ? reviewTags : undefined,
      });
      // Mark session as reviewed locally so button disappears
      setSessions(prev => prev.map(s => {
        if (s._id !== reviewSession._id) return s;
        const myId = user?._id?.toString() || user?.id?.toString();
        const isHost = s.host?._id?.toString() === myId || s.host?.toString() === myId;
        return isHost ? { ...s, hostReviewed: true } : { ...s, participantReviewed: true };
      }));
      setReviewModal(false);
      toast.success('Review submitted! +20 XP ⭐');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const hasReviewed = (session) => {
    const myId = user?._id?.toString() || user?.id?.toString();
    const isHost = session.host?._id?.toString() === myId || session.host?.toString() === myId;
    return isHost ? session.hostReviewed : session.participantReviewed;
  };

  const getPartner = (session) => {
    const myId = user?._id?.toString() || user?.id?.toString();
    const isHost = session.host?._id?.toString() === myId || session.host?.toString() === myId;
    return isHost ? session.participant : session.host;
  };

  const filtered = sessions.filter(s => s.status === statusMap[activeTab]);
  const upcomingCount = sessions.filter(s => s.status === 'upcoming').length;

  const minDateTime = new Date();
  minDateTime.setMinutes(minDateTime.getMinutes() + 30);
  const minDateTimeStr = minDateTime.toISOString().slice(0, 16);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-3xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#1a2340]">Sessions</h1>
          <p className="text-gray-500 mt-1">Track your scheduled skill exchange sessions</p>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchSessions} disabled={loading}
            className="p-2 rounded-full hover:bg-gray-200 text-gray-500 transition-colors cursor-pointer">
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
          </button>
          <Button onClick={openModal} icon={<Plus size={16} />} size="sm">
            Schedule
          </Button>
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
            {tab === 'Upcoming' && upcomingCount > 0 && (
              <span className="ml-1.5 bg-white/30 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                {upcomingCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Session list */}
      {loading ? (
        <div className="space-y-4">
          {[1,2,3].map(i => <div key={i} className="h-32 bg-gray-100 rounded-2xl animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Calendar size={28} className="text-gray-300" />
          </div>
          <p className="text-gray-400 text-sm font-medium">No {activeTab.toLowerCase()} sessions</p>
          {activeTab === 'Upcoming' && (
            <p className="text-xs text-gray-400 mt-1">Click Schedule to set one up with an accepted swap partner</p>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((session, i) => {
            const partner = getPartner(session);
            return (
              <motion.div key={session._id}
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="ink-card p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4 flex-1 min-w-0">
                    {/* Date block */}
                    <div className="w-14 h-14 bg-[#e8472a]/10 rounded-2xl flex flex-col items-center justify-center shrink-0">
                      <span className="text-[10px] font-bold text-[#e8472a] uppercase">
                        {new Date(session.scheduledAt).toLocaleString('en', { month: 'short' })}
                      </span>
                      <span className="text-xl font-black text-[#e8472a]">
                        {new Date(session.scheduledAt).getDate()}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-[#1a2340]">{session.skill}</h3>
                      {partner && (
                        <div className="flex items-center gap-1.5 mt-1">
                          <Avatar user={partner} size="xs" />
                          <span className="text-xs text-gray-500 font-medium">{partner.name}</span>
                        </div>
                      )}
                      <p className="text-xs text-gray-500 flex items-center gap-1.5 mt-1">
                        <Clock size={11} />
                        {new Date(session.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        &nbsp;·&nbsp;{session.duration || 60} min
                      </p>
                      <p className="text-xs text-gray-500 flex items-center gap-1.5 mt-0.5">
                        {session.mode === 'online' ? <Video size={11} /> : <MapPin size={11} />}
                        <span className="capitalize">{session.mode || 'online'}</span>
                      </p>
                      {session.meetingLink && (
                        <a href={session.meetingLink} target="_blank" rel="noopener noreferrer"
                          className="text-xs text-[#e8472a] font-semibold mt-1 inline-block hover:underline">
                          Join meeting →
                        </a>
                      )}
                      {session.location && (
                        <p className="text-xs text-gray-400 mt-0.5">📍 {session.location}</p>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="shrink-0">
                    {session.status === 'upcoming' && (
                      <div className="flex flex-col gap-2">
                        <button onClick={() => handleComplete(session._id)}
                          className="flex items-center gap-1 px-3 py-1.5 bg-green-50 text-green-600 text-xs font-semibold rounded-full hover:bg-green-100 transition-colors cursor-pointer">
                          <Check size={12} /> Done
                        </button>
                        <button onClick={() => handleCancel(session._id)}
                          className="flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-500 text-xs font-semibold rounded-full hover:bg-red-100 transition-colors cursor-pointer">
                          <X size={12} /> Cancel
                        </button>
                      </div>
                    )}
                    {session.status === 'completed' && (
                      <div className="flex flex-col items-end gap-1.5">
                        <span className="px-3 py-1 bg-green-50 text-green-600 text-xs font-semibold rounded-full">
                          ✓ Completed
                        </span>
                        {!hasReviewed(session) ? (
                          <button
                            onClick={() => openReviewModal(session)}
                            className="flex items-center gap-1 px-3 py-1.5 bg-amber-400 text-white text-xs font-bold rounded-full hover:bg-amber-500 transition-colors cursor-pointer"
                          >
                            <Star size={11} fill="white" /> Leave Review
                          </button>
                        ) : (
                          <span className="text-[11px] text-gray-400 font-medium">✓ Reviewed</span>
                        )}
                      </div>
                    )}
                    {session.status === 'cancelled' && (
                      <span className="px-3 py-1.5 bg-red-50 text-red-500 text-xs font-semibold rounded-full">
                        Cancelled
                      </span>
                    )}
                  </div>
                </div>

                {session.notes && (
                  <p className="text-sm text-gray-500 mt-3 pt-3 border-t border-gray-100 italic">
                    "{session.notes}"
                  </p>
                )}
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Leave Review Modal */}
      <Modal isOpen={reviewModal} onClose={() => setReviewModal(false)} title="Leave a Review">
        {reviewSession && (() => {
          const partner = getPartner(reviewSession);
          const tags = ['patient', 'knowledgeable', 'punctual', 'engaging', 'prepared', 'communicative'];
          return (
            <div className="space-y-5">
              {/* Partner */}
              {partner && (
                <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: '#F3ECDB', border: '1px solid rgba(27,42,78,0.15)' }}>
                  <Avatar user={partner} size="sm" />
                  <div>
                    <p className="text-sm font-bold text-[#1a2340]">{partner.name}</p>
                    <p className="text-xs text-gray-500">{reviewSession.skill} session</p>
                  </div>
                </div>
              )}

              {/* Star rating */}
              <div>
                <p className="text-sm font-bold text-[#1a2340] mb-2">Rating <span className="text-red-500">*</span></p>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      onMouseEnter={() => setReviewHover(star)}
                      onMouseLeave={() => setReviewHover(0)}
                      className="cursor-pointer transition-transform hover:scale-110"
                    >
                      <Star
                        size={32}
                        className={star <= (reviewHover || reviewRating) ? 'text-amber-400' : 'text-gray-200'}
                        fill={star <= (reviewHover || reviewRating) ? '#fbbf24' : '#e5e7eb'}
                      />
                    </button>
                  ))}
                  {reviewRating > 0 && (
                    <span className="text-sm font-semibold text-amber-500 self-center ml-1">
                      {['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent'][reviewRating]}
                    </span>
                  )}
                </div>
              </div>

              {/* Tags */}
              <div>
                <p className="text-sm font-bold text-[#1a2340] mb-2">Tags <span className="text-xs text-gray-400 font-normal">(optional)</span></p>
                <div className="flex flex-wrap gap-2">
                  {tags.map(tag => (
                    <button key={tag} type="button" onClick={() => toggleTag(tag)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border-2 transition-all cursor-pointer capitalize ${
                        reviewTags.includes(tag)
                          ? 'border-[#e8472a] bg-[#e8472a]/10 text-[#e8472a]'
                          : 'border-gray-200 text-gray-500 hover:border-gray-300'
                      }`}>
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              {/* Text */}
              <div>
                <p className="text-sm font-bold text-[#1a2340] mb-1">
                  Comment <span className="text-xs text-gray-400 font-normal">(optional)</span>
                </p>
                <textarea
                  rows={3}
                  value={reviewText}
                  onChange={e => setReviewText(e.target.value)}
                  placeholder="Share your experience with this person..."
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-[#e8472a] outline-none text-sm resize-none"
                />
              </div>

              <button
                onClick={handleSubmitReview}
                disabled={submittingReview || reviewRating === 0}
                className="w-full flex items-center justify-center gap-2 py-3 bg-amber-400 text-white font-bold rounded-full hover:bg-amber-500 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submittingReview ? (
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                  </svg>
                ) : <Star size={16} fill="white" />}
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </div>
          );
        })()}
      </Modal>

      {/* Schedule Session Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Schedule a Session" size="md">
        <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">

          {/* Swap request picker */}
          <div>
            <label className="text-sm font-bold text-[#1a2340] mb-1 block">
              Swap Request <span className="text-red-500">*</span>
            </label>
            {loadingRequests ? (
              <div className="h-12 bg-gray-100 rounded-xl animate-pulse" />
            ) : acceptedRequests.length === 0 ? (
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-700 font-medium text-center">
                No accepted swap requests found. Accept a request first from Swap Requests page.
              </div>
            ) : (
              <select value={form.swapRequestId} onChange={handleRequestSelect}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-[#e8472a] outline-none text-sm bg-white">
                <option value="">Select a swap request...</option>
                {acceptedRequests.map(req => (
                  <option key={req._id} value={req._id}>
                    with {req.from?.name} ↔ {req.to?.name} ({req.offeredSkill} / {req.requestedSkill})
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Skill */}
          <div>
            <label className="text-sm font-bold text-[#1a2340] mb-1 block">
              Skill <span className="text-red-500">*</span>
            </label>
            <input value={form.skill}
              onChange={e => setForm(f => ({ ...f, skill: e.target.value }))}
              placeholder="e.g. Python, Guitar, Spanish..."
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-[#e8472a] outline-none text-sm" />
          </div>

          {/* Date + Duration */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-bold text-[#1a2340] mb-1 block">
                Date & Time <span className="text-red-500">*</span>
              </label>
              <input type="datetime-local" min={minDateTimeStr}
                value={form.scheduledAt}
                onChange={e => setForm(f => ({ ...f, scheduledAt: e.target.value }))}
                className="w-full px-3 py-3 rounded-xl border-2 border-gray-200 focus:border-[#e8472a] outline-none text-sm" />
            </div>
            <div>
              <label className="text-sm font-bold text-[#1a2340] mb-1 block">Duration</label>
              <select value={form.duration}
                onChange={e => setForm(f => ({ ...f, duration: +e.target.value }))}
                className="w-full px-3 py-3 rounded-xl border-2 border-gray-200 focus:border-[#e8472a] outline-none text-sm bg-white">
                {durations.map(d => <option key={d} value={d}>{d} min</option>)}
              </select>
            </div>
          </div>

          {/* Mode */}
          <div>
            <label className="text-sm font-bold text-[#1a2340] mb-2 block">Mode</label>
            <div className="flex gap-2">
              {[
                { key: 'online', label: 'Online', icon: '🎥' },
                { key: 'in-person', label: 'In-person', icon: '📍' },
                { key: 'hybrid', label: 'Hybrid', icon: '🔀' },
              ].map(m => (
                <button key={m.key} type="button"
                  onClick={() => setForm(f => ({ ...f, mode: m.key }))}
                  className={`flex-1 py-2 text-xs font-semibold rounded-xl border-2 transition-all cursor-pointer ${
                    form.mode === m.key
                      ? 'border-[#e8472a] bg-[#e8472a]/5 text-[#e8472a]'
                      : 'border-gray-200 text-gray-500 hover:border-gray-300'
                  }`}>
                  {m.icon} {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Meeting link (online/hybrid) */}
          {(form.mode === 'online' || form.mode === 'hybrid') && (
            <div>
              <label className="text-sm font-bold text-[#1a2340] mb-1 block">Meeting Link</label>
              <input value={form.meetingLink}
                onChange={e => setForm(f => ({ ...f, meetingLink: e.target.value }))}
                placeholder="https://meet.google.com/..."
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-[#e8472a] outline-none text-sm" />
            </div>
          )}

          {/* Location (in-person/hybrid) */}
          {(form.mode === 'in-person' || form.mode === 'hybrid') && (
            <div>
              <label className="text-sm font-bold text-[#1a2340] mb-1 block">Location</label>
              <input value={form.location}
                onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
                placeholder="Café name, library, address..."
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-[#e8472a] outline-none text-sm" />
            </div>
          )}

          {/* Notes */}
          <div>
            <label className="text-sm font-bold text-[#1a2340] mb-1 block">Notes</label>
            <textarea rows={2} value={form.notes}
              onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
              placeholder="What will you cover in this session?"
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-[#e8472a] outline-none text-sm resize-none" />
          </div>

          <Button fullWidth onClick={handleSchedule} loading={scheduling}
            icon={<Calendar size={16} />}
            disabled={!form.swapRequestId || !form.skill.trim() || !form.scheduledAt}>
            Schedule Session
          </Button>
        </div>
      </Modal>
    </div>
  );
}
