import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

export async function getPatients() {
  const { data } = await api.get('/patients');
  return data;
}

export async function getPatient(id) {
  const { data } = await api.get(`/patients/${id}`);
  return data;
}

export async function createPatient(payload) {
  const { data } = await api.post('/patients', payload);
  return data;
}

export async function analyzeCase(payload) {
  const { data } = await api.post('/analyze', payload);
  return data;
}

export async function analyzePatient(patientId) {
  const { data } = await api.post(`/analyze/${patientId}`);
  return data;
}

export async function uploadFile(file, symptoms = '', patientName = '') {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('symptoms', symptoms);
  formData.append('patient_name', patientName);
  const { data } = await api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export default api;
