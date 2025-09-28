import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('userToken') || localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor to handle errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - redirect to login
      localStorage.removeItem('userToken');
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Authentication APIs
export const login = (credentials) => api.post('/auth/login', credentials);
export const register = (userData) => api.post('/auth/register', userData);
export const logout = () => {
  localStorage.removeItem('userToken');
  localStorage.removeItem('token');
  window.location.href = '/';
};

// Room APIs
export const getRooms = (params = {}) => api.get('/rooms', { params });
export const getRoom = (roomId) => api.get(`/rooms/${roomId}`);
export const searchRooms = (searchParams) => api.get('/rooms/search', { params: searchParams });

// Booking APIs
export const createBooking = (bookingData) => api.post('/bookings', bookingData);
export const getBookings = (params = {}) => api.get('/bookings', { params });
export const getBooking = (bookingId) => api.get(`/bookings/${bookingId}`);
export const updateBooking = (bookingId, bookingData) => api.put(`/bookings/${bookingId}`, bookingData);
export const cancelBooking = (bookingId) => api.put(`/bookings/${bookingId}`, { status: 'cancelled' });
export const getUserBookings = (userId) => api.get(`/bookings/user/${userId}`);

// Payment APIs
export const createPayment = (paymentData) => api.post('/payments', paymentData);
export const getPayment = (paymentId) => api.get(`/payments/${paymentId}`);
export const getPaymentsByBooking = (bookingId) => api.get(`/payments/booking/${bookingId}`);
export const processPayment = (paymentData) => api.post('/payments/process', paymentData);

// Feedback APIs
export const createFeedback = (feedbackData) => api.post('/feedback', feedbackData);
export const getFeedback = (params = {}) => api.get('/feedback', { params });
export const getFeedbackItem = (feedbackId) => api.get(`/feedback/${feedbackId}`);

// User Profile APIs
export const getUserProfile = () => api.get('/users/profile');
export const updateUserProfile = (profileData) => api.put('/users/profile', profileData);
export const changePassword = (passwordData) => api.put('/users/change-password', passwordData);

// Utility functions
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount || 0);
};

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

export const formatDateTime = (date) => {
  return new Date(date).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// Helper function to calculate date difference
export const calculateNights = (checkIn, checkOut) => {
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const diffTime = Math.abs(end - start);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

// Validate email format
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Validate phone number
export const isValidPhone = (phone) => {
  const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
  return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''));
};

export default api;