import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Alert, Spinner, Badge, Modal, Form } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import api from '../api/api';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchEmail, setSearchEmail] = useState('');

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const response = await api.get('/bookings');
      setBookings(response.data || []);
      setError('');
    } catch (error) {
      console.error('Error fetching bookings:', error);
      setError('Failed to load bookings. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async () => {
    if (!selectedBooking) return;
    
    setCancelLoading(true);
    try {
      await api.put(`/bookings/${selectedBooking.id}`, {
        status: 'cancelled'
      });
      
      // Update local state
      setBookings(prevBookings => 
        prevBookings.map(booking => 
          booking.id === selectedBooking.id 
            ? { ...booking, status: 'cancelled' }
            : booking
        )
      );
      
      setShowCancelModal(false);
      setSelectedBooking(null);
    } catch (error) {
      console.error('Error cancelling booking:', error);
      setError('Failed to cancel booking. Please contact customer support.');
    } finally {
      setCancelLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      'pending': 'warning',
      'confirmed': 'success',
      'cancelled': 'danger',
      'completed': 'info'
    };
    return colors[status] || 'secondary';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const canCancelBooking = (booking) => {
    if (booking.status === 'cancelled' || booking.status === 'completed') {
      return false;
    }
    
    // Allow cancellation up to 24 hours before check-in
    const checkInDate = new Date(booking.checkInDate);
    const now = new Date();
    const hoursUntilCheckIn = (checkInDate - now) / (1000 * 60 * 60);
    
    return hoursUntilCheckIn > 24;
  };

  const filteredBookings = bookings.filter(booking => {
    const matchesStatus = filterStatus === 'all' || booking.status === filterStatus;
    const matchesEmail = !searchEmail || booking.customerEmail.toLowerCase().includes(searchEmail.toLowerCase());
    return matchesStatus && matchesEmail;
  });

  const BookingCard = ({ booking }) => (
    <Card className="border-0 shadow-sm mb-4">
      <Card.Body className="p-4">
        <Row className="align-items-center">
          <Col lg={2} className="text-center mb-3 mb-lg-0">
            <div 
              className="rounded mb-2"
              style={{
                height: '80px',
                width: '80px',
                background: `url("/api/placeholder/80/80")`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                margin: '0 auto'
              }}
            ></div>
            <Badge bg={getStatusColor(booking.status)} className="text-uppercase">
              {booking.status}
            </Badge>
          </Col>
          
          <Col lg={5}>
            <h6 className="fw-bold mb-2">{booking.Room?.name || 'Hotel Room'}</h6>
            <p className="text-muted mb-1">
              <i className="fas fa-user me-2"></i>
              {booking.customerName}
            </p>
            <p className="text-muted mb-1">
              <i className="fas fa-envelope me-2"></i>
              {booking.customerEmail}
            </p>
            <p className="text-muted mb-0">
              <i className="fas fa-users me-2"></i>
              {booking.guests} Guest{booking.guests > 1 ? 's' : ''}
            </p>
          </Col>
          
          <Col lg={3}>
            <div className="text-center">
              <p className="mb-1">
                <strong>Check-in:</strong><br />
                <span className="text-muted">{formatDate(booking.checkInDate)}</span>
              </p>
              <p className="mb-1">
                <strong>Check-out:</strong><br />
                <span className="text-muted">{formatDate(booking.checkOutDate)}</span>
              </p>
              <p className="mb-0">
                <strong className="text-success">
                  ${booking.totalAmount?.toLocaleString() || '0'}
                </strong>
              </p>
            </div>
          </Col>
          
          <Col lg={2} className="text-end">
            <div className="d-flex flex-column gap-2">
              <Button 
                size="sm" 
                variant="outline-primary"
                onClick={() => {
                  setSelectedBooking(booking);
                  setShowDetailsModal(true);
                }}
              >
                <i className="fas fa-eye me-1"></i>
                Details
              </Button>
              
              {canCancelBooking(booking) && (
                <Button 
                  size="sm" 
                  variant="outline-danger"
                  onClick={() => {
                    setSelectedBooking(booking);
                    setShowCancelModal(true);
                  }}
                >
                  <i className="fas fa-times me-1"></i>
                  Cancel
                </Button>
              )}
              
              {booking.status === 'confirmed' && (
                <Button 
                  size="sm" 
                  variant="outline-success"
                  onClick={() => window.print()}
                >
                  <i className="fas fa-print me-1"></i>
                  Print
                </Button>
              )}
            </div>
          </Col>
        </Row>
      </Card.Body>
    </Card>
  );

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" role="status" className="mb-3">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
        <p>Loading your bookings...</p>
      </Container>
    );
  }

  return (
    <>
      <Container className="py-5">
        {/* Header */}
        <Row className="mb-4">
          <Col lg={8}>
            <h2 className="fw-bold mb-0">
              <i className="fas fa-calendar-alt me-3"></i>
              My Bookings
            </h2>
            <p className="text-muted mb-0">Manage and view your hotel reservations</p>
          </Col>
          <Col lg={4} className="text-lg-end">
            <Button as={Link} to="/rooms" variant="primary">
              <i className="fas fa-plus me-2"></i>
              New Booking
            </Button>
          </Col>
        </Row>

        {error && <Alert variant="danger">{error}</Alert>}

        {/* Filters */}
        <Card className="border-0 shadow-sm mb-4">
          <Card.Body className="p-3">
            <Row className="align-items-center">
              <Col lg={4}>
                <Form.Group>
                  <Form.Label className="small text-muted mb-1">Filter by Status</Form.Label>
                  <Form.Select
                    size="sm"
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                  >
                    <option value="all">All Bookings</option>
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="completed">Completed</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col lg={4}>
                <Form.Group>
                  <Form.Label className="small text-muted mb-1">Search by Email</Form.Label>
                  <Form.Control
                    size="sm"
                    type="email"
                    placeholder="Enter email address"
                    value={searchEmail}
                    onChange={(e) => setSearchEmail(e.target.value)}
                  />
                </Form.Group>
              </Col>
              <Col lg={4} className="text-lg-end">
                <div className="mt-lg-4">
                  <small className="text-muted">
                    Showing {filteredBookings.length} of {bookings.length} bookings
                  </small>
                </div>
              </Col>
            </Row>
          </Card.Body>
        </Card>

        {/* Bookings List */}
        {filteredBookings.length === 0 ? (
          <Card className="border-0 shadow-sm">
            <Card.Body className="p-5 text-center">
              <i className="fas fa-calendar-times fa-4x text-muted mb-4"></i>
              <h5 className="text-muted mb-3">No Bookings Found</h5>
              <p className="text-muted mb-4">
                {bookings.length === 0 
                  ? "You haven't made any bookings yet."
                  : "No bookings match your current filters."
                }
              </p>
              <Button as={Link} to="/rooms" variant="primary">
                <i className="fas fa-bed me-2"></i>
                Book a Room
              </Button>
            </Card.Body>
          </Card>
        ) : (
          <div>
            {filteredBookings.map(booking => (
              <BookingCard key={booking.id} booking={booking} />
            ))}
          </div>
        )}
      </Container>

      {/* Booking Details Modal */}
      <Modal show={showDetailsModal} onHide={() => setShowDetailsModal(false)} size="lg" centered>
        <Modal.Header closeButton>
          <Modal.Title>Booking Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedBooking && (
            <Row>
              <Col lg={6}>
                <h6 className="text-primary mb-3">Guest Information</h6>
                <div className="mb-3">
                  <strong>Name:</strong> {selectedBooking.customerName}<br />
                  <strong>Email:</strong> {selectedBooking.customerEmail}<br />
                  <strong>Phone:</strong> {selectedBooking.customerPhone}<br />
                  <strong>Guests:</strong> {selectedBooking.guests}
                </div>
                
                <h6 className="text-primary mb-3">Booking Information</h6>
                <div className="mb-3">
                  <strong>Booking ID:</strong> #{selectedBooking.id}<br />
                  <strong>Status:</strong> 
                  <Badge bg={getStatusColor(selectedBooking.status)} className="ms-2 text-uppercase">
                    {selectedBooking.status}
                  </Badge><br />
                  <strong>Booking Date:</strong> {formatDateTime(selectedBooking.createdAt)}<br />
                  <strong>Total Amount:</strong> 
                  <span className="text-success fw-bold">
                    ${selectedBooking.totalAmount?.toLocaleString()}
                  </span>
                </div>
              </Col>
              
              <Col lg={6}>
                <h6 className="text-primary mb-3">Room & Stay Details</h6>
                <div className="mb-3">
                  <strong>Room:</strong> {selectedBooking.Room?.name || 'Hotel Room'}<br />
                  <strong>Room Type:</strong> {selectedBooking.Room?.type}<br />
                  <strong>Check-in:</strong> {formatDate(selectedBooking.checkInDate)}<br />
                  <strong>Check-out:</strong> {formatDate(selectedBooking.checkOutDate)}<br />
                  <strong>Nights:</strong> 
                  {Math.ceil((new Date(selectedBooking.checkOutDate) - new Date(selectedBooking.checkInDate)) / (1000 * 60 * 60 * 24))}
                </div>
                
                {selectedBooking.specialRequests && (
                  <div className="mb-3">
                    <h6 className="text-primary mb-2">Special Requests</h6>
                    <p className="text-muted">{selectedBooking.specialRequests}</p>
                  </div>
                )}
              </Col>
            </Row>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={() => setShowDetailsModal(false)}>
            Close
          </Button>
          {selectedBooking?.status === 'confirmed' && (
            <Button variant="primary" onClick={() => window.print()}>
              <i className="fas fa-print me-2"></i>
              Print Confirmation
            </Button>
          )}
        </Modal.Footer>
      </Modal>

      {/* Cancel Booking Modal */}
      <Modal show={showCancelModal} onHide={() => setShowCancelModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Cancel Booking</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedBooking && (
            <div className="text-center">
              <i className="fas fa-exclamation-triangle fa-3x text-warning mb-3"></i>
              <h5>Cancel Booking #{selectedBooking.id}?</h5>
              <p className="text-muted mb-4">
                Are you sure you want to cancel your booking for <strong>{selectedBooking.Room?.name}</strong>?
                This action cannot be undone.
              </p>
              
              <Alert variant="info" className="text-start">
                <h6>Cancellation Policy</h6>
                <ul className="mb-0">
                  <li>Free cancellation up to 24 hours before check-in</li>
                  <li>Refund will be processed within 3-5 business days</li>
                  <li>Cancellation fees may apply for late cancellations</li>
                </ul>
              </Alert>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={() => setShowCancelModal(false)}>
            Keep Booking
          </Button>
          <Button 
            variant="danger" 
            onClick={handleCancelBooking}
            disabled={cancelLoading}
          >
            {cancelLoading ? (
              <>
                <Spinner as="span" animation="border" size="sm" className="me-2" />
                Cancelling...
              </>
            ) : (
              <>
                <i className="fas fa-times me-2"></i>
                Cancel Booking
              </>
            )}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default MyBookings;