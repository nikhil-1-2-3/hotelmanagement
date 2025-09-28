import React, { useState } from 'react';
import { Container, Row, Col, Card, Button, Form, Alert, Spinner, Modal } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import api from '../api/api';

const Feedback = () => {
  const [feedbackData, setFeedbackData] = useState({
    customerName: '',
    customerEmail: '',
    subject: '',
    message: '',
    rating: 5,
    category: 'general'
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const categories = [
    { value: 'general', label: 'General Feedback', icon: 'fa-comment' },
    { value: 'service', label: 'Service Quality', icon: 'fa-concierge-bell' },
    { value: 'room', label: 'Room & Facilities', icon: 'fa-bed' },
    { value: 'dining', label: 'Dining Experience', icon: 'fa-utensils' },
    { value: 'booking', label: 'Booking Process', icon: 'fa-calendar-check' },
    { value: 'complaint', label: 'Complaint', icon: 'fa-exclamation-triangle' }
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFeedbackData(prev => ({ ...prev, [name]: value }));
    
    // Clear validation error for this field
    if (validationErrors[name]) {
      setValidationErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const errors = {};
    
    if (!feedbackData.customerName.trim()) {
      errors.customerName = 'Your name is required';
    }
    
    if (!feedbackData.customerEmail.trim()) {
      errors.customerEmail = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(feedbackData.customerEmail)) {
      errors.customerEmail = 'Please enter a valid email address';
    }
    
    if (!feedbackData.subject.trim()) {
      errors.subject = 'Subject is required';
    }
    
    if (!feedbackData.message.trim()) {
      errors.message = 'Message is required';
    } else if (feedbackData.message.trim().length < 10) {
      errors.message = 'Message must be at least 10 characters long';
    }
    
    if (!feedbackData.rating || feedbackData.rating < 1 || feedbackData.rating > 5) {
      errors.rating = 'Please provide a valid rating (1-5)';
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      await api.post('/feedback', {
        ...feedbackData,
        status: 'pending',
        dateSubmitted: new Date().toISOString()
      });
      
      setSuccess('Thank you for your feedback! We appreciate your input and will review it shortly.');
      setShowSuccessModal(true);
      
      // Reset form
      setFeedbackData({
        customerName: '',
        customerEmail: '',
        subject: '',
        message: '',
        rating: 5,
        category: 'general'
      });
    } catch (error) {
      console.error('Error submitting feedback:', error);
      setError(
        error.response?.data?.message || 
        'Failed to submit feedback. Please try again later.'
      );
    } finally {
      setLoading(false);
    }
  };

  const StarRating = ({ rating, onRatingChange }) => {
    const stars = [1, 2, 3, 4, 5];
    
    return (
      <div className="d-flex align-items-center gap-2">
        <div className="d-flex">
          {stars.map((star) => (
            <i
              key={star}
              className={`fas fa-star fa-lg me-1 ${
                star <= rating ? 'text-warning' : 'text-muted'
              }`}
              style={{ cursor: 'pointer' }}
              onClick={() => onRatingChange(star)}
            ></i>
          ))}
        </div>
        <span className="text-muted">({rating} star{rating !== 1 ? 's' : ''})</span>
      </div>
    );
  };

  const CategoryCard = ({ category }) => {
    const isSelected = feedbackData.category === category.value;
    
    return (
      <Col lg={4} md={6} className="mb-3">
        <Card 
          className={`border-2 cursor-pointer h-100 ${
            isSelected ? 'border-primary bg-primary bg-opacity-10' : 'border-light'
          }`}
          onClick={() => setFeedbackData(prev => ({ ...prev, category: category.value }))}
          style={{ cursor: 'pointer' }}
        >
          <Card.Body className="text-center p-3">
            <i className={`fas ${category.icon} fa-2x mb-2 ${
              isSelected ? 'text-primary' : 'text-muted'
            }`}></i>
            <h6 className={`mb-0 ${
              isSelected ? 'text-primary fw-bold' : 'text-muted'
            }`}>
              {category.label}
            </h6>
          </Card.Body>
        </Card>
      </Col>
    );
  };

  return (
    <>
      <Container className="py-5">
        {/* Header */}
        <Row className="mb-5">
          <Col lg={8} className="mx-auto text-center">
            <h1 className="display-5 fw-bold mb-4">
              <i className="fas fa-comments text-primary me-3"></i>
              Share Your Feedback
            </h1>
            <p className="lead text-muted">
              We value your opinion! Help us improve our services by sharing your 
              experience. Your feedback is important to us.
            </p>
          </Col>
        </Row>

        <Row>
          <Col lg={8} className="mx-auto">
            {/* Feedback Form */}
            <Card className="border-0 shadow-lg">
              <Card.Header className="bg-primary text-white py-4">
                <h4 className="mb-0 text-center">
                  <i className="fas fa-star me-2"></i>
                  Tell Us About Your Experience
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
                      Your Information
                    </h5>
                    
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Full Name *</Form.Label>
                          <Form.Control
                            type="text"
                            name="customerName"
                            value={feedbackData.customerName}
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
                            value={feedbackData.customerEmail}
                            onChange={handleInputChange}
                            isInvalid={!!validationErrors.customerEmail}
                            placeholder="Enter your email address"
                          />
                          <Form.Control.Feedback type="invalid">
                            {validationErrors.customerEmail}
                          </Form.Control.Feedback>
                        </Form.Group>
                      </Col>
                    </Row>
                  </div>
                  
                  {/* Rating */}
                  <div className="mb-4">
                    <h5 className="text-primary mb-3">
                      <i className="fas fa-star me-2"></i>
                      Overall Rating
                    </h5>
                    
                    <Card className="border-light">
                      <Card.Body className="p-3">
                        <div className="text-center">
                          <p className="mb-3 text-muted">How would you rate your overall experience?</p>
                          <StarRating 
                            rating={feedbackData.rating} 
                            onRatingChange={(rating) => 
                              setFeedbackData(prev => ({ ...prev, rating }))
                            } 
                          />
                          {validationErrors.rating && (
                            <div className="text-danger mt-2 small">
                              {validationErrors.rating}
                            </div>
                          )}
                        </div>
                      </Card.Body>
                    </Card>
                  </div>
                  
                  {/* Category Selection */}
                  <div className="mb-4">
                    <h5 className="text-primary mb-3">
                      <i className="fas fa-tags me-2"></i>
                      Feedback Category
                    </h5>
                    
                    <Row>
                      {categories.map(category => (
                        <CategoryCard key={category.value} category={category} />
                      ))}
                    </Row>
                  </div>
                  
                  {/* Feedback Details */}
                  <div className="mb-4">
                    <h5 className="text-primary mb-3">
                      <i className="fas fa-comment-dots me-2"></i>
                      Feedback Details
                    </h5>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Subject *</Form.Label>
                      <Form.Control
                        type="text"
                        name="subject"
                        value={feedbackData.subject}
                        onChange={handleInputChange}
                        isInvalid={!!validationErrors.subject}
                        placeholder="Brief summary of your feedback"
                      />
                      <Form.Control.Feedback type="invalid">
                        {validationErrors.subject}
                      </Form.Control.Feedback>
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                      <Form.Label>Message *</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={6}
                        name="message"
                        value={feedbackData.message}
                        onChange={handleInputChange}
                        isInvalid={!!validationErrors.message}
                        placeholder="Please share your detailed feedback, suggestions, or concerns..."
                      />
                      <Form.Control.Feedback type="invalid">
                        {validationErrors.message}
                      </Form.Control.Feedback>
                      <Form.Text className="text-muted">
                        {feedbackData.message.length}/1000 characters
                      </Form.Text>
                    </Form.Group>
                  </div>
                  
                  {/* Submit Button */}
                  <div className="text-center">
                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      disabled={loading}
                      className="px-5 py-3"
                    >
                      {loading ? (
                        <>
                          <Spinner
                            as="span"
                            animation="border"
                            size="sm"
                            role="status"
                            className="me-2"
                          />
                          Submitting...
                        </>
                      ) : (
                        <>
                          <i className="fas fa-paper-plane me-2"></i>
                          Submit Feedback
                        </>
                      )}
                    </Button>
                  </div>
                </Form>
              </Card.Body>
            </Card>
          </Col>
        </Row>
        
        {/* Additional Information */}
        <Row className="mt-5">
          <Col lg={4} className="mb-4">
            <Card className="border-0 shadow-sm text-center h-100">
              <Card.Body className="p-4">
                <i className="fas fa-clock fa-2x text-primary mb-3"></i>
                <h6 className="fw-bold mb-2">Quick Response</h6>
                <p className="text-muted mb-0 small">
                  We typically respond to feedback within 24-48 hours
                </p>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={4} className="mb-4">
            <Card className="border-0 shadow-sm text-center h-100">
              <Card.Body className="p-4">
                <i className="fas fa-shield-alt fa-2x text-success mb-3"></i>
                <h6 className="fw-bold mb-2">Privacy Protected</h6>
                <p className="text-muted mb-0 small">
                  Your personal information is kept confidential and secure
                </p>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={4} className="mb-4">
            <Card className="border-0 shadow-sm text-center h-100">
              <Card.Body className="p-4">
                <i className="fas fa-heart fa-2x text-danger mb-3"></i>
                <h6 className="fw-bold mb-2">We Value You</h6>
                <p className="text-muted mb-0 small">
                  Every feedback helps us serve you better
                </p>
              </Card.Body>
            </Card>
          </Col>
        </Row>
        
        {/* Contact Information */}
        <Row className="mt-5">
          <Col lg={8} className="mx-auto">
            <Card className="bg-light border-0">
              <Card.Body className="p-4 text-center">
                <h5 className="fw-bold mb-3">Need Immediate Assistance?</h5>
                <p className="text-muted mb-4">
                  For urgent matters or immediate support, please contact us directly:
                </p>
                <div className="d-flex justify-content-center gap-4 flex-wrap">
                  <div>
                    <i className="fas fa-phone text-primary me-2"></i>
                    <strong>+1 (555) 123-4567</strong>
                  </div>
                  <div>
                    <i className="fas fa-envelope text-primary me-2"></i>
                    <strong>feedback@hotel.com</strong>
                  </div>
                  <div>
                    <i className="fas fa-comments text-primary me-2"></i>
                    <strong>Live Chat 24/7</strong>
                  </div>
                </div>
                <div className="mt-4">
                  <Button as={Link} to="/" variant="outline-primary" className="me-3">
                    <i className="fas fa-home me-2"></i>
                    Back to Home
                  </Button>
                  <Button as={Link} to="/about" variant="outline-secondary">
                    <i className="fas fa-info-circle me-2"></i>
                    About Us
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>

      {/* Success Modal */}
      <Modal show={showSuccessModal} onHide={() => setShowSuccessModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Feedback Submitted!</Modal.Title>
        </Modal.Header>
        <Modal.Body className="text-center">
          <i className="fas fa-check-circle fa-4x text-success mb-4"></i>
          <h5 className="mb-3">Thank You for Your Feedback!</h5>
          <p className="text-muted mb-4">
            We've received your feedback and will review it carefully. 
            Our team will get back to you within 24-48 hours if a response is needed.
          </p>
          <div className="bg-light p-3 rounded">
            <h6 className="fw-bold mb-2">What happens next?</h6>
            <ul className="list-unstyled mb-0 small text-start">
              <li><i className="fas fa-check text-success me-2"></i>Your feedback is logged in our system</li>
              <li><i className="fas fa-check text-success me-2"></i>Relevant team members are notified</li>
              <li><i className="fas fa-check text-success me-2"></i>We'll contact you if we need more information</li>
              <li><i className="fas fa-check text-success me-2"></i>Updates will be sent to your email</li>
            </ul>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button 
            variant="primary" 
            onClick={() => setShowSuccessModal(false)}
            className="mx-auto"
          >
            <i className="fas fa-thumbs-up me-2"></i>
            Got it, Thanks!
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default Feedback;