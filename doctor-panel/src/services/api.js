import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://carebridge-healthcare-2aw5.onrender.com/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 8000,
  headers: { 'Content-Type': 'application/json' },
});

export function setDoctorToken(token) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
}

export const doctorApi = {
  getAppointments: () => api.get('/appointments'),
  updateAppointmentStatus: (id, status) => api.patch(`/appointments/${id}/status`, { status }),
  saveAvailability: (slots) => api.post('/availability', { slots }),
  deleteSlot: (id) => api.delete(`/availability/${id}`),
};

export default api;

