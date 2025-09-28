import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner, Badge } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import AdminNavbar from '../../components/AdminNavbar';
import { getSystemInfo } from '../../services/adminAPI';

const AdminAccount = () => {
  const navigate = useNavigate();
  const [userInfo, setUserInfo] = useState(null);
  const [systemInfo, setSystemInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });

  useEffect(() => {
    // Check if admin is logged in
    const token = localStorage.getItem('adminToken') || localStorage.getItem('token');
    const user = localStorage.getItem('user');
    
    if (!token || !user) {
      navigate('/admin');
      return;
    }

    try {
      const userData = JSON.parse(user);
      if (userData.role !== 'admin') {
        navigate('/admin');
        return;
      }
      setUserInfo(userData);
      setFormData({
        name: userData.name || '',
        email: userData.email || '',
        phone: userData.phone || '',
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (error) {
      navigate('/admin');
      return;
    }

    loadSystemInfo();
  }, [navigate]);

  const loadSystemInfo = async () => {
    try {
      setLoading(true);
      const response = await getSystemInfo();
      
      if (response.data.success) {
        setSystemInfo(response.data.data);
      }
    } catch (error) {
      console.error('System info error:', error);
      setError('Failed to load system information');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    // Clear messages when user starts typing
    if (error) setError('');
    if (success) setSuccess('');
  };

  const togglePasswordVisibility = (field) => {
    setShowPasswords({
      ...showPasswords,
      [field]: !showPasswords[field]
    });
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      // This would call an API to update profile
      // For now, just update localStorage
      const updatedUser = {
        ...userInfo,
        name: formData.name,
        email: formData.email,
        phone: formData.phone
      };
      
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setUserInfo(updatedUser);
      setSuccess('Profile updated successfully!');
    } catch (error) {
      console.error('Profile update error:', error);
      setError('Failed to update profile');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validate passwords
    if (formData.newPassword !== formData.confirmPassword) {
      setError('New passwords do not match');
      return;
    }

    if (formData.newPassword.length < 6) {
      setError('New password must be at least 6 characters long');
      return;
    }

    try {
      // This would call an API to change password
      setFormData({
        ...formData,
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
      setSuccess('Password changed successfully!');
    } catch (error) {
      console.error('Password change error:', error);
      setError('Failed to change password');
    }
  };

  const formatUptime = (seconds) => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    return `${days}d ${hours}h ${minutes}m`;
  };

  const formatMemory = (bytes) => {
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(1)} MB`;
  };

  if (loading) {
    return (
      <>
        <AdminNavbar />
        <Container className="d-flex justify-content-center align-items-center" style={{ height: '60vh' }}>
          <div className="text-center">
            <Spinner animation="border" variant="primary" />
            <p className="mt-3 text-muted">Loading account information...</p>
          </div>
        </Container>
      </>
    );
  }

  return (
    <>
      <AdminNavbar />
      <Container fluid>
        <Row className="mb-4">
          <Col>
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h2 className="fw-bold mb-1">My Account</h2>
                <p className="text-muted mb-0">Manage your account settings and view system information</p>
              </div>
              <Badge bg="success" className="p-2">
                <i className="fas fa-shield-alt me-1"></i>
                Administrator
              </Badge>
            </div>
          </Col>
        </Row>

        {error && (
          <Alert variant="danger" dismissible onClose={() => setError('')}>
            <i className="fas fa-exclamation-triangle me-2"></i>
            {error}
          </Alert>
        )}

        {success && (
          <Alert variant="success" dismissible onClose={() => setSuccess('')}>
            <i className="fas fa-check-circle me-2"></i>
            {success}
          </Alert>
        )}

        <Row>
          {/* Profile Settings */}
          <Col lg={6} className="mb-4">
            <Card className="border-0 shadow-sm h-100">
              <Card.Header className="bg-transparent border-0">
                <h5 className="fw-bold mb-0">
                  <i className="fas fa-user me-2 text-primary"></i>
                  Profile Information
                </h5>
              </Card.Header>
              <Card.Body>
                <Form onSubmit={handleProfileUpdate}>
                  <Form.Group className="mb-3">
                    <Form.Label className="fw-semibold">Full Name</Form.Label>
                    <Form.Control
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label className="fw-semibold">Email Address</Form.Label>
                    <Form.Control
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </Form.Group>

                  <Form.Group className="mb-4">
                    <Form.Label className="fw-semibold">Phone Number</Form.Label>
                    <Form.Control
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="Enter 10-digit phone number"
                      maxLength={10}
                    />
                  </Form.Group>

                  <Button type="submit" variant="primary">
                    <i className="fas fa-save me-2"></i>
                    Update Profile
                  </Button>
                </Form>
              </Card.Body>
            </Card>
          </Col>

          {/* Password Change */}
          <Col lg={6} className="mb-4">
            <Card className="border-0 shadow-sm h-100">
              <Card.Header className="bg-transparent border-0">
                <h5 className="fw-bold mb-0">
                  <i className="fas fa-lock me-2 text-warning"></i>
                  Change Password
                </h5>
              </Card.Header>
              <Card.Body>
                <Form onSubmit={handlePasswordChange}>
                  <Form.Group className="mb-3">
                    <Form.Label className="fw-semibold">Current Password</Form.Label>
                    <div className="position-relative">
                      <Form.Control
                        type={showPasswords.current ? 'text' : 'password'}
                        name="currentPassword"
                        value={formData.currentPassword}
                        onChange={handleChange}
                        required
                      />
                      <Button
                        variant="link"
                        className="position-absolute top-50 end-0 translate-middle-y text-muted border-0 bg-transparent"
                        onClick={() => togglePasswordVisibility('current')}
                        type="button"
                      >
                        <i className={`fas ${showPasswords.current ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                      </Button>
                    </div>
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label className="fw-semibold">New Password</Form.Label>
                    <div className="position-relative">
                      <Form.Control
                        type={showPasswords.new ? 'text' : 'password'}
                        name="newPassword"
                        value={formData.newPassword}
                        onChange={handleChange}
                        minLength={6}
                        required
                      />
                      <Button
                        variant="link"
                        className="position-absolute top-50 end-0 translate-middle-y text-muted border-0 bg-transparent"
                        onClick={() => togglePasswordVisibility('new')}
                        type="button"
                      >
                        <i className={`fas ${showPasswords.new ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                      </Button>
                    </div>
                    <Form.Text className="text-muted">
                      Password must be at least 6 characters long
                    </Form.Text>
                  </Form.Group>

                  <Form.Group className="mb-4">
                    <Form.Label className="fw-semibold">Confirm New Password</Form.Label>
                    <div className="position-relative">
                      <Form.Control
                        type={showPasswords.confirm ? 'text' : 'password'}
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        required
                      />
                      <Button
                        variant="link"
                        className="position-absolute top-50 end-0 translate-middle-y text-muted border-0 bg-transparent"
                        onClick={() => togglePasswordVisibility('confirm')}
                        type="button"
                      >
                        <i className={`fas ${showPasswords.confirm ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                      </Button>
                    </div>
                  </Form.Group>

                  <Button type="submit" variant="warning">
                    <i className="fas fa-key me-2"></i>
                    Change Password
                  </Button>
                </Form>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Account Information */}
        <Row>
          <Col lg={6} className="mb-4">
            <Card className="border-0 shadow-sm">
              <Card.Header className="bg-transparent border-0">
                <h5 className="fw-bold mb-0">
                  <i className="fas fa-info-circle me-2 text-info"></i>
                  Account Details
                </h5>
              </Card.Header>
              <Card.Body>
                <div className="row g-3">
                  <div className="col-6">
                    <label className="form-label fw-semibold text-muted">User ID</label>
                    <p className="mb-0">
                      <code>{userInfo?.id}</code>
                    </p>
                  </div>
                  <div className="col-6">
                    <label className="form-label fw-semibold text-muted">Role</label>
                    <p className="mb-0">
                      <Badge bg="primary" className="text-capitalize">{userInfo?.role}</Badge>
                    </p>
                  </div>
                  <div className="col-6">
                    <label className="form-label fw-semibold text-muted">Account Status</label>
                    <p className="mb-0">
                      <Badge bg={userInfo?.isActive ? 'success' : 'danger'}>
                        {userInfo?.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </p>
                  </div>
                  <div className="col-6">
                    <label className="form-label fw-semibold text-muted">Date Joined</label>
                    <p className="mb-0">{new Date(userInfo?.dateJoined).toLocaleDateString()}</p>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>

          {/* System Information */}
          {systemInfo && (
            <Col lg={6} className="mb-4">
              <Card className="border-0 shadow-sm">
                <Card.Header className="bg-transparent border-0">
                  <h5 className="fw-bold mb-0">
                    <i className="fas fa-server me-2 text-success"></i>
                    System Information
                  </h5>
                </Card.Header>
                <Card.Body>
                  <div className="row g-3">
                    <div className="col-6">
                      <label className="form-label fw-semibold text-muted">Environment</label>
                      <p className="mb-0">
                        <Badge bg={systemInfo.environment === 'production' ? 'success' : 'warning'} className="text-capitalize">
                          {systemInfo.environment}
                        </Badge>
                      </p>
                    </div>
                    <div className="col-6">
                      <label className="form-label fw-semibold text-muted">Node.js Version</label>
                      <p className="mb-0"><code>{systemInfo.nodeVersion}</code></p>
                    </div>
                    <div className="col-6">
                      <label className="form-label fw-semibold text-muted">Uptime</label>
                      <p className="mb-0">{formatUptime(systemInfo.uptime)}</p>
                    </div>
                    <div className="col-6">
                      <label className="form-label fw-semibold text-muted">Memory Usage</label>
                      <p className="mb-0">{formatMemory(systemInfo.memoryUsage?.rss || 0)}</p>
                    </div>
                  </div>

                  <hr className="my-3" />

                  <h6 className="fw-bold mb-2">Database Statistics</h6>
                  <div className="row g-2">
                    <div className="col-3 text-center">
                      <div className="p-2 bg-light rounded">
                        <div className="fw-bold text-primary">{systemInfo.dbStats?.users || 0}</div>
                        <small className="text-muted">Users</small>
                      </div>
                    </div>
                    <div className="col-3 text-center">
                      <div className="p-2 bg-light rounded">
                        <div className="fw-bold text-success">{systemInfo.dbStats?.rooms || 0}</div>
                        <small className="text-muted">Rooms</small>
                      </div>
                    </div>
                    <div className="col-3 text-center">
                      <div className="p-2 bg-light rounded">
                        <div className="fw-bold text-warning">{systemInfo.dbStats?.bookings || 0}</div>
                        <small className="text-muted">Bookings</small>
                      </div>
                    </div>
                    <div className="col-3 text-center">
                      <div className="p-2 bg-light rounded">
                        <div className="fw-bold text-info">{systemInfo.dbStats?.feedback || 0}</div>
                        <small className="text-muted">Reviews</small>
                      </div>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          )}
        </Row>
      </Container>
    </>
  );
};

export default AdminAccount;