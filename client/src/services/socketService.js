import { io } from 'socket.io-client';

let socket = null;

export const connectSocket = (token) => {
  if (socket?.connected) return socket;

  socket = io('/', {
    auth: { token },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
  });

  socket.on('connect', () => console.log('[Socket] Connected:', socket.id));
  socket.on('disconnect', (reason) => console.log('[Socket] Disconnected:', reason));
  socket.on('connect_error', (err) => console.error('[Socket] Error:', err.message));

  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const getSocket = () => socket;

export const joinConversation = (conversationId) => {
  socket?.emit('conversation:join', { conversationId });
};

export const emitMessage = (conversationId, text) => {
  socket?.emit('message:send', { conversationId, text });
};

export const emitTypingStart = (conversationId) => {
  socket?.emit('typing:start', { conversationId });
};

export const emitTypingStop = (conversationId) => {
  socket?.emit('typing:stop', { conversationId });
};

export const emitMessageRead = (conversationId) => {
  socket?.emit('message:read', { conversationId });
};
