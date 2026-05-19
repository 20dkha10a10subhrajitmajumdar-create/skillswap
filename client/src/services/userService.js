import api from './api';

export const getMatches = () => api.get('/users/matches');
export const searchUsers = (params) => api.get('/users/search', { params });
export const getProfile = (id) => api.get(`/users/profile/${id}`);
export const updateProfile = (data) => api.put('/users/update', data);
export const getLeaderboard = (params) => api.get('/users/leaderboard', { params });
export const followUser = (id) => api.post(`/users/${id}/follow`);
