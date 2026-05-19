import api from './api';

export const getRequests = (type) => api.get('/requests', { params: { type } });
export const createRequest = (data) => api.post('/requests', data);
export const updateRequest = (id, data) => api.put(`/requests/${id}`, data);
export const completeRequest = (id) => api.put(`/requests/${id}/complete`);
