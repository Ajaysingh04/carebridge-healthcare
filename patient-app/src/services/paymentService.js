import apiClient from './apiClient';

// Backend dependencies: POST /payments/create-order, POST /payments/verify, GET /payments/my
export const paymentService = {
  createOrder: (payload) => apiClient.post('/payments/create-order', payload),
  verifyPayment: (payload) => apiClient.post('/payments/verify', payload),
  getMyPayments: () => apiClient.get('/payments/my'),
};

