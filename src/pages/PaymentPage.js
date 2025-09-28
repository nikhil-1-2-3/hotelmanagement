import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Alert, Spinner, Badge, Modal } from 'react-bootstrap';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/api';

const PaymentPage = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const [paymentData, setPaymentData] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardHolderName: '',
    billingAddress: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: ''
    },
    paymentMethod: 'credit_card'
  });

  const [validationErrors, setValidationErrors] = useState({});

  useEffect(() => {
    if (bookingId) {
      fetchBookingDetails();
    } else {
      setError('Booking ID is required');
      setLoading(false);
    }
  }, [bookingId]);

  const fetchBookingDetails = async () => {
    try {
      const response = await api.get(`/bookings/${bookingId}`);
      setBooking(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching booking details:', error);
      setError('Failed to load booking details');
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name.startsWith('billing.')) {
      const field = name.split('.')[1];
      setPaymentData(prev => ({
        ...prev,
        billingAddress: {
          ...prev.billingAddress,
          [field]: value
        }
      }));
    } else {
      // Format card number with spaces
      if (name === 'cardNumber') {
        const formatted = value.replace(/\s/g, '').replace(/(\d{4})/g, '$1 ').trim();
        if (formatted.replace(/\s/g, '').length <= 16) {
          setPaymentData(prev => ({ ...prev, [name]: formatted }));
        }
      }
      // Format expiry date
      else if (name === 'expiryDate') {
        const formatted = value.replace(/\D/g, '').replace(/(\d{2})(\d)/, '$1/$2');
        if (formatted.length <= 5) {
          setPaymentData(prev => ({ ...prev, [name]: formatted }));
        }
      }
      // Limit CVV to 4 digits
      else if (name === 'cvv') {
        const formatted = value.replace(/\D/g, '').substring(0, 4);
        setPaymentData(prev => ({ ...prev, [name]: formatted }));
      }
      else {
        setPaymentData(prev => ({ ...prev, [name]: value }));
      }
    }
    
    // Clear validation error for this field
    if (validationErrors[name]) {
      setValidationErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const errors = {};
    
    // Card validation
    if (!paymentData.cardHolderName.trim()) {
      errors.cardHolderName = 'Cardholder name is required';
    }
    
    const cardNumber = paymentData.cardNumber.replace(/\s/g, '');
    if (!cardNumber) {
      errors.cardNumber = 'Card number is required';
    } else if (cardNumber.length !== 16) {
      errors.cardNumber = 'Card number must be 16 digits';
    } else if (!/^\d+$/.test(cardNumber)) {
      errors.cardNumber = 'Card number must contain only digits';
    }
    
    if (!paymentData.expiryDate) {
      errors.expiryDate = 'Expiry date is required';
    } else if (!/^\d{2}\/\d{2}$/.test(paymentData.expiryDate)) {
      errors.expiryDate = 'Expiry date must be in MM/YY format';
    } else {
      const [month, year] = paymentData.expiryDate.split('/');
      const currentYear = new Date().getFullYear() % 100;
      const currentMonth = new Date().getMonth() + 1;
      
      if (parseInt(month) < 1 || parseInt(month) > 12) {
        errors.expiryDate = 'Invalid month';
      } else if (parseInt(year) < currentYear || 
                (parseInt(year) === currentYear && parseInt(month) < currentMonth)) {
        errors.expiryDate = 'Card has expired';
      }
    }
    
    if (!paymentData.cvv) {
      errors.cvv = 'CVV is required';
    } else if (paymentData.cvv.length < 3 || paymentData.cvv.length > 4) {
      errors.cvv = 'CVV must be 3 or 4 digits';
    }
    
    // Billing address validation
    if (!paymentData.billingAddress.street.trim()) {
      errors['billing.street'] = 'Street address is required';
    }
    
    if (!paymentData.billingAddress.city.trim()) {
      errors['billing.city'] = 'City is required';
    }
    
    if (!paymentData.billingAddress.state.trim()) {
      errors['billing.state'] = 'State is required';
    }
    
    if (!paymentData.billingAddress.zipCode.trim()) {
      errors['billing.zipCode'] = 'ZIP code is required';
    }
    
    if (!paymentData.billingAddress.country.trim()) {
      errors['billing.country'] = 'Country is required';
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setShowConfirmModal(true);
  };

  const processPayment = async () => {
    setPaymentLoading(true);
    setError('');
    setSuccess('');
    setShowConfirmModal(false);
    
    try {
      // Create payment record
      const paymentPayload = {
        bookingId: parseInt(bookingId),
        amount: booking.totalAmount,
        paymentMethod: paymentData.paymentMethod,
        status: 'completed',
        transactionId: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        paymentDate: new Date().toISOString()
      };
      
      await api.post('/payments', paymentPayload);
      
      // Update booking status to confirmed
      await api.put(`/bookings/${bookingId}`, {
        status: 'confirmed'
      });
      
      setSuccess('Payment successful! Your booking has been confirmed.');
      
      // Redirect to booking confirmation or my bookings page
      setTimeout(() => {
        navigate('/my-bookings');
      }, 3000);
    } catch (error) {
      console.error('Error processing payment:', error);
      setError(
        error.response?.data?.message || 
        'Payment failed. Please try again or contact support.'
      );
    } finally {
      setPaymentLoading(false);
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

  const formatCardNumber = (cardNumber) => {
    return '**** **** **** ' + cardNumber.slice(-4);
  };

  const getCardType = (cardNumber) => {
    const number = cardNumber.replace(/\s/g, '');
    if (number.startsWith('4')) return 'Visa';
    if (number.startsWith('5') || number.startsWith('2')) return 'Mastercard';
    if (number.startsWith('3')) return 'American Express';
    return 'Credit Card';
  };

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" role="status" className="mb-3">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
        <p>Loading booking details...</p>
      </Container>
    );
  }

  if (error && !booking) {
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
    <>
      <Container className="py-5">
        <Row>
          <Col lg={8}>
            {/* Payment Form */}
            <Card className="border-0 shadow-sm">
              <Card.Header className="bg-success text-white">
                <h4 className="mb-0">
                  <i className="fas fa-credit-card me-2"></i>
                  Secure Payment
                </h4>
              </Card.Header>
              <Card.Body className="p-4">
                {error && <Alert variant="danger">{error}</Alert>}
                {success && <Alert variant="success">{success}</Alert>}
                
                <Form onSubmit={handleSubmit}>
                  {/* Payment Method */}
                  <div className="mb-4">
                    <h5 className="text-primary mb-3">
                      <i className="fas fa-credit-card me-2"></i>
                      Payment Method
                    </h5>
                    
                    <div className="border rounded p-3 mb-3">
                      <Form.Check
                        type="radio"
                        id="credit-card"
                        name="paymentMethod"
                        value="credit_card"
                        checked={paymentData.paymentMethod === 'credit_card'}
                        onChange={handleInputChange}
                        label={
                          <div className="d-flex align-items-center">
                            <i className="fab fa-cc-visa fa-2x text-primary me-3"></i>
                            <i className="fab fa-cc-mastercard fa-2x text-warning me-3"></i>
                            <span>Credit/Debit Card</span>
                          </div>
                        }
                      />
                    </div>
                  </div>
                  
                  {/* Card Details */}
                  <div className="mb-4">
                    <h5 className="text-primary mb-3">
                      <i className="fas fa-credit-card me-2"></i>
                      Card Details
                    </h5>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Cardholder Name *</Form.Label>
                      <Form.Control
                        type="text"
                        name="cardHolderName"
                        value={paymentData.cardHolderName}
                        onChange={handleInputChange}
                        isInvalid={!!validationErrors.cardHolderName}
                        placeholder="Name as it appears on card"
                      />
                      <Form.Control.Feedback type="invalid">
                        {validationErrors.cardHolderName}
                      </Form.Control.Feedback>
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Card Number *</Form.Label>
                      <Form.Control
                        type="text"
                        name="cardNumber"
                        value={paymentData.cardNumber}
                        onChange={handleInputChange}
                        isInvalid={!!validationErrors.cardNumber}
                        placeholder="1234 5678 9012 3456"
                        maxLength="19"
                      />
                      <Form.Control.Feedback type="invalid">
                        {validationErrors.cardNumber}
                      </Form.Control.Feedback>
                    </Form.Group>
                    
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Expiry Date *</Form.Label>
                          <Form.Control
                            type="text"
                            name="expiryDate"
                            value={paymentData.expiryDate}
                            onChange={handleInputChange}
                            isInvalid={!!validationErrors.expiryDate}
                            placeholder="MM/YY"
                            maxLength="5"
                          />
                          <Form.Control.Feedback type="invalid">
                            {validationErrors.expiryDate}
                          </Form.Control.Feedback>
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>CVV *</Form.Label>
                          <Form.Control
                            type="text"
                            name="cvv"
                            value={paymentData.cvv}
                            onChange={handleInputChange}
                            isInvalid={!!validationErrors.cvv}
                            placeholder="123"
                            maxLength="4"
                          />
                          <Form.Control.Feedback type="invalid">
                            {validationErrors.cvv}
                          </Form.Control.Feedback>
                        </Form.Group>
                      </Col>
                    </Row>
                  </div>
                  
                  {/* Billing Address */}
                  <div className="mb-4">
                    <h5 className="text-primary mb-3">
                      <i className="fas fa-map-marker-alt me-2"></i>
                      Billing Address
                    </h5>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Street Address *</Form.Label>
                      <Form.Control
                        type="text"
                        name="billing.street"
                        value={paymentData.billingAddress.street}
                        onChange={handleInputChange}
                        isInvalid={!!validationErrors['billing.street']}
                        placeholder="123 Main Street"
                      />
                      <Form.Control.Feedback type="invalid">
                        {validationErrors['billing.street']}
                      </Form.Control.Feedback>
                    </Form.Group>
                    
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>City *</Form.Label>
                          <Form.Control
                            type="text"
                            name="billing.city"
                            value={paymentData.billingAddress.city}
                            onChange={handleInputChange}
                            isInvalid={!!validationErrors['billing.city']}
                            placeholder="New York"
                          />
                          <Form.Control.Feedback type="invalid">
                            {validationErrors['billing.city']}
                          </Form.Control.Feedback>
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>State *</Form.Label>
                          <Form.Control
                            type="text"
                            name="billing.state"
                            value={paymentData.billingAddress.state}
                            onChange={handleInputChange}
                            isInvalid={!!validationErrors['billing.state']}
                            placeholder="NY"
                          />
                          <Form.Control.Feedback type="invalid">
                            {validationErrors['billing.state']}
                          </Form.Control.Feedback>
                        </Form.Group>
                      </Col>
                    </Row>
                    
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>ZIP Code *</Form.Label>
                          <Form.Control
                            type="text"
                            name="billing.zipCode"
                            value={paymentData.billingAddress.zipCode}
                            onChange={handleInputChange}
                            isInvalid={!!validationErrors['billing.zipCode']}
                            placeholder="10001"
                          />
                          <Form.Control.Feedback type="invalid">
                            {validationErrors['billing.zipCode']}
                          </Form.Control.Feedback>
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Country *</Form.Label>
                          <Form.Select
                            name="billing.country"
                            value={paymentData.billingAddress.country}
                            onChange={handleInputChange}
                            isInvalid={!!validationErrors['billing.country']}
                          >
                            <option value="">Select Country</option>
                            <option value="US">United States</option>
                            <option value="CA">Canada</option>
                            <option value="GB">United Kingdom</option>
                            <option value="AU">Australia</option>
                            <option value="DE">Germany</option>
                            <option value="FR">France</option>
                            <option value="IT">Italy</option>
                            <option value="ES">Spain</option>
                            <option value="JP">Japan</option>
                          </Form.Select>
                          <Form.Control.Feedback type="invalid">
                            {validationErrors['billing.country']}
                          </Form.Control.Feedback>
                        </Form.Group>
                      </Col>
                    </Row>
                  </div>
                  
                  {/* Security Notice */}
                  <Alert variant="info" className="mb-4">
                    <div className="d-flex align-items-center">
                      <i className="fas fa-shield-alt fa-2x text-info me-3"></i>
                      <div>
                        <h6 className="mb-1">Secure Payment</h6>
                        <small>Your payment information is encrypted and secure. We never store your card details.</small>
                      </div>
                    </div>
                  </Alert>
                  
                  <div className="d-flex gap-3">
                    <Button
                      type="submit"
                      variant="success"
                      size="lg"
                      disabled={paymentLoading || !booking}
                      className="flex-grow-1"
                    >
                      <i className="fas fa-lock me-2"></i>
                      Pay ${booking?.totalAmount?.toLocaleString() || '0'}
                    </Button>
                    <Button
                      as={Link}
                      to={`/booking/${booking?.roomId || ''}`}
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
            {/* Booking Summary */}
            {booking && (
              <Card className="border-0 shadow-sm">
                <Card.Header className="bg-light">
                  <h6 className="mb-0">
                    <i className="fas fa-receipt me-2"></i>
                    Order Summary
                  </h6>
                </Card.Header>
                <Card.Body>
                  <div className="text-center mb-4">
                    <div
                      className="rounded mb-3"
                      style={{
                        height: '150px',
                        background: `url("/api/placeholder/300/150")`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center'
                      }}
                    ></div>
                    <h6 className="fw-bold">{booking.Room?.name || 'Hotel Room'}</h6>
                    <Badge bg="success" className="mb-2">Confirmed Booking</Badge>
                  </div>
                  
                  <div className="mb-3">
                    <div className="d-flex justify-content-between mb-2">
                      <span>Guest Name:</span>
                      <span className="fw-bold">{booking.customerName}</span>
                    </div>
                    <div className="d-flex justify-content-between mb-2">
                      <span>Check-in:</span>
                      <span>{formatDate(booking.checkInDate)}</span>
                    </div>
                    <div className="d-flex justify-content-between mb-2">
                      <span>Check-out:</span>
                      <span>{formatDate(booking.checkOutDate)}</span>
                    </div>
                    <div className="d-flex justify-content-between mb-2">
                      <span>Guests:</span>
                      <span>{booking.guests} Guest{booking.guests > 1 ? 's' : ''}</span>
                    </div>
                    <div className="d-flex justify-content-between mb-2">
                      <span>Room Rate:</span>
                      <span>${booking.Room?.price || 0} / night</span>
                    </div>
                  </div>
                  
                  <hr />
                  
                  <div className="d-flex justify-content-between mb-2">
                    <span className="fw-bold">Total Amount:</span>
                    <span className="fw-bold text-success fs-5">
                      ${booking.totalAmount?.toLocaleString() || '0'}
                    </span>
                  </div>
                  
                  <div className="mt-3 p-3 bg-light rounded">
                    <h6 className="mb-2">
                      <i className="fas fa-tags text-success me-2"></i>
                      Included Benefits
                    </h6>
                    <ul className="list-unstyled mb-0 small">
                      <li><i className="fas fa-check text-success me-2"></i>Free Wi-Fi</li>
                      <li><i className="fas fa-check text-success me-2"></i>24/7 Room Service</li>
                      <li><i className="fas fa-check text-success me-2"></i>Complimentary Breakfast</li>
                      <li><i className="fas fa-check text-success me-2"></i>Free Cancellation (24hrs)</li>
                    </ul>
                  </div>
                </Card.Body>
              </Card>
            )}
          </Col>
        </Row>
      </Container>
      
      {/* Payment Confirmation Modal */}
      <Modal show={showConfirmModal} onHide={() => setShowConfirmModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Payment</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="text-center mb-4">
            <i className="fas fa-credit-card fa-3x text-success mb-3"></i>
            <h5>Payment Confirmation</h5>
            <p className="text-muted">
              You are about to pay <strong>${booking?.totalAmount?.toLocaleString()}</strong> for your booking.
            </p>
          </div>
          
          <div className="bg-light p-3 rounded mb-3">
            <h6>Payment Details</h6>
            <div className="d-flex justify-content-between">
              <span>Card:</span>
              <span>{getCardType(paymentData.cardNumber)} ending in {paymentData.cardNumber.slice(-4)}</span>
            </div>
            <div className="d-flex justify-content-between">
              <span>Amount:</span>
              <span className="fw-bold">${booking?.totalAmount?.toLocaleString()}</span>
            </div>
          </div>
          
          <p className="small text-muted">
            By confirming this payment, you agree to our terms and conditions.
          </p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={() => setShowConfirmModal(false)}>
            Cancel
          </Button>
          <Button variant="success" onClick={processPayment} disabled={paymentLoading}>
            {paymentLoading ? (
              <>
                <Spinner as="span" animation="border" size="sm" className="me-2" />
                Processing...
              </>
            ) : (
              <>
                <i className="fas fa-check me-2"></i>
                Confirm Payment
              </>
            )}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default PaymentPage;