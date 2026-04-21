import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
});

// Trucks
export const getTrucks = () => API.get('/trucks');
export const getTruck = (id) => API.get(`/trucks/${id}`);
export const createTruck = (data) => API.post('/trucks', data);
export const updateTruck = (id, data) => API.put(`/trucks/${id}`, data);
export const deleteTruck = (id) => API.delete(`/trucks/${id}`);
export const getTrucksForSale = () => API.get('/trucks/sale/listings');

// Trips
export const getTrips = (params) => API.get('/trips', { params });
export const createTrip = (data) => API.post('/trips', data, {
  headers: { 'Content-Type': 'multipart/form-data' }
});
export const updateTrip = (id, data) => API.put(`/trips/${id}`, data, {
  headers: { 'Content-Type': 'multipart/form-data' }
});
export const deleteTrip = (id) => API.delete(`/trips/${id}`);
export const getMonthlyReport = (year) => API.get('/trips/report/monthly', { params: { year } });

// Dashboard
export const getDashboardStats = () => API.get('/dashboard/stats');

export default API;
