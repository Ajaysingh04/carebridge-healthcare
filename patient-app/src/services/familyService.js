import apiClient from './apiClient';

// Backend dependencies: GET/POST /family-members, PUT/DELETE /family-members/:id
export const familyService = {
  getFamilyMembers: () => apiClient.get('/family-members'),
  addFamilyMember: (payload) => apiClient.post('/family-members', payload),
  updateFamilyMember: (id, payload) => apiClient.put(`/family-members/${id}`, payload),
  removeFamilyMember: (id) => apiClient.delete(`/family-members/${id}`),
};

