import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeftRight, Clock, Check, X, RefreshCw, Calendar } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import Avatar from '../../components/ui/Avatar';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import { getRequests, updateRequest, completeRequest } from '../../services/requestService';
import { createSession } from '../../services/sessionService';
import { updateProfile } from '../../store/slices/authSlice';
import toast from 'react-hot-toast';

const tabs = ['Incoming', 'Sent', 'Completed'];
const durations = [30, 45, 60, 90, 120];
const emptyForm = { skill: '', scheduledAt: '', duration: 60, mode: 'online', meetingLink: '', location: '', notes: '' };

const statusColors = { pending: 'yellow', accepted: 'green', declined: 'red', completed: 'blue' };

function StatusBadge({ status }) {
  return (
    <Badge color={statusColors[status] || 'gray'}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </Badge>
  );
}

function EmptyState({ message }) {
  return (
    <div className="text-center py-20">
      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <ArrowLeftRight size={28} className="text-gray-300" />
      </div>
      <p className="text-gray-400 text-sm">{message}</p>
    </div>
  );
}

// Defined OUTSIDE to prevent remount on every parent render
function RequestCard({ req, showActions, onAccept, onDecline, onSchedule, onComplete }) {
  const partner = showActions ? req.from : req.to;
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="ink-card p-5"
    >
      <div className="flex items-start gap-4 mb-4">
        <Avatar user={partner} size="md" showOnline />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="font-bold text-[#1a2340]">{partner?.name || 'Unknown'}</h3>
            <StatusBadge status={req.status} />
          </div>
          <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
            <Clock size={11} /> {new Date(req.createdAt).toLocaleDateString()}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 p-3 rounded-xl mb-3" style={{ background: '#F3ECDB', border: '1px solid rgba(27,42,78,0.15)' }}>
        <Badge color="primary">{req.offeredSkill}</Badge>
        <ArrowLeftRight size={16} className="text-gray-400 shrink-0" />
        <Badge color="secondary">{req.requestedSkill}</Badge>
      </div>

      {req.message && (
        <p className="text-sm text-gray-500 mb-4 leading-relaxed italic">"{req.message}"</p>
      )}

      {showActions && req.status === 'pending' && (
        <div className="flex gap-3">
          <Button variant="success" className="flex-1" onClick={() => onAccept(req._id)}>
            <Check size={16} /> Accept
          </Button>
          <Button variant="outline" className="flex-1" onClick={() => onDecline(req._id)}>
            <X size={16} /> Decline
          </Button>
        </div>
      )}

      {req.status === 'accepted' && (
        <div className="flex items-center justify-between pt-1 gap-2 flex-wrap">
          <span className="flex items-center gap-1.5 text-green-600 text-sm font-semibold">
            <Check size={15} /> Accepted
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => onSchedule(req)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#1a2340] text-white text-xs font-bold rounded-full hover:bg-[#2d3a5e] transition-colors cursor-pointer"
            >
              <Calendar size={13} /> Schedule
            </button>
            <button
              onClick={() => onComplete(req._id)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-green-500 text-white text-xs font-bold rounded-full hover:bg-green-600 transition-colors cursor-pointer"
            >
              <Check size={13} /> Complete Swap
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
}

export default function SwapRequests() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector(s => s.auth);

  const [activeTab, setActiveTab] = useState('Incoming');
  const [incoming, setIncoming] = useState([]);
  const [sent, setSent] = useState([]);
  const [completed, setCompleted] = useState([]);
  const [loading, setLoading] = useState(true);

  const [scheduleModal, setScheduleModal] = useState(false);
  const [selectedReq, setSelectedReq] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [scheduling, setScheduling] = useState(false);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [inRes, outRes] = await Promise.all([
        getRequests('incoming'),
        getRequests('sent'),
      ]);
      const all = inRes.data.data || [];
      const outAll = outRes.data.data || [];
      setIncoming(all.filter(r => r.status === 'pending' || r.status === 'accepted'));
      setCompleted([...all, ...outAll].filter(r => r.status === 'completed'));
      setSent(outAll.filter(r => r.status !== 'completed'));
    } catch {
      toast.error('Failed to load requests');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleAccept = useCallback(async (id) => {
    try {
      await updateRequest(id, { status: 'accepted' });
      setIncoming(prev => prev.map(r => r._id === id ? { ...r, status: 'accepted' } : r));
      toast.success('Swap request accepted! 🎉');
    } catch { toast.error('Failed to accept'); }
  }, []);

  const handleDecline = useCallback(async (id) => {
    try {
      await updateRequest(id, { status: 'declined' });
      setIncoming(prev => prev.filter(r => r._id !== id));
      toast.success('Request declined');
    } catch { toast.error('Failed to decline'); }
  }, []);

  const handleComplete = useCallback(async (id) => {
    try {
      await completeRequest(id);
      // Remove from incoming/sent, add to completed
      setIncoming(prev => prev.filter(r => r._id !== id));
      setSent(prev => prev.filter(r => r._id !== id));
      // Update Redux user swap count immediately
      dispatch(updateProfile({ totalSwaps: (user?.totalSwaps ?? 0) + 1 }));
      toast.success('Swap completed! +100 XP 🎉');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to complete swap');
    }
  }, [dispatch, user?.totalSwaps]);

  const handleOpenSchedule = useCallback((req) => {
    setSelectedReq(req);
    setForm({ ...emptyForm, skill: req.requestedSkill || req.offeredSkill || '' });
    setScheduleModal(true);
  }, []);

  const handleSchedule = async () => {
    if (!form.skill.trim() || !form.scheduledAt) {
      toast.error('Skill and date/time are required');
      return;
    }
    setScheduling(true);
    try {
      const payload = {
        swapRequestId: selectedReq._id,
        skill: form.skill,
        scheduledAt: form.scheduledAt,
        duration: form.duration,
        mode: form.mode,
        notes: form.notes,
      };
      if ((form.mode === 'online' || form.mode === 'hybrid') && form.meetingLink)
        payload.meetingLink = form.meetingLink;
      if ((form.mode === 'in-person' || form.mode === 'hybrid') && form.location)
        payload.location = form.location;

      await createSession(payload);
      setScheduleModal(false);
      toast.success('Session scheduled!');
      navigate('/sessions');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to schedule session');
    } finally {
      setScheduling(false);
    }
  };

  const pendingCount = incoming.filter(r => r.status === 'pending').length;

  const minDateTime = new Date();
  minDateTime.setMinutes(minDateTime.getMinutes() + 30);
  const minDateTimeStr = minDateTime.toISOString().slice(0, 16);

  const myId = user?._id?.toString() || user?.id?.toString();
  const partner = selectedReq
    ? (selectedReq.from?._id?.toString() === myId ? selectedReq.to : selectedReq.from)
    : null;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-3xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="mb-6 flex items-start justify-between"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#1a2340]">Swap Requests</h1>
          <p className="text-gray-500 mt-1">Manage your incoming and outgoing skill exchange requests</p>
        </div>
        <button
          onClick={fetchAll} disabled={loading}
          className="p-2 rounded-full hover:bg-gray-200 text-gray-500 transition-colors cursor-pointer mt-1"
        >
          <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
        </button>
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
            {tab === 'Incoming' && pendingCount > 0 && (
              <span className="ml-1.5 bg-white/30 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                {pendingCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Lists */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2].map(i => <div key={i} className="h-40 bg-gray-100 rounded-2xl animate-pulse" />)}
        </div>
      ) : (
        <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          {activeTab === 'Incoming' && (
            <div className="space-y-4">
              {incoming.length === 0 ? <EmptyState message="No incoming requests" /> :
                incoming.map(req => (
                  <RequestCard key={req._id} req={req} showActions
                    onAccept={handleAccept} onDecline={handleDecline} onSchedule={handleOpenSchedule} onComplete={handleComplete}
                  />
                ))}
            </div>
          )}
          {activeTab === 'Sent' && (
            <div className="space-y-4">
              {sent.length === 0 ? <EmptyState message="No sent requests" /> :
                sent.map(req => (
                  <RequestCard key={req._id} req={req} showActions={false}
                    onAccept={handleAccept} onDecline={handleDecline} onSchedule={handleOpenSchedule} onComplete={handleComplete}
                  />
                ))}
            </div>
          )}
          {activeTab === 'Completed' && (
            <div className="space-y-4">
              {completed.length === 0 ? <EmptyState message="No completed swaps yet" /> :
                completed.map(req => (
                  <RequestCard key={req._id} req={req} showActions={false}
                    onAccept={handleAccept} onDecline={handleDecline} onSchedule={handleOpenSchedule} onComplete={handleComplete}
                  />
                ))}
            </div>
          )}
        </motion.div>
      )}

      {/* Schedule Modal */}
      <Modal isOpen={scheduleModal} onClose={() => setScheduleModal(false)} title="Schedule a Session">
        <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-1">

          {/* Partner info */}
          {partner && (
            <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: '#F3ECDB', border: '1px solid rgba(27,42,78,0.15)' }}>
              <Avatar user={partner} size="sm" />
              <div>
                <p className="text-sm font-bold text-[#1a2340]">{partner.name}</p>
                <p className="text-xs text-gray-500">
                  {selectedReq?.offeredSkill} ↔ {selectedReq?.requestedSkill}
                </p>
              </div>
            </div>
          )}

          {/* Skill */}
          <div>
            <label className="text-sm font-bold text-[#1a2340] mb-1 block">
              Skill <span className="text-red-500">*</span>
            </label>
            <input
              value={form.skill}
              onChange={e => setForm(f => ({ ...f, skill: e.target.value }))}
              placeholder="e.g. Python, Guitar..."
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-[#e8472a] outline-none text-sm"
            />
          </div>

          {/* Date + Duration */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-bold text-[#1a2340] mb-1 block">
                Date & Time <span className="text-red-500">*</span>
              </label>
              <input
                type="datetime-local"
                min={minDateTimeStr}
                value={form.scheduledAt}
                onChange={e => setForm(f => ({ ...f, scheduledAt: e.target.value }))}
                className="w-full px-3 py-3 rounded-xl border-2 border-gray-200 focus:border-[#e8472a] outline-none text-sm"
              />
            </div>
            <div>
              <label className="text-sm font-bold text-[#1a2340] mb-1 block">Duration</label>
              <select
                value={form.duration}
                onChange={e => setForm(f => ({ ...f, duration: +e.target.value }))}
                className="w-full px-3 py-3 rounded-xl border-2 border-gray-200 focus:border-[#e8472a] outline-none text-sm bg-white"
              >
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

          {(form.mode === 'online' || form.mode === 'hybrid') && (
            <div>
              <label className="text-sm font-bold text-[#1a2340] mb-1 block">Meeting Link</label>
              <input
                value={form.meetingLink}
                onChange={e => setForm(f => ({ ...f, meetingLink: e.target.value }))}
                placeholder="https://meet.google.com/..."
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-[#e8472a] outline-none text-sm"
              />
            </div>
          )}

          {(form.mode === 'in-person' || form.mode === 'hybrid') && (
            <div>
              <label className="text-sm font-bold text-[#1a2340] mb-1 block">Location</label>
              <input
                value={form.location}
                onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
                placeholder="Café, library, address..."
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-[#e8472a] outline-none text-sm"
              />
            </div>
          )}

          <div>
            <label className="text-sm font-bold text-[#1a2340] mb-1 block">Notes</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
              placeholder="What will you cover?"
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-[#e8472a] outline-none text-sm resize-none"
            />
          </div>

          <button
            onClick={handleSchedule}
            disabled={scheduling || !form.skill.trim() || !form.scheduledAt}
            className="w-full flex items-center justify-center gap-2 py-3 bg-[#e8472a] text-white font-bold rounded-full hover:bg-[#c93d22] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {scheduling ? (
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
              </svg>
            ) : <Calendar size={16} />}
            {scheduling ? 'Scheduling...' : 'Schedule Session'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
