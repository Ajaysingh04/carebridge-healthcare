import apiClient from './apiClient';

// Existing backend endpoints: POST /appointments, GET /appointments, PATCH /appointments/:id/cancel
// Backend dependency: POST /appointments/lock-slot
export const appointmentService = {
  getMyAppointments: () => apiClient.get('/appointments'),
  lockSlot: (payload) => apiClient.post('/appointments/lock-slot', payload),
  createAppointment: (payload) => apiClient.post('/appointments', payload),
  cancelAppointment: (id) => apiClient.patch(`/appointments/${id}/cancel`),
};

