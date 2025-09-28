import React, { useState, useEffect } from 'react';
import { Navbar, Nav, NavDropdown, Container, Badge } from 'react-bootstrap';
import { useNavigate, useLocation } from 'react-router-dom';

const AdminNavbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [adminName, setAdminName] = useState('');
  const [pendingCounts, setPendingCounts] = useState({
    bookings: 0,
    feedback: 0
  });

  useEffect(() => {
    // Get admin info from localStorage
    const token = localStorage.getItem('adminToken') || localStorage.getItem('token');
    const user = localStorage.getItem('user');
    
    if (user) {
      try {
        const userData = JSON.parse(user);
        setAdminName(userData.name || 'Admin');
      } catch (error) {
        console.error('Error parsing user data:', error);
      }
    }

    // Load pending counts (you might want to fetch this from API)
    loadPendingCounts();
  }, []);

  const loadPendingCounts = async () => {
    try {
      // This would typically fetch from your API
      // For now, we'll use placeholder values
      setPendingCounts({
        bookings: 3,
        feedback: 5
      });
    } catch (error) {
      console.error('Error loading pending counts:', error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/admin');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <Navbar bg="dark" variant="dark" expand="lg" className="mb-4">
      <Container fluid>
        <Navbar.Brand href="/admin/dashboard">
          <i className="fas fa-hotel me-2"></i>
          Hotel Admin
        </Navbar.Brand>
        
        <Navbar.Toggle aria-controls="admin-navbar-nav" />
        
        <Navbar.Collapse id="admin-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link 
              href="/admin/dashboard"
              className={isActive('/admin/dashboard') ? 'active' : ''}
            >
              <i className="fas fa-tachometer-alt me-1"></i>
              Dashboard
            </Nav.Link>
            
            <Nav.Link 
              href="/admin/bookings"
              className={isActive('/admin/bookings') ? 'active' : ''}
            >
              <i className="fas fa-calendar-check me-1"></i>
              Bookings
              {pendingCounts.bookings > 0 && (
                <Badge bg="danger" className="ms-1">
                  {pendingCounts.bookings}
                </Badge>
              )}
            </Nav.Link>
            
            <NavDropdown 
              title={
                <span>
                  <i className="fas fa-bed me-1"></i>
                  Rooms
                </span>
              } 
              id="rooms-nav-dropdown"
            >
              <NavDropdown.Item href="/admin/rooms">
                <i className="fas fa-list me-1"></i>
                All Rooms
              </NavDropdown.Item>
              <NavDropdown.Item href="/admin/rooms/add">
                <i className="fas fa-plus me-1"></i>
                Add Room
              </NavDropdown.Item>
              <NavDropdown.Divider />
              <NavDropdown.Item href="/admin/rooms/availability">
                <i className="fas fa-calendar-alt me-1"></i>
                Availability Calendar
              </NavDropdown.Item>
            </NavDropdown>
            
            <Nav.Link 
              href="/admin/feedback"
              className={isActive('/admin/feedback') ? 'active' : ''}
            >
              <i className="fas fa-comments me-1"></i>
              Feedback
              {pendingCounts.feedback > 0 && (
                <Badge bg="warning" className="ms-1">
                  {pendingCounts.feedback}
                </Badge>
              )}
            </Nav.Link>
            
            <NavDropdown 
              title={
                <span>
                  <i className="fas fa-chart-bar me-1"></i>
                  Reports
                </span>
              } 
              id="reports-nav-dropdown"
            >
              <NavDropdown.Item href="/admin/reports">
                <i className="fas fa-chart-line me-1"></i>
                Overview
              </NavDropdown.Item>
              <NavDropdown.Divider />
              <NavDropdown.Item href="/admin/reports/bookings">
                <i className="fas fa-calendar-check me-1"></i>
                Booking Reports
              </NavDropdown.Item>
              <NavDropdown.Item href="/admin/reports/revenue">
                <i className="fas fa-dollar-sign me-1"></i>
                Revenue Reports
              </NavDropdown.Item>
              <NavDropdown.Item href="/admin/reports/occupancy">
                <i className="fas fa-percentage me-1"></i>
                Occupancy Reports
              </NavDropdown.Item>
            </NavDropdown>
            
            <Nav.Link 
              href="/admin/management"
              className={isActive('/admin/management') ? 'active' : ''}
            >
              <i className="fas fa-users-cog me-1"></i>
              User Management
            </Nav.Link>
          </Nav>
          
          <Nav>
            <NavDropdown 
              title={
                <span>
                  <i className="fas fa-user-shield me-1"></i>
                  {adminName}
                </span>
              } 
              id="admin-profile-dropdown"
              align="end"
            >
              <NavDropdown.Item href="/admin/account">
                <i className="fas fa-user me-1"></i>
                My Account
              </NavDropdown.Item>
              <NavDropdown.Item href="/admin/settings">
                <i className="fas fa-cog me-1"></i>
                Settings
              </NavDropdown.Item>
              <NavDropdown.Divider />
              <NavDropdown.Item onClick={handleLogout}>
                <i className="fas fa-sign-out-alt me-1"></i>
                Logout
              </NavDropdown.Item>
            </NavDropdown>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default AdminNavbar;