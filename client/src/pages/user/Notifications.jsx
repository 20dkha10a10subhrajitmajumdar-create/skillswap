import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Bell, ArrowLeftRight, MessageSquare, Award, Star, Check, Trash2 } from 'lucide-react';
import * as notifService from '../../services/notificationService';
import toast from 'react-hot-toast';

const iconMap = {
  request: <ArrowLeftRight size={16} className="text-[#e8472a]" />,
  message: <MessageSquare size={16} className="text-blue-500" />,
  badge: <Award size={16} className="text-amber-500" />,
  review: <Star size={16} className="text-green-500" />,
};
const bgMap = {
  request: 'bg-[#e8472a]/10', message: 'bg-blue-100', badge: 'bg-amber-100', review: 'bg-green-100',
};

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    notifService.getNotifications()
      .then(res => setNotifications(res.data.data || []))
      .catch(() => setNotifications([]))
      .finally(() => setLoading(false));
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await notifService.markOneRead(id);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, read: true } : n));
    } catch { toast.error('Failed to mark as read'); }
  };

  const handleMarkAllRead = async () => {
    try {
      await notifService.markAllRead();
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch { toast.error('Failed to mark all as read'); }
  };

  const handleDelete = async (id) => {
    try {
      await notifService.deleteNotification(id);
      setNotifications(prev => prev.filter(n => n._id !== id));
    } catch { toast.error('Failed to delete notification'); }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-2xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#1a2340]">Notifications</h1>
          {unreadCount > 0 && <p className="text-sm text-gray-500 mt-0.5">{unreadCount} unread</p>}
        </div>
        {unreadCount > 0 && (
          <button onClick={handleMarkAllRead}
            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#e8472a] hover:bg-[#e8472a]/10 rounded-full transition-colors cursor-pointer">
            <Check size={15} /> Mark all read
          </button>
        )}
      </motion.div>

      {loading ? (
        <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-20 bg-gray-100 rounded-2xl animate-pulse" />)}</div>
      ) : notifications.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-20 h-20 bg-[#F3ECDB] rounded-full flex items-center justify-center mx-auto mb-4" style={{ border: '1.5px solid #1B2A4E' }}>
            <Bell size={32} color="rgba(27,42,78,0.3)" />
          </div>
          <h3 className="font-black text-[#1a2340] mb-1" style={{ fontFamily: 'Fraunces, serif' }}>All caught up!</h3>
          <p className="text-sm text-gray-400">No notifications to show right now</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((notif, i) => (
            <motion.div key={notif._id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
              className={`flex items-start gap-4 p-4 rounded-2xl transition-all ${!notif.read ? 'ink-card' : 'bg-white/60'}`}
              style={notif.read ? { border: '1.5px solid rgba(27,42,78,0.1)', borderRadius: 18 } : {}}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${bgMap[notif.type] || 'bg-gray-100'}`}>
                {iconMap[notif.type] || <Bell size={16} className="text-gray-400" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-semibold text-[#1a2340] leading-snug`}>{notif.title}</p>
                <p className={`text-sm leading-relaxed ${!notif.read ? 'text-gray-700' : 'text-gray-500'}`}>{notif.message}</p>
                <p className="text-xs text-gray-400 mt-1">{new Date(notif.createdAt).toLocaleString()}</p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {!notif.read && (
                  <button onClick={() => handleMarkRead(notif._id)}
                    className="p-1.5 rounded-full hover:bg-gray-100 text-gray-400 transition-colors cursor-pointer" title="Mark as read">
                    <Check size={14} />
                  </button>
                )}
                <button onClick={() => handleDelete(notif._id)}
                  className="p-1.5 rounded-full hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors cursor-pointer" title="Delete">
                  <Trash2 size={14} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
