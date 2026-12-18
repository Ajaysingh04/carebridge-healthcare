import apiClient from './apiClient';

// Backend dependencies: GET /notifications, PUT /notifications/:id/read, PUT /notifications/read-all
export const notificationService = {
  getNotifications: () => apiClient.get('/notifications'),
  markAsRead: (id) => apiClient.put(`/notifications/${id}/read`),
  markAllAsRead: () => apiClient.put('/notifications/read-all'),
};

