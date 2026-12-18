import apiClient from './apiClient';

// Backend dependencies: GET /prescriptions/my, GET /prescriptions/:id
export const prescriptionService = {
  getMyPrescriptions: () => apiClient.get('/prescriptions/my'),
  getPrescriptionById: (id) => apiClient.get(`/prescriptions/${id}`),
};

