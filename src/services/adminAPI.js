import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance with default config
const adminAPI = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include auth token
adminAPI.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('adminToken') || localStorage.getItem('token');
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
adminAPI.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - redirect to admin login
      localStorage.removeItem('adminToken');
      localStorage.removeItem('token');
      window.location.href = '/admin';
    }
    return Promise.reject(error);
  }
);

// Dashboard APIs
export const getDashboardData = () => adminAPI.get('/admin/dashboard');

// User Management APIs
export const getUsers = (params = {}) => adminAPI.get('/admin/users', { params });
export const createUser = (userData) => adminAPI.post('/admin/users', userData);
export const updateUser = (userId, userData) => adminAPI.put(`/admin/users/${userId}`, userData);
export const deleteUser = (userId) => adminAPI.delete(`/admin/users/${userId}`);
export const getUserStats = () => adminAPI.get('/admin/stats/users');

// Room Management APIs
export const getRooms = (params = {}) => adminAPI.get('/rooms', { params });
export const getRoom = (roomId) => adminAPI.get(`/rooms/${roomId}`);
export const createRoom = (roomData) => {
  const config = roomData instanceof FormData ? 
    { headers: { 'Content-Type': 'multipart/form-data' } } : {};
  return adminAPI.post('/rooms', roomData, config);
};
export const updateRoom = (roomId, roomData) => {
  const config = roomData instanceof FormData ? 
    { headers: { 'Content-Type': 'multipart/form-data' } } : {};
  return adminAPI.put(`/rooms/${roomId}`, roomData, config);
};
export const deleteRoom = (roomId) => adminAPI.delete(`/rooms/${roomId}`);

// Booking Management APIs
export const getBookings = (params = {}) => adminAPI.get('/bookings', { params });
export const getBooking = (bookingId) => adminAPI.get(`/bookings/${bookingId}`);
export const updateBookingStatus = (bookingId, status, notes) => 
  adminAPI.put(`/bookings/${bookingId}/status`, { status, notes });
export const getBookingStats = () => adminAPI.get('/bookings/stats/overview');
export const getBookingCalendar = (year, month) => 
  adminAPI.get(`/bookings/calendar/${year}/${month}`);

// Feedback Management APIs
export const getFeedback = (params = {}) => adminAPI.get('/feedback', { params });
export const getFeedbackItem = (feedbackId) => adminAPI.get(`/feedback/${feedbackId}`);
export const approveFeedback = (feedbackId) => adminAPI.put(`/feedback/${feedbackId}/approve`);
export const rejectFeedback = (feedbackId, reason) => 
  adminAPI.put(`/feedback/${feedbackId}/reject`, { reason });
export const getFeedbackStats = () => adminAPI.get('/feedback/stats/overview');

// Reports APIs
export const getBookingReport = (params = {}) => adminAPI.get('/reports/bookings', { params });
export const getRevenueReport = (params = {}) => adminAPI.get('/reports/revenue', { params });
export const getOccupancyReport = (params = {}) => adminAPI.get('/reports/occupancy', { params });
export const getCustomerReport = (params = {}) => adminAPI.get('/reports/customers', { params });
export const getFeedbackReport = (params = {}) => adminAPI.get('/reports/feedback', { params });

// System APIs
export const getSystemInfo = () => adminAPI.get('/admin/system/info');

// Authentication APIs
export const loginAdmin = (credentials) => adminAPI.post('/auth/login', credentials);

// Utility function to handle file downloads
export const downloadReport = async (reportType, params = {}) => {
  try {
    const response = await adminAPI.get(`/reports/${reportType}`, {
      params: { ...params, format: 'csv' },
      responseType: 'blob'
    });
    
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${reportType}_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Download failed:', error);
    throw error;
  }
};

// Helper functions
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount);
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

export default adminAPI;