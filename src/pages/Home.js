import React from 'react';
import { Container, Navbar, Nav, Row, Col, Card, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div>
      {/* Navigation Bar */}
      <Navbar bg="dark" variant="dark" expand="lg" className="px-3">
        <Navbar.Brand as={Link} to="/">Grand Victus</Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/">Home</Nav.Link>
            <Nav.Link as={Link} to="/rooms">Room Listing</Nav.Link>
            <Nav.Link as={Link} to="/my-bookings">My Bookings</Nav.Link>
            <Nav.Link as={Link} to="/gallery">Gallery</Nav.Link>
            <Nav.Link as={Link} to="/feedback">Feedback</Nav.Link>
            <Nav.Link as={Link} to="/about">About Us</Nav.Link>
          </Nav>
          <Nav>
            <Nav.Link as={Link} to="/login">Login</Nav.Link>
            <Nav.Link as={Link} to="/register">Register</Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Navbar>

      {/* Hero Section */}
      <section className="hero-section">
        <Container>
          <Row>
            <Col>
              <h1 className="display-3">Welcome to Our Hotel</h1>
              <p className="lead">Experience luxury and comfort like never before</p>
              <Button as={Link} to="/rooms" variant="primary" size="lg">
                View Rooms
              </Button>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Room Listing Section */}
      <Container className="my-5">
        <Row>
          <Col>
            <h2 className="text-center mb-5">Our Rooms</h2>
          </Col>
        </Row>
        <Row>
          <Col md={4} className="mb-4">
            <Card className="room-card">
              <Card.Img variant="top" src="./assets/type-entertainment-complex-popular-resort-with-pools-water-parks-turkey-with-more-than-5-million-visitors-year-amara-dolce-vita-luxury-hotel-resort-tekirova-kemer.jpg" alt="Deluxe Room" />
              <Card.Body>
                <Card.Title>Deluxe Room</Card.Title>
                <Card.Text>
                  Spacious room with modern amenities, perfect for business travelers.
                </Card.Text>
                <p className="h5 text-primary">$120/night</p>
                <Button variant="primary">Book Now</Button>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4} className="mb-4">
            <Card className="room-card">
              <Card.Img variant="top" src="./assets/type-entertainment-complex-popular-resort-with-pools-water-parks-turkey-with-more-than-5-million-visitors-year-amara-dolce-vita-luxury-hotel-resort-tekirova-kemer.jpg" alt="Suite Room" />
              <Card.Body>
                <Card.Title>Suite Room</Card.Title>
                <Card.Text>
                  Luxurious suite with separate living area and premium facilities.
                </Card.Text>
                <p className="h5 text-primary">$200/night</p>
                <Button variant="primary">Book Now</Button>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4} className="mb-4">
            <Card className="room-card">
              <Card.Img variant="top" src="frontend/src/components/assets/type-entertainment-complex-popular-resort-with-pools-water-parks-turkey-with-more-than-5-million-visitors-year-amara-dolce-vita-luxury-hotel-resort-tekirova-kemer.jpg" alt="Standard Room" />
              <Card.Body>
                <Card.Title>Standard Room</Card.Title>
                <Card.Text>
                  Comfortable room with essential amenities for budget-conscious travelers.
                </Card.Text>
                <p className="h5 text-primary">$80/night</p>
                <Button variant="primary">Book Now</Button>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>

      {/* Gallery Section */}
      <section className="bg-light py-5">
        <Container>
          <Row>
            <Col>
              <h2 className="text-center mb-5">Gallery</h2>
            </Col>
          </Row>
          <Row>
            {[1,2,3,4,5,6].map((item) => (
              <Col md={4} className="mb-4" key={item}>
                <img 
                  src={`/api/placeholder/300/200`} 
                  alt={`Gallery ${item}`}
                  className="img-fluid rounded shadow"
                />
              </Col>
            ))}
          </Row>
          <Row>
            <Col className="text-center">
              <Button as={Link} to="/gallery" variant="outline-primary" size="lg">
                View Full Gallery
              </Button>
            </Col>
          </Row>
        </Container>
      </section>

      {/* About Us Section */}
      <Container className="my-5">
        <Row>
          <Col>
            <h2 className="text-center mb-5">About Us</h2>
          </Col>
        </Row>
        <Row>
          <Col md={6}>
            <img 
              src="/api/placeholder/500/400" 
              alt="About Us"
              className="img-fluid rounded shadow"
            />
          </Col>
          <Col md={6}>
            <h3>Your Home Away From Home</h3>
            <p>
              Welcome to our premier hotel management system. We provide exceptional 
              hospitality services with modern amenities and personalized care. Our 
              commitment to excellence ensures that every guest experiences the highest 
              level of comfort and satisfaction.
            </p>
            <p>
              With over 20 years of experience in the hospitality industry, we have 
              perfected the art of making our guests feel at home. From our luxurious 
              rooms to our world-class dining, every aspect of your stay is designed 
              to exceed your expectations.
            </p>
            <Button as={Link} to="/about" variant="primary">
              Learn More
            </Button>
          </Col>
        </Row>
      </Container>

      {/* Footer */}
      <footer className="footer">
        <Container>
          <Row>
            <Col>
              <p>&copy; 2023 Hotel Management System. All rights reserved.</p>
              <p>Contact: info@hotelmanagement.com | Phone: (555) 123-4567</p>
            </Col>
          </Row>
        </Container>
      </footer>
    </div>
  );
};

export default Home;