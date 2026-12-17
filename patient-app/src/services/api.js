import axios from 'axios';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 8000,
  headers: { 'Content-Type': 'application/json' },
});

export function setAuthToken(token) {
  if (token) {
    client.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete client.defaults.headers.common.Authorization;
  }
}

export const patientApi = {
  checkHealth: () => axios.get(API_BASE_URL.replace('/api/v1', '/api/health'), { timeout: 4000 }),
  getDoctors: (params) => client.get('/doctors', { params }),
  getDoctorById: (id) => client.get(`/doctors/${id}`),
  getDoctorAvailability: (id, params) => client.get(`/doctors/${id}/availability`, { params }),
  createAppointment: (payload) => client.post('/appointments', payload),
  getAppointments: () => client.get('/appointments'),
  cancelAppointment: (id) => client.patch(`/appointments/${id}/cancel`),
};

export default client;

