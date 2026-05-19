import api from './api';

export const createReview = (data) => api.post('/reviews', data);
export const getUserReviews = (userId, params) => api.get(`/reviews/user/${userId}`, { params });
export const getReviewStats = (userId) => api.get(`/reviews/stats/${userId}`);
