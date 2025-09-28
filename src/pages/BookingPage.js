import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Alert, Spinner, Badge } from 'react-bootstrap';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/api';

const BookingPage = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [bookingData, setBookingData] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    checkInDate: '',
    checkOutDate: '',
    guests: 1,
    specialRequests: ''
  });

  const [validationErrors, setValidationErrors] = useState({});
  const [totalPrice, setTotalPrice] = useState(0);
  const [totalNights, setTotalNights] = useState(0);

  useEffect(() => {
    if (roomId) {
      fetchRoomDetails();
    } else {
      setError('Room ID is required');
      setLoading(false);
    }
  }, [roomId]);

  useEffect(() => {
    calculatePrice();
  }, [bookingData.checkInDate, bookingData.checkOutDate, room]);

  const fetchRoomDetails = async () => {
    try {
      const response = await api.get(`/rooms/${roomId}`);
      setRoom(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching room details:', error);
      setError('Failed to load room details');
      setLoading(false);
    }
  };

  const calculatePrice = () => {
    if (bookingData.checkInDate && bookingData.checkOutDate && room) {
      const checkIn = new Date(bookingData.checkInDate);
      const checkOut = new Date(bookingData.checkOutDate);
      const diffTime = Math.abs(checkOut - checkIn);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays > 0) {
        setTotalNights(diffDays);
        setTotalPrice(diffDays * room.price);
      } else {
        setTotalNights(0);
        setTotalPrice(0);
      }
    } else {
      setTotalNights(0);
      setTotalPrice(0);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setBookingData(prev => ({ ...prev, [name]: value }));
    
    // Clear validation error for this field
    if (validationErrors[name]) {
      setValidationErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const errors = {};
    
    // Required field validation
    if (!bookingData.customerName.trim()) {
      errors.customerName = 'Customer name is required';
    }
    
    if (!bookingData.customerEmail.trim()) {
      errors.customerEmail = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(bookingData.customerEmail)) {
      errors.customerEmail = 'Please enter a valid email address';
    }
    
    if (!bookingData.customerPhone.trim()) {
      errors.customerPhone = 'Phone number is required';
    }
    
    if (!bookingData.checkInDate) {
      errors.checkInDate = 'Check-in date is required';
    } else {
      const checkInDate = new Date(bookingData.checkInDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (checkInDate < today) {
        errors.checkInDate = 'Check-in date cannot be in the past';
      }
    }
    
    if (!bookingData.checkOutDate) {
      errors.checkOutDate = 'Check-out date is required';
    } else if (bookingData.checkInDate && bookingData.checkOutDate) {
      const checkIn = new Date(bookingData.checkInDate);
      const checkOut = new Date(bookingData.checkOutDate);
      
      if (checkOut <= checkIn) {
        errors.checkOutDate = 'Check-out date must be after check-in date';
      }
    }
    
    if (!bookingData.guests || bookingData.guests < 1) {
      errors.guests = 'Number of guests must be at least 1';
    } else if (room && bookingData.guests > room.capacity) {
      errors.guests = `Maximum ${room.capacity} guests allowed for this room`;
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setBookingLoading(true);
    setError('');
    setSuccess('');
    
    try {
      const bookingPayload = {
        ...bookingData,
        roomId: parseInt(roomId),
        totalAmount: totalPrice,
        status: 'pending'
      };
      
      const response = await api.post('/bookings', bookingPayload);
      setSuccess('Booking created successfully! You will receive a confirmation email shortly.');
      
      // Redirect to payment or booking confirmation page
      setTimeout(() => {
        navigate(`/payment/${response.data.id}`);
      }, 2000);
    } catch (error) {
      console.error('Error creating booking:', error);
      setError(
        error.response?.data?.message || 
        'Failed to create booking. Please try again.'
      );
    } finally {
      setBookingLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getMinDate = () => {
    return new Date().toISOString().split('T')[0];
  };

  const getMinCheckOutDate = () => {
    if (bookingData.checkInDate) {
      const checkIn = new Date(bookingData.checkInDate);
      checkIn.setDate(checkIn.getDate() + 1);
      return checkIn.toISOString().split('T')[0];
    }
    return getMinDate();
  };

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" role="status" className="mb-3">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
        <p>Loading room details...</p>
      </Container>
    );
  }

  if (error && !room) {
    return (
      <Container className="py-5">
        <Alert variant="danger">
          <Alert.Heading>Error</Alert.Heading>
          <p>{error}</p>
          <Button as={Link} to="/rooms" variant="primary">
            Back to Rooms
          </Button>
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="py-5">
      <Row>
        <Col lg={8}>
          {/* Booking Form */}
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-primary text-white">
              <h4 className="mb-0">
                <i className="fas fa-calendar-check me-2"></i>
                Book Your Stay
              </h4>
            </Card.Header>
            <Card.Body className="p-4">
              {error && <Alert variant="danger">{error}</Alert>}
              {success && <Alert variant="success">{success}</Alert>}
              
              <Form onSubmit={handleSubmit}>
                {/* Personal Information */}
                <div className="mb-4">
                  <h5 className="text-primary mb-3">
                    <i className="fas fa-user me-2"></i>
                    Personal Information
                  </h5>
                  
                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Full Name *</Form.Label>
                        <Form.Control
                          type="text"
                          name="customerName"
                          value={bookingData.customerName}
                          onChange={handleInputChange}
                          isInvalid={!!validationErrors.customerName}
                          placeholder="Enter your full name"
                        />
                        <Form.Control.Feedback type="invalid">
                          {validationErrors.customerName}
                        </Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Email Address *</Form.Label>
                        <Form.Control
                          type="email"
                          name="customerEmail"
                          value={bookingData.customerEmail}
                          onChange={handleInputChange}
                          isInvalid={!!validationErrors.customerEmail}
                          placeholder="Enter your email"
                        />
                        <Form.Control.Feedback type="invalid">
                          {validationErrors.customerEmail}
                        </Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                  </Row>
                  
                  <Form.Group className="mb-3">
                    <Form.Label>Phone Number *</Form.Label>
                    <Form.Control
                      type="tel"
                      name="customerPhone"
                      value={bookingData.customerPhone}
                      onChange={handleInputChange}
                      isInvalid={!!validationErrors.customerPhone}
                      placeholder="Enter your phone number"
                    />
                    <Form.Control.Feedback type="invalid">
                      {validationErrors.customerPhone}
                    </Form.Control.Feedback>
                  </Form.Group>
                </div>
                
                {/* Booking Details */}
                <div className="mb-4">
                  <h5 className="text-primary mb-3">
                    <i className="fas fa-calendar me-2"></i>
                    Booking Details
                  </h5>
                  
                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Check-in Date *</Form.Label>
                        <Form.Control
                          type="date"
                          name="checkInDate"
                          value={bookingData.checkInDate}
                          onChange={handleInputChange}
                          min={getMinDate()}
                          isInvalid={!!validationErrors.checkInDate}
                        />
                        <Form.Control.Feedback type="invalid">
                          {validationErrors.checkInDate}
                        </Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Check-out Date *</Form.Label>
                        <Form.Control
                          type="date"
                          name="checkOutDate"
                          value={bookingData.checkOutDate}
                          onChange={handleInputChange}
                          min={getMinCheckOutDate()}
                          isInvalid={!!validationErrors.checkOutDate}
                        />
                        <Form.Control.Feedback type="invalid">
                          {validationErrors.checkOutDate}
                        </Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                  </Row>
                  
                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Number of Guests *</Form.Label>
                        <Form.Select
                          name="guests"
                          value={bookingData.guests}
                          onChange={handleInputChange}
                          isInvalid={!!validationErrors.guests}
                        >
                          {room && Array.from({ length: room.capacity }, (_, i) => (
                            <option key={i + 1} value={i + 1}>
                              {i + 1} Guest{i + 1 > 1 ? 's' : ''}
                            </option>
                          ))}
                        </Form.Select>
                        <Form.Control.Feedback type="invalid">
                          {validationErrors.guests}
                        </Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                  </Row>
                  
                  <Form.Group className="mb-3">
                    <Form.Label>Special Requests</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      name="specialRequests"
                      value={bookingData.specialRequests}
                      onChange={handleInputChange}
                      placeholder="Any special requests or requirements?"
                    />
                  </Form.Group>
                </div>
                
                <div className="d-flex gap-3">
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    disabled={bookingLoading || totalPrice === 0}
                    className="flex-grow-1"
                  >
                    {bookingLoading ? (
                      <>
                        <Spinner
                          as="span"
                          animation="border"
                          size="sm"
                          role="status"
                          className="me-2"
                        />
                        Processing...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-credit-card me-2"></i>
                        Continue to Payment
                      </>
                    )}
                  </Button>
                  <Button
                    as={Link}
                    to="/rooms"
                    variant="outline-secondary"
                    size="lg"
                  >
                    <i className="fas fa-arrow-left me-2"></i>
                    Back
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>
        
        <Col lg={4}>
          {/* Room Details & Booking Summary */}
          {room && (
            <>
              <Card className="border-0 shadow-sm mb-4">
                <div 
                  className="card-img-top position-relative"
                  style={{
                    height: '200px',
                    background: `url("/api/placeholder/400/200")`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center'
                  }}
                >
                  <div className="position-absolute top-0 end-0 m-3">
                    <Badge bg="success" className="fs-6">
                      {room.availability ? 'Available' : 'Not Available'}
                    </Badge>
                  </div>
                </div>
                <Card.Body>
                  <h5 className="fw-bold mb-2">{room.name}</h5>
                  <p className="text-muted mb-3">{room.description}</p>
                  
                  <div className="d-flex align-items-center mb-3">
                    <div className="me-4">
                      <i className="fas fa-users text-primary me-1"></i>
                      <small>{room.capacity} Guests</small>
                    </div>
                    <div>
                      <i className="fas fa-bed text-primary me-1"></i>
                      <small>{room.type}</small>
                    </div>
                  </div>
                  
                  <div className="text-center">
                    <span className="h4 text-primary fw-bold">
                      ${room.price}
                    </span>
                    <small className="text-muted"> / night</small>
                  </div>
                </Card.Body>
              </Card>
              
              {/* Booking Summary */}
              <Card className="border-0 shadow-sm">
                <Card.Header className="bg-light">
                  <h6 className="mb-0">
                    <i className="fas fa-receipt me-2"></i>
                    Booking Summary
                  </h6>
                </Card.Header>
                <Card.Body>
                  {bookingData.checkInDate && bookingData.checkOutDate ? (
                    <>
                      <div className="d-flex justify-content-between mb-2">
                        <span>Check-in:</span>
                        <span>{formatDate(bookingData.checkInDate)}</span>
                      </div>
                      <div className="d-flex justify-content-between mb-2">
                        <span>Check-out:</span>
                        <span>{formatDate(bookingData.checkOutDate)}</span>
                      </div>
                      <div className="d-flex justify-content-between mb-2">
                        <span>Guests:</span>
                        <span>{bookingData.guests} Guest{bookingData.guests > 1 ? 's' : ''}</span>
                      </div>
                      <div className="d-flex justify-content-between mb-3">
                        <span>Nights:</span>
                        <span>{totalNights} Night{totalNights > 1 ? 's' : ''}</span>
                      </div>
                      <hr />
                      <div className="d-flex justify-content-between">
                        <span className="fw-bold">Total Amount:</span>
                        <span className="fw-bold text-primary">
                          ${totalPrice.toLocaleString()}
                        </span>
                      </div>
                      <small className="text-muted d-block mt-2">
                        ${room.price} × {totalNights} nights
                      </small>
                    </>
                  ) : (
                    <p className="text-muted mb-0 text-center">
                      Please select dates to see pricing
                    </p>
                  )}
                </Card.Body>
              </Card>
            </>
          )}
        </Col>
      </Row>
    </Container>
  );
};

export default BookingPage;