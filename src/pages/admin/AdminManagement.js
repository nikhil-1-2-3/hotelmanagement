import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Badge, Alert, Spinner, Form, InputGroup, Modal } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import AdminNavbar from '../../components/AdminNavbar';
import { getUsers, createUser, updateUser, deleteUser, getUserStats, formatDate } from '../../services/adminAPI';

const AdminManagement = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'user',
    isActive: true
  });
  const [filters, setFilters] = useState({
    role: 'all',
    isActive: 'all',
    search: ''
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 1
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
    } catch (error) {
      navigate('/admin');
      return;
    }

    loadUsers();
    loadStats();
  }, [navigate, filters, pagination.page]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const params = {
        page: pagination.page,
        limit: pagination.limit,
        ...filters
      };
      
      // Remove 'all' values
      Object.keys(params).forEach(key => {
        if (params[key] === 'all') {
          delete params[key];
        }
      });
      
      const response = await getUsers(params);
      
      if (response.data.success) {
        setUsers(response.data.data);
        setPagination(prev => ({
          ...prev,
          total: response.data.total,
          pages: response.data.pagination.pages
        }));
      } else {
        setError('Failed to load users');
      }
    } catch (error) {
      console.error('Users error:', error);
      setError('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const response = await getUserStats();
      if (response.data.success) {
        setStats(response.data.data);
      }
    } catch (error) {
      console.error('Stats error:', error);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  const handleShowModal = (user = null) => {
    if (user) {
      setEditMode(true);
      setSelectedUser(user);
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        password: '',
        role: user.role || 'user',
        isActive: user.isActive !== undefined ? user.isActive : true
      });
    } else {
      setEditMode(false);
      setSelectedUser(null);
      setFormData({
        name: '',
        email: '',
        phone: '',
        password: '',
        role: 'user',
        isActive: true
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditMode(false);
    setSelectedUser(null);
    setFormData({
      name: '',
      email: '',
      phone: '',
      password: '',
      role: 'user',
      isActive: true
    });
  };

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({
      ...formData,
      [e.target.name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      let response;
      if (editMode && selectedUser) {
        // Update user
        const updateData = { ...formData };
        if (!updateData.password) {
          delete updateData.password; // Don't update password if empty
        }
        response = await updateUser(selectedUser._id, updateData);
      } else {
        // Create new user
        if (!formData.password || formData.password.length < 6) {
          setError('Password must be at least 6 characters long');
          return;
        }
        response = await createUser(formData);
      }

      if (response.data.success) {
        setSuccess(editMode ? 'User updated successfully!' : 'User created successfully!');
        loadUsers();
        loadStats();
        handleCloseModal();
      } else {
        setError(response.data.message || 'Operation failed');
      }
    } catch (error) {
      console.error('Submit error:', error);
      if (error.response?.data?.message) {
        setError(error.response.data.message);
      } else {
        setError('Operation failed');
      }
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await deleteUser(userId);
      if (response.data.success) {
        setSuccess('User deleted successfully!');
        loadUsers();
        loadStats();
      } else {
        setError('Failed to delete user');
      }
    } catch (error) {
      console.error('Delete error:', error);
      if (error.response?.data?.message) {
        setError(error.response.data.message);
      } else {
        setError('Failed to delete user');
      }
    }
  };

  const StatCard = ({ title, value, icon, color, subtitle }) => (
    <Card className="h-100 border-0 shadow-sm">
      <Card.Body>
        <div className="d-flex align-items-center">
          <div className={`p-3 rounded-circle bg-${color} bg-opacity-10 me-3`}>
            <i className={`fas ${icon} fa-lg text-${color}`}></i>
          </div>
          <div className="flex-grow-1">
            <h6 className="text-muted mb-1">{title}</h6>
            <h4 className="mb-0 fw-bold">{value}</h4>
            {subtitle && <small className="text-muted">{subtitle}</small>}
          </div>
        </div>
      </Card.Body>
    </Card>
  );

  return (
    <>
      <AdminNavbar />
      <Container fluid>
        {/* Header */}
        <Row className="mb-4">
          <Col>
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h2 className="fw-bold mb-1">User Management</h2>
                <p className="text-muted mb-0">Manage system users and administrators</p>
              </div>
              <div>
                <Button 
                  variant="success" 
                  onClick={() => handleShowModal()}
                  className="me-2"
                >
                  <i className="fas fa-plus me-2"></i>
                  Add User
                </Button>
                <Button variant="outline-primary" onClick={() => { loadUsers(); loadStats(); }}>
                  <i className="fas fa-sync-alt me-2"></i>
                  Refresh
                </Button>
              </div>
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

        {/* Statistics */}
        {stats && (
          <Row className="mb-4">
            <Col lg={3} md={6} className="mb-3">
              <StatCard
                title="Total Users"
                value={stats.totalUsers || 0}
                icon="fa-users"
                color="primary"
                subtitle="All customers"
              />
            </Col>
            <Col lg={3} md={6} className="mb-3">
              <StatCard
                title="Active Users"
                value={stats.activeUsers || 0}
                icon="fa-user-check"
                color="success"
                subtitle="Currently active"
              />
            </Col>
            <Col lg={3} md={6} className="mb-3">
              <StatCard
                title="Administrators"
                value={stats.totalAdmins || 0}
                icon="fa-user-shield"
                color="warning"
                subtitle="Admin accounts"
              />
            </Col>
            <Col lg={3} md={6} className="mb-3">
              <StatCard
                title="New This Month"
                value={stats.newUsersThisMonth || 0}
                icon="fa-user-plus"
                color="info"
                subtitle="Recent registrations"
              />
            </Col>
          </Row>
        )}

        {/* Filters */}
        <Card className="border-0 shadow-sm mb-4">
          <Card.Body>
            <Row>
              <Col md={3} className="mb-3">
                <Form.Label className="fw-semibold">Role</Form.Label>
                <Form.Select
                  value={filters.role}
                  onChange={(e) => handleFilterChange('role', e.target.value)}
                >
                  <option value="all">All Roles</option>
                  <option value="user">Users</option>
                  <option value="admin">Administrators</option>
                </Form.Select>
              </Col>
              <Col md={3} className="mb-3">
                <Form.Label className="fw-semibold">Status</Form.Label>
                <Form.Select
                  value={filters.isActive}
                  onChange={(e) => handleFilterChange('isActive', e.target.value)}
                >
                  <option value="all">All Status</option>
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </Form.Select>
              </Col>
              <Col md={6} className="mb-3">
                <Form.Label className="fw-semibold">Search</Form.Label>
                <InputGroup>
                  <Form.Control
                    type="text"
                    placeholder="Search by name, email, or phone..."
                    value={filters.search}
                    onChange={(e) => handleFilterChange('search', e.target.value)}
                  />
                  <Button variant="outline-secondary">
                    <i className="fas fa-search"></i>
                  </Button>
                </InputGroup>
              </Col>
            </Row>
          </Card.Body>
        </Card>

        {/* Users Table */}
        <Card className="border-0 shadow-sm">
          <Card.Header className="bg-transparent border-0">
            <h5 className="fw-bold mb-0">
              <i className="fas fa-users me-2 text-primary"></i>
              System Users ({pagination.total})
            </h5>
          </Card.Header>
          <Card.Body>
            {loading ? (
              <div className="text-center py-5">
                <Spinner animation="border" variant="primary" />
                <p className="mt-3 text-muted">Loading users...</p>
              </div>
            ) : users.length > 0 ? (
              <>
                <Table responsive hover>
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Contact</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Joined Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user._id}>
                        <td>
                          <div className="d-flex align-items-center">
                            <div className="p-2 bg-primary bg-opacity-10 rounded-circle me-3">
                              <i className={`fas ${user.role === 'admin' ? 'fa-user-shield' : 'fa-user'} text-primary`}></i>
                            </div>
                            <div>
                              <strong>{user.name}</strong>
                              <br />
                              <small className="text-muted">{user.email}</small>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div>
                            {user.phone && (
                              <>
                                <i className="fas fa-phone me-1 text-muted"></i>
                                {user.phone}
                                <br />
                              </>
                            )}
                            <i className="fas fa-envelope me-1 text-muted"></i>
                            {user.email}
                          </div>
                        </td>
                        <td>
                          <Badge 
                            bg={user.role === 'admin' ? 'warning' : 'primary'} 
                            className="text-capitalize"
                          >
                            {user.role}
                          </Badge>
                        </td>
                        <td>
                          <Badge bg={user.isActive ? 'success' : 'danger'}>
                            {user.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </td>
                        <td>{formatDate(user.dateJoined)}</td>
                        <td>
                          <div className="btn-group" role="group">
                            <Button
                              variant="outline-primary"
                              size="sm"
                              onClick={() => handleShowModal(user)}
                            >
                              <i className="fas fa-edit"></i>
                            </Button>
                            <Button
                              variant="outline-danger"
                              size="sm"
                              onClick={() => handleDeleteUser(user._id)}
                            >
                              <i className="fas fa-trash"></i>
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>

                {/* Pagination */}
                {pagination.pages > 1 && (
                  <div className="d-flex justify-content-between align-items-center mt-3">
                    <small className="text-muted">
                      Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} entries
                    </small>
                    <div>
                      <Button
                        variant="outline-primary"
                        size="sm"
                        disabled={pagination.page === 1}
                        onClick={() => handlePageChange(pagination.page - 1)}
                        className="me-2"
                      >
                        Previous
                      </Button>
                      <span className="mx-2">
                        Page {pagination.page} of {pagination.pages}
                      </span>
                      <Button
                        variant="outline-primary"
                        size="sm"
                        disabled={pagination.page === pagination.pages}
                        onClick={() => handlePageChange(pagination.page + 1)}
                        className="ms-2"
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-5">
                <i className="fas fa-users fa-3x text-muted mb-3"></i>
                <p className="text-muted">No users found</p>
              </div>
            )}
          </Card.Body>
        </Card>
      </Container>

      {/* Add/Edit User Modal */}
      <Modal show={showModal} onHide={handleCloseModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            <i className={`fas ${editMode ? 'fa-edit' : 'fa-plus'} me-2`}></i>
            {editMode ? 'Edit User' : 'Add New User'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Row>
              <Col md={6} className="mb-3">
                <Form.Label className="fw-semibold">Full Name</Form.Label>
                <Form.Control
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter full name"
                  required
                />
              </Col>
              <Col md={6} className="mb-3">
                <Form.Label className="fw-semibold">Email Address</Form.Label>
                <Form.Control
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter email address"
                  required
                />
              </Col>
              <Col md={6} className="mb-3">
                <Form.Label className="fw-semibold">Phone Number</Form.Label>
                <Form.Control
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Enter 10-digit phone number"
                  maxLength={10}
                />
              </Col>
              <Col md={6} className="mb-3">
                <Form.Label className="fw-semibold">Role</Form.Label>
                <Form.Select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  required
                >
                  <option value="user">User</option>
                  <option value="admin">Administrator</option>
                </Form.Select>
              </Col>
              <Col md={6} className="mb-3">
                <Form.Label className="fw-semibold">
                  {editMode ? 'New Password (leave blank to keep current)' : 'Password'}
                </Form.Label>
                <Form.Control
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder={editMode ? 'Enter new password' : 'Enter password'}
                  minLength={6}
                  required={!editMode}
                />
                {!editMode && (
                  <Form.Text className="text-muted">
                    Password must be at least 6 characters long
                  </Form.Text>
                )}
              </Col>
              <Col md={6} className="mb-3 d-flex align-items-end">
                <Form.Check
                  type="checkbox"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleChange}
                  label="Account is active"
                  className="fw-semibold"
                />
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCloseModal}>
              Cancel
            </Button>
            <Button type="submit" variant={editMode ? 'primary' : 'success'}>
              <i className={`fas ${editMode ? 'fa-save' : 'fa-plus'} me-2`}></i>
              {editMode ? 'Update User' : 'Create User'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </>
  );
};

export default AdminManagement;