import api from './api';

export const getPosts = (params) => api.get('/community/posts', { params });
export const createPost = (data) => api.post('/community/posts', data);
export const likePost = (id) => api.put(`/community/posts/${id}/like`);
export const addComment = (id, data) => api.post(`/community/posts/${id}/comments`, data);
export const deletePost = (id) => api.delete(`/community/posts/${id}`);
export const getGroups = () => api.get('/community/groups');
export const joinGroup = (id) => api.post(`/community/groups/${id}/join`);
