import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Badge, Alert, Spinner, Form, InputGroup, Modal } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import AdminNavbar from '../../components/AdminNavbar';
import { getBookings, updateBookingStatus, getBookingStats, formatCurrency, formatDateTime } from '../../services/adminAPI';

const ManageBookings = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [statusUpdate, setStatusUpdate] = useState({
    status: '',
    notes: ''
  });
  const [filters, setFilters] = useState({
    status: 'all',
    search: ''
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 1
  });

  useEffect(() => {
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

    loadBookings();
    loadStats();
  }, [navigate, filters, pagination.page]);

  const loadBookings = async () => {
    try {
      setLoading(true);
      const params = {
        page: pagination.page,
        limit: pagination.limit,
        ...filters
      };
      
      Object.keys(params).forEach(key => {
        if (params[key] === 'all') {
          delete params[key];
        }
      });
      
      const response = await getBookings(params);
      
      if (response.data.success) {
        setBookings(response.data.data);
        setPagination(prev => ({
          ...prev,
          total: response.data.total,
          pages: response.data.pagination.pages
        }));
      } else {
        setError('Failed to load bookings');
      }
    } catch (error) {
      console.error('Bookings error:', error);
      setError('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const response = await getBookingStats();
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

  const handleViewBooking = (booking) => {
    setSelectedBooking(booking);
    setShowModal(true);
  };

  const handleShowStatusModal = (booking, status) => {
    setSelectedBooking(booking);
    setStatusUpdate({ status, notes: '' });
    setShowStatusModal(true);
  };

  const handleStatusUpdate = async () => {
    if (!statusUpdate.status) {
      setError('Please select a status');
      return;
    }

    try {
      const response = await updateBookingStatus(
        selectedBooking._id,
        statusUpdate.status,
        statusUpdate.notes
      );
      
      if (response.data.success) {
        setSuccess(`Booking ${statusUpdate.status} successfully!`);
        loadBookings();
        loadStats();
        setShowStatusModal(false);
        setShowModal(false);
        setStatusUpdate({ status: '', notes: '' });
      } else {
        setError('Failed to update booking status');
      }
    } catch (error) {
      console.error('Status update error:', error);
      setError('Failed to update booking status');
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      pending: 'warning',
      confirmed: 'success',
      'checked-in': 'info',
      'checked-out': 'secondary',
      cancelled: 'danger',
      'no-show': 'dark'
    };
    return (
      <Badge bg={variants[status] || 'secondary'} className="text-capitalize">
        {status.replace('-', ' ')}
      </Badge>
    );
  };

  const getPaymentBadge = (status) => {
    const variants = {
      pending: 'warning',
      paid: 'success',
      partial: 'info',
      refunded: 'secondary',
      failed: 'danger'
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
        <Row className="mb-4">
          <Col>
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h2 className="fw-bold mb-1">Booking Management</h2>
                <p className="text-muted mb-0">Manage hotel reservations and bookings</p>
              </div>
              <Button variant="outline-primary" onClick={() => { loadBookings(); loadStats(); }}>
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
                title="Total Bookings"
                value={stats.totalBookings || 0}
                icon="fa-calendar-check"
                color="primary"
                subtitle="All reservations"
              />
            </Col>
            <Col lg={3} md={6} className="mb-3">
              <StatCard
                title="This Month"
                value={stats.thisMonthBookings || 0}
                icon="fa-calendar-alt"
                color="success"
                subtitle="Current month"
              />
            </Col>
            <Col lg={3} md={6} className="mb-3">
              <StatCard
                title="Monthly Revenue"
                value={formatCurrency(stats.monthlyRevenue || 0)}
                icon="fa-dollar-sign"
                color="warning"
                subtitle="This month"
              />
            </Col>
            <Col lg={3} md={6} className="mb-3">
              <StatCard
                title="Current Occupancy"
                value={stats.currentOccupancy || 0}
                icon="fa-bed"
                color="info"
                subtitle="Rooms occupied"
              />
            </Col>
          </Row>
        )}

        {/* Filters */}
        <Card className="border-0 shadow-sm mb-4">
          <Card.Body>
            <Row>
              <Col md={4} className="mb-3">
                <Form.Label className="fw-semibold">Status</Form.Label>
                <Form.Select
                  value={filters.status}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="checked-in">Checked In</option>
                  <option value="checked-out">Checked Out</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="no-show">No Show</option>
                </Form.Select>
              </Col>
              <Col md={8} className="mb-3">
                <Form.Label className="fw-semibold">Search</Form.Label>
                <InputGroup>
                  <Form.Control
                    type="text"
                    placeholder="Search by booking ID, guest name, or email..."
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

        {/* Bookings Table */}
        <Card className="border-0 shadow-sm">
          <Card.Header className="bg-transparent border-0">
            <h5 className="fw-bold mb-0">
              <i className="fas fa-list me-2 text-primary"></i>
              Reservations ({pagination.total})
            </h5>
          </Card.Header>
          <Card.Body>
            {loading ? (
              <div className="text-center py-5">
                <Spinner animation="border" variant="primary" />
                <p className="mt-3 text-muted">Loading bookings...</p>
              </div>
            ) : bookings.length > 0 ? (
              <>
                <Table responsive hover>
                  <thead>
                    <tr>
                      <th>Booking ID</th>
                      <th>Guest</th>
                      <th>Room</th>
                      <th>Dates</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Payment</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((booking) => (
                      <tr key={booking._id}>
                        <td>
                          <code>{booking.bookingId}</code>
                        </td>
                        <td>
                          <div>
                            <strong>{booking.user?.name || 'N/A'}</strong>
                            <br />
                            <small className="text-muted">{booking.user?.email}</small>
                          </div>
                        </td>
                        <td>
                          <div>
                            <strong>{booking.room?.roomNumber || 'N/A'}</strong>
                            <br />
                            <small className="text-muted text-capitalize">{booking.room?.type}</small>
                          </div>
                        </td>
                        <td>
                          <div>
                            <strong>In:</strong> {formatDateTime(booking.checkInDate)}
                            <br />
                            <strong>Out:</strong> {formatDateTime(booking.checkOutDate)}
                            <br />
                            <small className="text-muted">{booking.pricing?.nights} nights</small>
                          </div>
                        </td>
                        <td className="fw-semibold">
                          {formatCurrency(booking.pricing?.totalAmount || 0)}
                        </td>
                        <td>{getStatusBadge(booking.status)}</td>
                        <td>{getPaymentBadge(booking.paymentStatus)}</td>
                        <td>
                          <div className="btn-group" role="group">
                            <Button
                              variant="outline-primary"
                              size="sm"
                              onClick={() => handleViewBooking(booking)}
                            >
                              <i className="fas fa-eye"></i>
                            </Button>
                            {booking.status === 'pending' && (
                              <Button
                                variant="outline-success"
                                size="sm"
                                onClick={() => handleShowStatusModal(booking, 'confirmed')}
                              >
                                <i className="fas fa-check"></i>
                              </Button>
                            )}
                            {booking.status === 'confirmed' && (
                              <Button
                                variant="outline-info"
                                size="sm"
                                onClick={() => handleShowStatusModal(booking, 'checked-in')}
                              >
                                <i className="fas fa-sign-in-alt"></i>
                              </Button>
                            )}
                            {booking.status === 'checked-in' && (
                              <Button
                                variant="outline-secondary"
                                size="sm"
                                onClick={() => handleShowStatusModal(booking, 'checked-out')}
                              >
                                <i className="fas fa-sign-out-alt"></i>
                              </Button>
                            )}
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
                <i className="fas fa-calendar-times fa-3x text-muted mb-3"></i>
                <p className="text-muted">No bookings found</p>
              </div>
            )}
          </Card.Body>
        </Card>
      </Container>

      {/* View Booking Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="fas fa-calendar-check me-2"></i>
            Booking Details - {selectedBooking?.bookingId}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedBooking && (
            <>
              <Row className="mb-4">
                <Col md={6}>
                  <h6 className="fw-bold text-muted">GUEST INFORMATION</h6>
                  <p><strong>Name:</strong> {selectedBooking.user?.name}</p>
                  <p><strong>Email:</strong> {selectedBooking.user?.email}</p>
                  <p><strong>Phone:</strong> {selectedBooking.contactInfo?.phone}</p>
                </Col>
                <Col md={6}>
                  <h6 className="fw-bold text-muted">BOOKING DETAILS</h6>
                  <p><strong>Booking ID:</strong> <code>{selectedBooking.bookingId}</code></p>
                  <p><strong>Status:</strong> {getStatusBadge(selectedBooking.status)}</p>
                  <p><strong>Payment:</strong> {getPaymentBadge(selectedBooking.paymentStatus)}</p>
                </Col>
              </Row>

              <Row className="mb-4">
                <Col md={6}>
                  <h6 className="fw-bold text-muted">ROOM INFORMATION</h6>
                  <p><strong>Room:</strong> {selectedBooking.room?.roomNumber} - {selectedBooking.room?.title}</p>
                  <p><strong>Type:</strong> <span className="text-capitalize">{selectedBooking.room?.type}</span></p>
                </Col>
                <Col md={6}>
                  <h6 className="fw-bold text-muted">STAY DETAILS</h6>
                  <p><strong>Check-in:</strong> {formatDateTime(selectedBooking.checkInDate)}</p>
                  <p><strong>Check-out:</strong> {formatDateTime(selectedBooking.checkOutDate)}</p>
                  <p><strong>Guests:</strong> {selectedBooking.guests?.adults} adults, {selectedBooking.guests?.children || 0} children</p>
                  <p><strong>Nights:</strong> {selectedBooking.pricing?.nights}</p>
                </Col>
              </Row>

              <div className="mb-4">
                <h6 className="fw-bold text-muted">PRICING BREAKDOWN</h6>
                <div className="p-3 bg-light rounded">
                  <div className="d-flex justify-content-between">
                    <span>Room Price ({selectedBooking.pricing?.nights} nights)</span>
                    <span>{formatCurrency(selectedBooking.pricing?.subtotal || 0)}</span>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span>Taxes</span>
                    <span>{formatCurrency(selectedBooking.pricing?.taxes || 0)}</span>
                  </div>
                  <hr />
                  <div className="d-flex justify-content-between fw-bold">
                    <span>Total Amount</span>
                    <span>{formatCurrency(selectedBooking.pricing?.totalAmount || 0)}</span>
                  </div>
                </div>
              </div>

              {selectedBooking.specialRequests && (
                <div className="mb-4">
                  <h6 className="fw-bold text-muted">SPECIAL REQUESTS</h6>
                  <p className="text-justify">{selectedBooking.specialRequests}</p>
                </div>
              )}
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Status Update Modal */}
      <Modal show={showStatusModal} onHide={() => setShowStatusModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="fas fa-edit me-2"></i>
            Update Booking Status
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label className="fw-semibold">New Status</Form.Label>
            <Form.Select
              value={statusUpdate.status}
              onChange={(e) => setStatusUpdate(prev => ({ ...prev, status: e.target.value }))}
              required
            >
              <option value="">Select Status</option>
              <option value="confirmed">Confirmed</option>
              <option value="checked-in">Checked In</option>
              <option value="checked-out">Checked Out</option>
              <option value="cancelled">Cancelled</option>
              <option value="no-show">No Show</option>
            </Form.Select>
          </Form.Group>
          <Form.Group>
            <Form.Label className="fw-semibold">Notes (Optional)</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={statusUpdate.notes}
              onChange={(e) => setStatusUpdate(prev => ({ ...prev, notes: e.target.value }))}
              placeholder="Add any notes about this status change..."
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowStatusModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleStatusUpdate}>
            <i className="fas fa-save me-2"></i>
            Update Status
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default ManageBookings;