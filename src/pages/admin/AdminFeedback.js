import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Badge, Alert, Spinner, Form, InputGroup, Modal } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import AdminNavbar from '../../components/AdminNavbar';
import { getFeedback, approveFeedback, rejectFeedback, getFeedbackStats, formatDate } from '../../services/adminAPI';

const AdminFeedback = () => {
  const navigate = useNavigate();
  const [feedback, setFeedback] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [filters, setFilters] = useState({
    status: 'all',
    rating: 'all',
    type: 'all',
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

    loadFeedback();
    loadStats();
  }, [navigate, filters, pagination.page]);

  const loadFeedback = async () => {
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
      
      const response = await getFeedback(params);
      
      if (response.data.success) {
        setFeedback(response.data.data);
        setPagination(prev => ({
          ...prev,
          total: response.data.total,
          pages: response.data.pagination.pages
        }));
      } else {
        setError('Failed to load feedback');
      }
    } catch (error) {
      console.error('Feedback error:', error);
      setError('Failed to load feedback');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const response = await getFeedbackStats();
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

  const handleViewFeedback = (feedbackItem) => {
    setSelectedFeedback(feedbackItem);
    setShowModal(true);
  };

  const handleApproveFeedback = async (feedbackId) => {
    try {
      const response = await approveFeedback(feedbackId);
      if (response.data.success) {
        setSuccess('Feedback approved successfully!');
        loadFeedback();
        loadStats();
        setShowModal(false);
      } else {
        setError('Failed to approve feedback');
      }
    } catch (error) {
      console.error('Approve error:', error);
      setError('Failed to approve feedback');
    }
  };

  const handleRejectFeedback = async () => {
    if (!rejectReason.trim()) {
      setError('Please provide a reason for rejection');
      return;
    }

    try {
      const response = await rejectFeedback(selectedFeedback._id, rejectReason);
      if (response.data.success) {
        setSuccess('Feedback rejected successfully!');
        loadFeedback();
        loadStats();
        setShowRejectModal(false);
        setShowModal(false);
        setRejectReason('');
      } else {
        setError('Failed to reject feedback');
      }
    } catch (error) {
      console.error('Reject error:', error);
      setError('Failed to reject feedback');
    }
  };

  const getRatingStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <i
          key={i}
          className={`fas fa-star ${i <= rating ? 'text-warning' : 'text-muted'}`}
        ></i>
      );
    }
    return stars;
  };

  const getStatusBadge = (status) => {
    const variants = {
      pending: 'warning',
      approved: 'success',
      rejected: 'danger'
    };
    return (
      <Badge bg={variants[status] || 'secondary'} className="text-capitalize">
        {status}
      </Badge>
    );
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
                <h2 className="fw-bold mb-1">Feedback Management</h2>
                <p className="text-muted mb-0">Review and manage customer feedback</p>
              </div>
              <Button variant="outline-primary" onClick={() => { loadFeedback(); loadStats(); }}>
                <i className="fas fa-sync-alt me-2"></i>
                Refresh
              </Button>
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
                title="Total Reviews"
                value={stats.totalFeedback || 0}
                icon="fa-comments"
                color="primary"
                subtitle="All feedback"
              />
            </Col>
            <Col lg={3} md={6} className="mb-3">
              <StatCard
                title="Pending Review"
                value={stats.pendingFeedback || 0}
                icon="fa-clock"
                color="warning"
                subtitle="Awaiting approval"
              />
            </Col>
            <Col lg={3} md={6} className="mb-3">
              <StatCard
                title="Published"
                value={stats.publishedFeedback || 0}
                icon="fa-check-circle"
                color="success"
                subtitle="Live reviews"
              />
            </Col>
            <Col lg={3} md={6} className="mb-3">
              <StatCard
                title="Average Rating"
                value={stats.averageRating ? `${parseFloat(stats.averageRating).toFixed(1)}★` : 'N/A'}
                icon="fa-star"
                color="info"
                subtitle="Overall rating"
              />
            </Col>
          </Row>
        )}

        {/* Filters */}
        <Card className="border-0 shadow-sm mb-4">
          <Card.Body>
            <Row>
              <Col md={3} className="mb-3">
                <Form.Label className="fw-semibold">Status</Form.Label>
                <Form.Select
                  value={filters.status}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </Form.Select>
              </Col>
              <Col md={3} className="mb-3">
                <Form.Label className="fw-semibold">Rating</Form.Label>
                <Form.Select
                  value={filters.rating}
                  onChange={(e) => handleFilterChange('rating', e.target.value)}
                >
                  <option value="all">All Ratings</option>
                  <option value="5">5 Stars</option>
                  <option value="4">4+ Stars</option>
                  <option value="3">3+ Stars</option>
                  <option value="2">2+ Stars</option>
                  <option value="1">1+ Stars</option>
                </Form.Select>
              </Col>
              <Col md={3} className="mb-3">
                <Form.Label className="fw-semibold">Type</Form.Label>
                <Form.Select
                  value={filters.type}
                  onChange={(e) => handleFilterChange('type', e.target.value)}
                >
                  <option value="all">All Types</option>
                  <option value="general">General</option>
                  <option value="room">Room</option>
                  <option value="service">Service</option>
                  <option value="food">Food</option>
                  <option value="staff">Staff</option>
                  <option value="cleanliness">Cleanliness</option>
                  <option value="complaint">Complaint</option>
                </Form.Select>
              </Col>
              <Col md={3} className="mb-3">
                <Form.Label className="fw-semibold">Search</Form.Label>
                <InputGroup>
                  <Form.Control
                    type="text"
                    placeholder="Search feedback..."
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

        {/* Feedback Table */}
        <Card className="border-0 shadow-sm">
          <Card.Header className="bg-transparent border-0">
            <h5 className="fw-bold mb-0">
              <i className="fas fa-list me-2 text-primary"></i>
              Customer Feedback ({pagination.total})
            </h5>
          </Card.Header>
          <Card.Body>
            {loading ? (
              <div className="text-center py-5">
                <Spinner animation="border" variant="primary" />
                <p className="mt-3 text-muted">Loading feedback...</p>
              </div>
            ) : feedback.length > 0 ? (
              <>
                <Table responsive hover>
                  <thead>
                    <tr>
                      <th>Guest</th>
                      <th>Title</th>
                      <th>Rating</th>
                      <th>Type</th>
                      <th>Date</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {feedback.map((item) => (
                      <tr key={item._id}>
                        <td>
                          <div>
                            <strong>{item.guestInfo?.name || 'Anonymous'}</strong>
                            <br />
                            <small className="text-muted">{item.guestInfo?.email}</small>
                          </div>
                        </td>
                        <td>
                          <div className="text-truncate" style={{ maxWidth: '200px' }}>
                            {item.title}
                          </div>
                        </td>
                        <td>
                          <div>
                            {getRatingStars(item.rating?.overall || 0)}
                            <small className="ms-2 text-muted">({item.rating?.overall || 0})</small>
                          </div>
                        </td>
                        <td>
                          <Badge bg="light" text="dark" className="text-capitalize">
                            {item.type}
                          </Badge>
                        </td>
                        <td>{formatDate(item.createdAt)}</td>
                        <td>{getStatusBadge(item.status)}</td>
                        <td>
                          <Button
                            variant="outline-primary"
                            size="sm"
                            onClick={() => handleViewFeedback(item)}
                          >
                            <i className="fas fa-eye me-1"></i>
                            View
                          </Button>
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
                <i className="fas fa-inbox fa-3x text-muted mb-3"></i>
                <p className="text-muted">No feedback found</p>
              </div>
            )}
          </Card.Body>
        </Card>
      </Container>

      {/* View Feedback Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="fas fa-comment me-2"></i>
            Feedback Details
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedFeedback && (
            <>
              <Row className="mb-4">
                <Col md={6}>
                  <h6 className="fw-bold text-muted">GUEST INFORMATION</h6>
                  <p><strong>Name:</strong> {selectedFeedback.guestInfo?.name || 'Anonymous'}</p>
                  <p><strong>Email:</strong> {selectedFeedback.guestInfo?.email}</p>
                  {selectedFeedback.guestInfo?.phone && (
                    <p><strong>Phone:</strong> {selectedFeedback.guestInfo.phone}</p>
                  )}
                </Col>
                <Col md={6}>
                  <h6 className="fw-bold text-muted">FEEDBACK DETAILS</h6>
                  <p><strong>Date:</strong> {formatDate(selectedFeedback.createdAt)}</p>
                  <p><strong>Type:</strong> <Badge bg="light" text="dark" className="text-capitalize">{selectedFeedback.type}</Badge></p>
                  <p><strong>Status:</strong> {getStatusBadge(selectedFeedback.status)}</p>
                </Col>
              </Row>

              <div className="mb-4">
                <h6 className="fw-bold text-muted">RATING</h6>
                <div className="d-flex align-items-center">
                  <div className="me-3">
                    {getRatingStars(selectedFeedback.rating?.overall || 0)}
                    <span className="ms-2 fw-bold">({selectedFeedback.rating?.overall || 0}/5)</span>
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <h6 className="fw-bold text-muted">TITLE</h6>
                <p className="fw-semibold">{selectedFeedback.title}</p>
              </div>

              <div className="mb-4">
                <h6 className="fw-bold text-muted">COMMENT</h6>
                <p className="text-justify">{selectedFeedback.comment}</p>
              </div>

              {selectedFeedback.room && (
                <div className="mb-4">
                  <h6 className="fw-bold text-muted">ROOM DETAILS</h6>
                  <p><strong>Room:</strong> {selectedFeedback.room.roomNumber} - {selectedFeedback.room.title}</p>
                </div>
              )}

              {selectedFeedback.adminResponse?.message && (
                <div className="mb-4">
                  <h6 className="fw-bold text-muted">ADMIN RESPONSE</h6>
                  <div className="p-3 bg-light rounded">
                    <p className="mb-2">{selectedFeedback.adminResponse.message}</p>
                    <small className="text-muted">
                      Responded on {formatDate(selectedFeedback.adminResponse.respondedAt)}
                    </small>
                  </div>
                </div>
              )}
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          {selectedFeedback && selectedFeedback.status === 'pending' && (
            <>
              <Button
                variant="success"
                onClick={() => handleApproveFeedback(selectedFeedback._id)}
              >
                <i className="fas fa-check me-2"></i>
                Approve
              </Button>
              <Button
                variant="danger"
                onClick={() => setShowRejectModal(true)}
              >
                <i className="fas fa-times me-2"></i>
                Reject
              </Button>
            </>
          )}
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Reject Feedback Modal */}
      <Modal show={showRejectModal} onHide={() => setShowRejectModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="fas fa-times-circle me-2 text-danger"></i>
            Reject Feedback
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group>
            <Form.Label className="fw-semibold">Reason for Rejection</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Please provide a reason for rejecting this feedback..."
              required
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowRejectModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleRejectFeedback}>
            <i className="fas fa-times me-2"></i>
            Reject Feedback
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default AdminFeedback;