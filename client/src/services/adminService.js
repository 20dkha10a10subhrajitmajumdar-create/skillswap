import api from './api';

export const getStats = () => api.get('/admin/stats');
export const getUsers = (params) => api.get('/admin/users', { params });
export const banUser = (id, data) => api.put(`/admin/users/${id}/ban`, data);
export const unbanUser = (id) => api.put(`/admin/users/${id}/unban`);
export const changeRole = (id, role) => api.put(`/admin/users/${id}/role`, { role });
export const getReports = () => api.get('/admin/reports');
export const resolveReport = (id, data) => api.put(`/admin/reports/${id}`, data);
