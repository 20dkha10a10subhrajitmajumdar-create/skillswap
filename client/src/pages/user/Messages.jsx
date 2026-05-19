import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux';
import { Search, Send, Paperclip, Phone, Video, MoreVertical, ArrowLeft } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';
import Avatar from '../../components/ui/Avatar';
import {
  fetchConversations,
  fetchMessages,
  addMessage,
  clearUnread,
  setTyping,
  updateUserOnline,
} from '../../store/slices/chatSlice';
import {
  connectSocket,
  disconnectSocket,
  joinConversation,
  emitMessage,
  emitTypingStart,
  emitTypingStop,
  emitMessageRead,
  getSocket,
} from '../../services/socketService';

export default function Messages() {
  const dispatch = useDispatch();
  const { user } = useSelector(s => s.auth);
  const { conversations, messages, onlineUsers, typingUsers, isLoading, messagesLoading } = useSelector(s => s.chat);

  const [activeConvId, setActiveConvId] = useState(null);
  const [messageText, setMessageText] = useState('');
  const [search, setSearch] = useState('');
  const [showMobileList, setShowMobileList] = useState(true);
  const [isSending, setIsSending] = useState(false);

  const messagesEndRef = useRef(null);
  const typingTimer = useRef(null);
  const token = sessionStorage.getItem('accessToken');

  const activeConv = conversations.find(c => c._id === activeConvId);
  const activeMessages = activeConvId ? (messages[activeConvId] || []) : [];
  const activeTyping = activeConvId ? (typingUsers[activeConvId] || []) : [];
  const isOtherTyping = activeTyping.length > 0;

  // Connect socket and fetch conversations on mount
  useEffect(() => {
    dispatch(fetchConversations());
    const socket = connectSocket(token);

    socket.off('message:new');
    socket.off('typing:update');
    socket.off('user:online');

    socket.on('message:new', ({ message }) => {
      dispatch(addMessage({ conversationId: message.conversation, message }));
      setIsSending(false);
    });

    socket.on('typing:update', ({ userId, conversationId, isTyping }) => {
      dispatch(setTyping({ userId, conversationId, isTyping }));
    });

    socket.on('user:online', ({ userId, isOnline }) => {
      dispatch(updateUserOnline({ userId, isOnline }));
    });

    return () => {
      const s = getSocket();
      if (s) {
        s.off('message:new');
        s.off('typing:update');
        s.off('user:online');
      }
      disconnectSocket();
    };
  }, [token]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeMessages, isOtherTyping]);

  const openConversation = useCallback((conv) => {
    setActiveConvId(conv._id);
    setShowMobileList(false);
    dispatch(clearUnread(conv._id));
    dispatch(fetchMessages({ conversationId: conv._id }));
    joinConversation(conv._id);
    emitMessageRead(conv._id);
  }, [dispatch]);

  const handleSend = () => {
    const text = messageText.trim();
    if (!text || !activeConvId || isSending) return;
    setIsSending(true);
    emitMessage(activeConvId, text);
    setMessageText('');
    emitTypingStop(activeConvId);
    clearTimeout(typingTimer.current);
    // Fallback: re-enable if server never confirms
    setTimeout(() => setIsSending(false), 4000);
  };

  const handleTyping = (e) => {
    setMessageText(e.target.value);
    emitTypingStart(activeConvId);
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => emitTypingStop(activeConvId), 2000);
  };

  const filteredConvs = conversations.filter(c => {
    const name = c.otherParticipant?.name || '';
    return name.toLowerCase().includes(search.toLowerCase());
  });

  const isOnline = (userId) => onlineUsers.includes(userId?.toString());

  const formatTime = (dateStr) => {
    if (!dateStr) return '';
    try {
      return formatDistanceToNow(new Date(dateStr), { addSuffix: false });
    } catch {
      return '';
    }
  };

  const getLastMessageText = (conv) => {
    if (!conv.lastMessage) return 'No messages yet';
    return conv.lastMessage.text || (conv.lastMessage.media ? 'Sent a file' : '');
  };

  return (
    <div className="flex h-[calc(100vh-64px)]" style={{ background: '#F3ECDB' }}>
      {/* Sidebar list */}
      <div className={`${showMobileList ? 'flex' : 'hidden'} lg:flex flex-col w-full lg:w-80 xl:w-96 shrink-0`} style={{ background: '#FAFAF5', borderRight: '1.5px solid rgba(27,42,78,0.15)' }}>
        <div className="p-4" style={{ borderBottom: '1.5px solid rgba(27,42,78,0.12)' }}>
          <h2 className="font-black text-xl mb-3" style={{ fontFamily: 'Fraunces, serif', color: '#1B2A4E' }}>Messages</h2>
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search conversations..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ width: '100%', paddingLeft: 36, paddingRight: 16, paddingTop: 10, paddingBottom: 10, borderRadius: 12, border: '1.5px solid rgba(27,42,78,0.2)', background: 'white', outline: 'none', fontSize: 13, fontFamily: 'DM Sans, sans-serif', color: '#1B2A4E', boxSizing: 'border-box' }}
              onFocus={e => e.target.style.borderColor = '#FF5E3A'}
              onBlur={e => e.target.style.borderColor = 'rgba(27,42,78,0.2)'}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {isLoading && (
            <div className="p-4 space-y-3">
              {[1,2,3].map(i => (
                <div key={i} className="flex gap-3 animate-pulse">
                  <div className="w-10 h-10 rounded-full bg-gray-200 shrink-0" />
                  <div className="flex-1 space-y-2 py-1">
                    <div className="h-3 bg-gray-200 rounded w-3/4" />
                    <div className="h-2 bg-gray-200 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {!isLoading && filteredConvs.map(conv => (
            <button
              key={conv._id}
              onClick={() => openConversation(conv)}
              className={`w-full flex items-center gap-3 p-4 transition-colors text-left cursor-pointer`}
              style={activeConvId === conv._id ? { background: 'rgba(255,94,58,0.08)', borderRight: '3px solid #FF5E3A' } : {}}
              onMouseEnter={e => { if (activeConvId !== conv._id) e.currentTarget.style.background = '#F3ECDB'; }}
              onMouseLeave={e => { if (activeConvId !== conv._id) e.currentTarget.style.background = ''; }}
            >
              <div className="relative shrink-0">
                <Avatar user={conv.otherParticipant} size="md" />
                {isOnline(conv.otherParticipant?._id) && (
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm text-[#1a2340] truncate">
                    {conv.otherParticipant?.name || 'Unknown'}
                  </span>
                  <span className="text-[11px] text-gray-400 shrink-0 ml-2">
                    {formatTime(conv.lastMessageAt)}
                  </span>
                </div>
                <div className="flex items-center justify-between mt-0.5">
                  <p className="text-xs text-gray-400 truncate">{getLastMessageText(conv)}</p>
                  {conv.unreadCount > 0 && (
                    <span className="ml-2 w-5 h-5 bg-[#e8472a] text-white text-[10px] font-bold rounded-full flex items-center justify-center shrink-0">
                      {conv.unreadCount}
                    </span>
                  )}
                </div>
              </div>
            </button>
          ))}

          {!isLoading && filteredConvs.length === 0 && (
            <div className="text-center py-12 text-gray-400">
              <p className="text-sm">No conversations found</p>
            </div>
          )}
        </div>
      </div>

      {/* Chat area */}
      <div className={`${!showMobileList ? 'flex' : 'hidden'} lg:flex flex-1 flex-col`}>
        {activeConv ? (
          <>
            {/* Chat header */}
            <div className="px-4 py-3 flex items-center gap-3" style={{ background: 'white', borderBottom: '1.5px solid rgba(27,42,78,0.12)' }}>
              <button
                onClick={() => setShowMobileList(true)}
                className="lg:hidden p-2 rounded-full hover:bg-gray-100 cursor-pointer"
              >
                <ArrowLeft size={18} />
              </button>
              <div className="relative">
                <Avatar user={activeConv.otherParticipant} size="md" />
                {isOnline(activeConv.otherParticipant?._id) && (
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full" />
                )}
              </div>
              <div className="flex-1">
                <p className="font-bold text-sm text-[#1a2340]">{activeConv.otherParticipant?.name}</p>
                <p className="text-xs font-medium" style={{ color: isOnline(activeConv.otherParticipant?._id) ? '#22c55e' : '#9ca3af' }}>
                  {isOnline(activeConv.otherParticipant?._id) ? 'Online' : 'Offline'}
                </p>
              </div>
              <div className="flex gap-2">
                <button className="p-2 rounded-full hover:bg-gray-100 text-gray-500 transition-colors cursor-pointer">
                  <Phone size={18} />
                </button>
                <button className="p-2 rounded-full hover:bg-gray-100 text-gray-500 transition-colors cursor-pointer">
                  <Video size={18} />
                </button>
                <button className="p-2 rounded-full hover:bg-gray-100 text-gray-500 transition-colors cursor-pointer">
                  <MoreVertical size={18} />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messagesLoading && (
                <div className="flex justify-center py-4">
                  <div className="w-6 h-6 border-2 border-[#e8472a] border-t-transparent rounded-full animate-spin" />
                </div>
              )}

              {!messagesLoading && activeMessages.map((msg) => {
                const myId = user?._id?.toString() || user?.id?.toString();
                const senderId = msg.sender?._id?.toString() || msg.sender?.id?.toString() || msg.sender?.toString();
                const isOwn = !!(myId && senderId && myId === senderId);
                const read = Array.isArray(msg.readBy) && msg.readBy.length > 1;
                return (
                  <motion.div
                    key={msg._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex items-end gap-2 ${isOwn ? 'flex-row-reverse' : ''}`}
                  >
                    {!isOwn && <Avatar user={activeConv.otherParticipant} size="xs" />}
                    <div className="max-w-[75%] sm:max-w-md">
                      <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${isOwn ? 'rounded-br-sm' : 'rounded-bl-sm'}`}
                        style={isOwn
                          ? { background: '#FF5E3A', color: '#fff', border: '1.5px solid #1B2A4E', boxShadow: '0 2px 0 rgba(27,42,78,0.3)' }
                          : { background: 'white', color: '#1B2A4E', border: '1.5px solid rgba(27,42,78,0.15)' }
                        }>
                        {msg.text}
                      </div>
                      <p className={`text-[10px] text-gray-400 mt-1 ${isOwn ? 'text-right' : ''}`}>
                        {formatTime(msg.createdAt)} {isOwn && (read ? '✓✓' : '✓')}
                      </p>
                    </div>
                  </motion.div>
                );
              })}

              {/* Typing indicator */}
              <AnimatePresence>
                {isOtherTyping && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="flex items-end gap-2"
                  >
                    <Avatar user={activeConv.otherParticipant} size="xs" />
                    <div className="bg-white border border-gray-100 shadow-sm rounded-2xl rounded-bl-sm px-4 py-3 flex gap-1">
                      {[0, 1, 2].map(i => (
                        <span
                          key={i}
                          className="w-2 h-2 rounded-full bg-gray-300"
                          style={{ animation: `bounce 1.2s ${i * 0.2}s infinite` }}
                        />
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4" style={{ background: 'white', borderTop: '1.5px solid rgba(27,42,78,0.12)' }}>
              <div className="flex items-center gap-3">
                <button className="p-2 rounded-full hover:bg-[#F3ECDB] text-gray-400 transition-colors cursor-pointer">
                  <Paperclip size={18} />
                </button>
                <div className="flex-1 flex items-center gap-2 rounded-full px-4 py-2.5" style={{ background: '#F3ECDB', border: '1.5px solid rgba(27,42,78,0.2)' }}>
                  <input
                    type="text"
                    placeholder="Type a message..."
                    value={messageText}
                    onChange={handleTyping}
                    onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
                    className="flex-1 bg-transparent outline-none text-sm text-[#1a2340]"
                  />
                </div>
                <button
                  onClick={handleSend}
                  disabled={!messageText.trim() || isSending}
                  style={messageText.trim() && !isSending ? { background: '#FF5E3A', border: '1.5px solid #1B2A4E', boxShadow: '0 2px 0 #1B2A4E' } : { background: 'rgba(27,42,78,0.1)' }}
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                    messageText.trim() && !isSending ? 'text-white' : 'text-gray-400'
                  }`}
                >
                  <Send size={16} />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <div className="w-24 h-24 rounded-full flex items-center justify-center mb-6" style={{ background: '#F3ECDB', border: '1.5px solid #1B2A4E', boxShadow: '0 3px 0 #1B2A4E' }}>
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-gray-300">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
              </svg>
            </div>
            <h3 className="font-bold text-xl text-[#1a2340] mb-2">Your messages</h3>
            <p className="text-gray-400 text-sm max-w-xs">Select a conversation to start chatting with your swap partners</p>
          </div>
        )}
      </div>
    </div>
  );
}
