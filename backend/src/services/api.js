import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'http://192.168.11.124:4000/api';
const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('campusride_token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export const registerUser = async (data) => {
  const response = await api.post('/auth/register', {
    fullName: data.fullName,
    email: data.email,
    phone: data.phone,
    password: data.password,
  });

  await AsyncStorage.setItem('campusride_token', response.data.token);
  return response.data;
};

export const loginUser = async (email, password) => {
  const response = await api.post('/auth/login', {
    email,
    password,
  });

  await AsyncStorage.setItem('campusride_token', response.data.token);
  return response.data;
};

export const getCurrentUser = async () => {
  const response = await api.get('/auth/me');
  return response.data.user;
};

export const logoutUser = async () => {
  await AsyncStorage.removeItem('campusride_token');
};

export const bookTrip = async (tripId) => {
  const response = await api.post(`/bookings/${tripId}`);
  return response.data;
};

export const getMyBookings = async () => {
  const response = await api.get('/bookings/my');
  return response.data;
};
export const getMyTrips = async () => {
  const response = await api.get('/trips/my');
  return response.data;
};

export const updateTrip = async (tripId, data) => {
  const response = await api.put(`/trips/${tripId}`, data);
  return response.data;
};

export const deleteTrip = async (tripId) => {
  const response = await api.delete(`/trips/${tripId}`);
  return response.data;
};

export default api;