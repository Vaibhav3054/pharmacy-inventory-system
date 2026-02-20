import axios from 'axios';

const API = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' }
});

// Medicine APIs
export const getMedicines = (params) => API.get('/medicines', { params });
export const getMedicine = (id) => API.get(`/medicines/${id}`);
export const createMedicine = (data) => API.post('/medicines', data);
export const updateMedicine = (id, data) => API.put(`/medicines/${id}`, data);
export const deleteMedicine = (id) => API.delete(`/medicines/${id}`);

// Sales APIs
export const getSales = () => API.get('/sales');
export const getSale = (id) => API.get(`/sales/${id}`);
export const createSale = (data) => API.post('/sales', data);

// Dashboard APIs
export const getDashboardStats = () => API.get('/dashboard');

export default API;
