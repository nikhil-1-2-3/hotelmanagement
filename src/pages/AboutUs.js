import React from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const AboutUs = () => {
  const services = [
    {
      icon: 'fa-bed',
      title: 'Luxury Rooms',
      description: 'Comfortable and elegant rooms with modern amenities and stunning views.',
      color: 'primary'
    },
    {
      icon: 'fa-utensils',
      title: 'Fine Dining',
      description: 'Exceptional culinary experiences with international and local cuisine.',
      color: 'success'
    },
    {
      icon: 'fa-spa',
      title: 'Wellness Spa',
      description: 'Rejuvenating spa treatments and wellness facilities for complete relaxation.',
      color: 'info'
    },
    {
      icon: 'fa-dumbbell',
      title: 'Fitness Center',
      description: 'State-of-the-art fitness equipment and personal training services.',
      color: 'warning'
    },
    {
      icon: 'fa-swimming-pool',
      title: 'Swimming Pool',
      description: 'Outdoor infinity pool with poolside service and stunning city views.',
      color: 'danger'
    },
    {
      icon: 'fa-concierge-bell',
      title: '24/7 Concierge',
      description: 'Personal concierge service to assist with all your needs and requests.',
      color: 'secondary'
    }
  ];

  const stats = [
    { number: '150+', label: 'Luxury Rooms', icon: 'fa-bed' },
    { number: '15+', label: 'Years Experience', icon: 'fa-award' },
    { number: '50,000+', label: 'Happy Guests', icon: 'fa-users' },
    { number: '24/7', label: 'Customer Support', icon: 'fa-headset' }
  ];

  const ServiceCard = ({ service }) => (
    <Col lg={4} md={6} className="mb-4">
      <Card className="h-100 border-0 shadow-sm text-center">
        <Card.Body className="p-4">
          <div className={`p-3 rounded-circle bg-${service.color} bg-opacity-10 d-inline-flex mb-3`}>
            <i className={`fas ${service.icon} fa-2x text-${service.color}`}></i>
          </div>
          <h5 className="fw-bold mb-3">{service.title}</h5>
          <p className="text-muted mb-0">{service.description}</p>
        </Card.Body>
      </Card>
    </Col>
  );

  const StatCard = ({ stat }) => (
    <Col lg={3} md={6} className="mb-4">
      <Card className="border-0 shadow-sm text-center">
        <Card.Body className="p-4">
          <i className={`fas ${stat.icon} fa-3x text-primary mb-3`}></i>
          <h3 className="fw-bold text-primary mb-2">{stat.number}</h3>
          <p className="text-muted mb-0">{stat.label}</p>
        </Card.Body>
      </Card>
    </Col>
  );

  return (
    <div>
      {/* Hero Section */}
      <div 
        className="position-relative text-white d-flex align-items-center" 
        style={{ 
          height: '60vh', 
          background: 'linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url("/api/placeholder/1920/800")',
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      >
        <Container>
          <Row>
            <Col lg={8}>
              <h1 className="display-4 fw-bold mb-4">About Our Hotel</h1>
              <p className="lead mb-4">
                Experience luxury and comfort at our premium hotel, where exceptional service 
                meets world-class amenities. We've been creating unforgettable experiences 
                for our guests for over 15 years.
              </p>
              <div className="d-flex gap-3">
                <Button as={Link} to="/rooms" variant="primary" size="lg">
                  <i className="fas fa-bed me-2"></i>
                  Book Now
                </Button>
                <Button as={Link} to="/gallery" variant="outline-light" size="lg">
                  <i className="fas fa-images me-2"></i>
                  View Gallery
                </Button>
              </div>
            </Col>
          </Row>
        </Container>
      </div>

      {/* Statistics Section */}
      <Container className="py-5">
        <Row>
          {stats.map((stat, index) => (
            <StatCard key={index} stat={stat} />
          ))}
        </Row>
      </Container>

      {/* About Content */}
      <Container className="py-5">
        <Row className="align-items-center mb-5">
          <Col lg={6} className="mb-4">
            <h2 className="fw-bold mb-4">Welcome to Excellence</h2>
            <p className="text-muted mb-4">
              Our hotel represents the perfect blend of luxury, comfort, and personalized service. 
              Located in the heart of the city, we offer our guests unparalleled access to 
              business districts, shopping centers, and cultural attractions.
            </p>
            <p className="text-muted mb-4">
              Each of our meticulously designed rooms and suites provides a sanctuary of 
              comfort with premium amenities, stunning views, and thoughtful touches that 
              make every stay memorable.
            </p>
            <div className="d-flex align-items-center">
              <div className="p-3 rounded-circle bg-primary bg-opacity-10 me-3">
                <i className="fas fa-certificate fa-lg text-primary"></i>
              </div>
              <div>
                <h6 className="fw-bold mb-1">Award-Winning Service</h6>
                <small className="text-muted">Recognized for excellence in hospitality</small>
              </div>
            </div>
          </Col>
          <Col lg={6}>
            <div 
              className="rounded shadow"
              style={{ 
                height: '400px',
                background: 'url("/api/placeholder/600/400")',
                backgroundSize: 'cover',
                backgroundPosition: 'center'
              }}
            ></div>
          </Col>
        </Row>
      </Container>

      {/* Services Section */}
      <div className="bg-light py-5">
        <Container>
          <Row className="mb-5">
            <Col lg={8} className="mx-auto text-center">
              <h2 className="fw-bold mb-4">Our Premium Services</h2>
              <p className="text-muted">
                Discover the exceptional services and amenities that make your stay 
                with us truly unforgettable. From luxury accommodations to world-class dining.
              </p>
            </Col>
          </Row>
          <Row>
            {services.map((service, index) => (
              <ServiceCard key={index} service={service} />
            ))}
          </Row>
        </Container>
      </div>

      {/* Mission & Values */}
      <Container className="py-5">
        <Row>
          <Col lg={4} className="mb-4">
            <Card className="border-0 shadow-sm h-100">
              <Card.Body className="p-4">
                <div className="p-3 rounded-circle bg-primary bg-opacity-10 d-inline-flex mb-3">
                  <i className="fas fa-bullseye fa-lg text-primary"></i>
                </div>
                <h5 className="fw-bold mb-3">Our Mission</h5>
                <p className="text-muted mb-0">
                  To provide exceptional hospitality experiences that exceed expectations 
                  and create lasting memories for every guest who walks through our doors.
                </p>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={4} className="mb-4">
            <Card className="border-0 shadow-sm h-100">
              <Card.Body className="p-4">
                <div className="p-3 rounded-circle bg-success bg-opacity-10 d-inline-flex mb-3">
                  <i className="fas fa-heart fa-lg text-success"></i>
                </div>
                <h5 className="fw-bold mb-3">Our Values</h5>
                <p className="text-muted mb-0">
                  Excellence, integrity, and genuine care form the foundation of our service. 
                  We believe in treating every guest like family and every moment as an 
                  opportunity to excel.
                </p>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={4} className="mb-4">
            <Card className="border-0 shadow-sm h-100">
              <Card.Body className="p-4">
                <div className="p-3 rounded-circle bg-info bg-opacity-10 d-inline-flex mb-3">
                  <i className="fas fa-eye fa-lg text-info"></i>
                </div>
                <h5 className="fw-bold mb-3">Our Vision</h5>
                <p className="text-muted mb-0">
                  To be recognized as the premier luxury hotel destination, setting new 
                  standards for hospitality excellence and sustainable tourism practices.
                </p>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>

      {/* Contact Section */}
      <div className="bg-primary text-white py-5">
        <Container>
          <Row className="align-items-center">
            <Col lg={8}>
              <h3 className="fw-bold mb-3">Ready to Experience Luxury?</h3>
              <p className="mb-0">
                Book your stay with us today and discover why we're the preferred choice 
                for discerning travelers worldwide.
              </p>
            </Col>
            <Col lg={4} className="text-lg-end">
              <Button as={Link} to="/rooms" variant="light" size="lg" className="me-3">
                <i className="fas fa-calendar-check me-2"></i>
                Book Now
              </Button>
              <Button as={Link} to="/" variant="outline-light" size="lg">
                <i className="fas fa-phone me-2"></i>
                Contact Us
              </Button>
            </Col>
          </Row>
        </Container>
      </div>

      {/* Contact Information */}
      <Container className="py-5">
        <Row>
          <Col lg={4} className="mb-4">
            <Card className="border-0 shadow-sm text-center h-100">
              <Card.Body className="p-4">
                <i className="fas fa-map-marker-alt fa-2x text-primary mb-3"></i>
                <h6 className="fw-bold mb-2">Address</h6>
                <p className="text-muted mb-0">
                  123 Luxury Avenue<br />
                  Downtown District<br />
                  City, State 12345
                </p>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={4} className="mb-4">
            <Card className="border-0 shadow-sm text-center h-100">
              <Card.Body className="p-4">
                <i className="fas fa-phone fa-2x text-success mb-3"></i>
                <h6 className="fw-bold mb-2">Phone</h6>
                <p className="text-muted mb-0">
                  Reservations: +1 (555) 123-4567<br />
                  Concierge: +1 (555) 123-4568<br />
                  Emergency: +1 (555) 123-4569
                </p>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={4} className="mb-4">
            <Card className="border-0 shadow-sm text-center h-100">
              <Card.Body className="p-4">
                <i className="fas fa-envelope fa-2x text-info mb-3"></i>
                <h6 className="fw-bold mb-2">Email</h6>
                <p className="text-muted mb-0">
                  info@luxuryhotel.com<br />
                  reservations@luxuryhotel.com<br />
                  concierge@luxuryhotel.com
                </p>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default AboutUs;