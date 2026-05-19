import api from './api';

export const getConversations = () =>
  api.get('/messages/conversations');

export const createOrGetConversation = (participantId) =>
  api.post('/messages/conversations', { participantId });

export const getMessages = (conversationId, page = 1) =>
  api.get(`/messages/conversations/${conversationId}/messages`, { params: { page, limit: 30 } });

export const deleteMessage = (messageId) =>
  api.delete(`/messages/messages/${messageId}`);
