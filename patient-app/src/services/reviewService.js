import apiClient from './apiClient';

// Backend dependencies: POST /reviews, GET /doctors/:id/reviews
export const reviewService = {
  getDoctorReviews: (doctorId) => apiClient.get(`/doctors/${doctorId}/reviews`),
  submitReview: (payload) => apiClient.post('/reviews', payload),
};

