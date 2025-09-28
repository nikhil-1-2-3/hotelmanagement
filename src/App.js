import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

// Import pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import RoomListing from './pages/RoomListing';
import BookingPage from './pages/BookingPage';
import PaymentPage from './pages/PaymentPage';
import MyBookings from './pages/MyBookings';
import Gallery from './pages/Gallery';
import Feedback from './pages/Feedback';
import AboutUs from './pages/AboutUs';

// Admin pages
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageBookings from './pages/admin/ManageBookings';
import AdminFeedback from './pages/admin/AdminFeedback';
import Reports from './pages/admin/Reports';
import AdminManagement from './pages/admin/AdminManagement';
import AdminAccount from './pages/admin/AdminAccount';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          {/* Client Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/rooms" element={<RoomListing />} />
          <Route path="/booking/:roomId" element={<BookingPage />} />
          <Route path="/payment" element={<PaymentPage />} />
          <Route path="/my-bookings" element={<MyBookings />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/feedback" element={<Feedback />} />
          <Route path="/about" element={<AboutUs />} />
          
          {/* Admin Routes */}
          <Route path="/admin" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/bookings" element={<ManageBookings />} />
          <Route path="/admin/feedback" element={<AdminFeedback />} />
          <Route path="/admin/reports" element={<Reports />} />
          <Route path="/admin/management" element={<AdminManagement />} />
          <Route path="/admin/account" element={<AdminAccount />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;