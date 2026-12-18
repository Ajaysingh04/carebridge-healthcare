import apiClient from './apiClient';

// Backend dependency: PUT /patients/profile, POST /patients/avatar, DELETE /patients/account
export const patientService = {
  getProfile: () => apiClient.get('/auth/me'),
  updateProfile: (payload) => apiClient.put('/patients/profile', payload),
  requestAccountDeletion: () => apiClient.delete('/patients/account'),
};

