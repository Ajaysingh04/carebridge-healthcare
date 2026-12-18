import apiClient from './apiClient';

// Existing backend endpoints: GET /doctors, GET /doctors/:id, GET /doctors/:id/availability
// Backend dependency: GET /specialties
export const doctorService = {
  getDoctors: (params) => apiClient.get('/doctors', { params }),
  getDoctorById: (id) => apiClient.get(`/doctors/${id}`),
  getDoctorAvailability: (id, params) => apiClient.get(`/doctors/${id}/availability`, { params }),
  getSpecialties: () => apiClient.get('/specialties'),
};

