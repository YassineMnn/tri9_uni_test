
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ==========================================
// CONFIGURATION
// ==========================================

// Configure the API host in app.json -> expo.extra.apiUrl for your network.
// Physical phone: use your computer's LAN IPv4 address; Android emulator: 10.0.2.2.
import Constants from 'expo-constants';

const API_URL = 'http://192.168.0.219:14000/api';
const TOKEN_KEY = 'tri9uni_token';

console.log('TRI9UNI API URL:', API_URL);

const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});
// ==========================================
// AUTHENTICATION INTERCEPTOR
// ==========================================

api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem(TOKEN_KEY);

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ==========================================
// ERROR HANDLING
// ==========================================

const handleApiError = (error) => {
  console.log(
    'TRI9UNI API ERROR:',
    error.response?.data || error.message
  );

  if (error.response) {
    throw new Error(
      error.response.data?.message ||
      `Server error: ${error.response.status}`
    );
  }

  if (error.request) {
    throw new Error(
      'Cannot connect to Tri9UNI server. Check your Wi-Fi.'
    );
  }

  throw new Error(error.message || 'Unexpected error.');
};

// ==========================================
// AUTHENTICATION
// ==========================================

export const registerUser = async (data) => {
  try {
    const response = await api.post('/auth/register', {
      fullName: data.fullName?.trim(),
      email: data.email?.trim().toLowerCase(),
      phone: data.phone || '',
      password: data.password,
    });

    if (response.data.token) {
      await AsyncStorage.setItem(TOKEN_KEY, response.data.token);
    }

    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const loginUser = async (email, password) => {
  try {
    const response = await api.post('/auth/login', {
      email: email.trim().toLowerCase(),
      password,
    });

    if (!response.data.token) {
      throw new Error('Authentication token was not received.');
    }

    await AsyncStorage.setItem(TOKEN_KEY, response.data.token);

    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const logoutUser = async () => {
  try {
    await AsyncStorage.removeItem(TOKEN_KEY);
  } catch (error) {
    handleApiError(error);
  }
};

export const getCurrentUser = async () => {
  try {
    const response = await api.get('/auth/me');
    return response.data.user;
  } catch (error) {
    handleApiError(error);
  }
};

// ==========================================
// RIDES
// ==========================================

export const searchTrips = async (filters = {}) => {
  try {
    const response = await api.get('/trips', {
      params: filters,
    });

    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const createTrip = async (tripData) => {
  try {
    const response = await api.post('/trips', tripData);
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const getMyTrips = async () => {
  try {
    const response = await api.get('/trips/my');
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const updateTrip = async (tripId, data) => {
  try {
    const response = await api.put(`/trips/${tripId}`, data);
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const deleteTrip = async (tripId) => {
  try {
    const response = await api.delete(`/trips/${tripId}`);
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

// ==========================================
// BOOKINGS
// ==========================================

export const bookTrip = async (tripId) => {
  try {
    const response = await api.post(`/bookings/${tripId}`);
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const getMyBookings = async () => {
  try {
    const response = await api.get('/bookings/my');
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const cancelBooking = async (bookingId) => {
  try {
    const response = await api.patch(
      `/bookings/${bookingId}/cancel`
    );

    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

// ==========================================
// PROFILE
// ==========================================

export const getProfile = async () => {
  try {
    const response = await api.get('/profile');
    return response.data.user;
  } catch (error) {
    handleApiError(error);
  }
};

export const updateProfile = async (data) => {
  try {
    const response = await api.put('/profile', data);
    return response.data.user;
  } catch (error) {
    handleApiError(error);
  }
};

// ==========================================
// REVIEWS
// ==========================================

export const getUserReviews = async (userId) => {
  try {
    const response = await api.get(`/reviews/user/${userId}`);
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const createTripReview = async (
  tripId,
  rating,
  comment = ''
) => {
  try {
    const response = await api.post(`/reviews/trip/${tripId}`, {
      rating,
      comment,
    });

    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

// ==========================================
// EXPORT API INSTANCE
// ==========================================

export default api;
