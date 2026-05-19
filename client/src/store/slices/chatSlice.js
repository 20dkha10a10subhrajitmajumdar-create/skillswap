import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getConversations, getMessages } from '../../services/messageService';

export const fetchConversations = createAsyncThunk('chat/fetchConversations', async (_, { rejectWithValue }) => {
  try {
    const { data } = await getConversations();
    return data.data.conversations;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to load conversations');
  }
});

export const fetchMessages = createAsyncThunk('chat/fetchMessages', async ({ conversationId, page = 1 }, { rejectWithValue }) => {
  try {
    const { data } = await getMessages(conversationId, page);
    return { conversationId, messages: data.data };
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to load messages');
  }
});

const chatSlice = createSlice({
  name: 'chat',
  initialState: {
    conversations: [],
    activeConversationId: null,
    messages: {},
    onlineUsers: [],
    typingUsers: {},
    isLoading: false,
    messagesLoading: false,
  },
  reducers: {
    setActiveConversation(state, action) {
      state.activeConversationId = action.payload;
    },
    addMessage(state, action) {
      const { conversationId, message } = action.payload;
      if (!state.messages[conversationId]) state.messages[conversationId] = [];
      const exists = state.messages[conversationId].some(m => m._id === message._id);
      if (!exists) state.messages[conversationId].push(message);

      const conv = state.conversations.find(c => c._id === conversationId);
      if (conv) {
        conv.lastMessage = { text: message.text, sender: message.sender };
        conv.lastMessageAt = message.createdAt;
        if (state.activeConversationId !== conversationId) {
          conv.unreadCount = (conv.unreadCount || 0) + 1;
        }
      }
    },
    clearUnread(state, action) {
      const conv = state.conversations.find(c => c._id === action.payload);
      if (conv) conv.unreadCount = 0;
    },
    setTyping(state, action) {
      const { userId, conversationId, isTyping } = action.payload;
      if (!state.typingUsers[conversationId]) state.typingUsers[conversationId] = [];
      if (isTyping) {
        state.typingUsers[conversationId] = [...new Set([...state.typingUsers[conversationId], userId])];
      } else {
        state.typingUsers[conversationId] = state.typingUsers[conversationId].filter(id => id !== userId);
      }
    },
    setOnlineUsers(state, action) {
      state.onlineUsers = action.payload;
    },
    updateUserOnline(state, action) {
      const { userId, isOnline } = action.payload;
      if (isOnline) {
        if (!state.onlineUsers.includes(userId)) state.onlineUsers.push(userId);
      } else {
        state.onlineUsers = state.onlineUsers.filter(id => id !== userId);
      }
    },
    updateConversationLastMessage(state, action) {
      const { conversationId, lastMessage } = action.payload;
      const conv = state.conversations.find(c => c._id === conversationId);
      if (conv) {
        conv.lastMessage = lastMessage;
        conv.lastMessageAt = lastMessage.time;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchConversations.pending, (state) => { state.isLoading = true; })
      .addCase(fetchConversations.fulfilled, (state, action) => {
        state.isLoading = false;
        state.conversations = action.payload;
      })
      .addCase(fetchConversations.rejected, (state) => { state.isLoading = false; })
      .addCase(fetchMessages.pending, (state) => { state.messagesLoading = true; })
      .addCase(fetchMessages.fulfilled, (state, action) => {
        state.messagesLoading = false;
        state.messages[action.payload.conversationId] = action.payload.messages;
      })
      .addCase(fetchMessages.rejected, (state) => { state.messagesLoading = false; });
  },
});

export const {
  setActiveConversation,
  addMessage,
  clearUnread,
  setTyping,
  setOnlineUsers,
  updateUserOnline,
  updateConversationLastMessage,
} = chatSlice.actions;

export default chatSlice.reducer;
