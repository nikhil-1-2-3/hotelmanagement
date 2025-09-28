import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Navbar, Nav } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import axios from 'axios';

const RoomListing = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    checkIn: new Date(),
    checkOut: new Date(Date.now() + 86400000), // Tomorrow
    guests: 1,
    roomType: '',
    priceRange: ''
  });

  // Sample room data (in real app, this would come from API)
  useEffect(() => {
    const sampleRooms = [
      {
        id: 1,
        roomNumber: '101',
        title: 'Deluxe Room',
        type: 'deluxe',
        description: 'Spacious room with modern amenities, perfect for business travelers. Features a king-size bed, work desk, and city view.',
        price: 120,
        capacity: { adults: 2, children: 1 },
        amenities: ['wifi', 'tv', 'ac', 'minibar', 'city-view'],
        images: [{ url: '/api/placeholder/400/300', alt: 'Deluxe Room' }],
        available: true,
        size: 350,
        bedType: 'king',
        rating: { average: 4.5, count: 24 }
      },
      {
        id: 2,
        roomNumber: '201',
        title: 'Suite Room',
        type: 'suite',
        description: 'Luxurious suite with separate living area and premium facilities. Perfect for extended stays and special occasions.',
        price: 200,
        capacity: { adults: 4, children: 2 },
        amenities: ['wifi', 'tv', 'ac', 'minibar', 'balcony', 'sea-view', 'room-service'],
        images: [{ url: '/api/placeholder/400/300', alt: 'Suite Room' }],
        available: true,
        size: 550,
        bedType: 'king',
        rating: { average: 4.8, count: 18 }
      },
      {
        id: 3,
        roomNumber: '105',
        title: 'Standard Room',
        type: 'standard',
        description: 'Comfortable room with essential amenities for budget-conscious travelers. Clean, cozy, and well-maintained.',
        price: 80,
        capacity: { adults: 2, children: 0 },
        amenities: ['wifi', 'tv', 'ac', 'telephone'],
        images: [{ url: '/api/placeholder/400/300', alt: 'Standard Room' }],
        available: true,
        size: 250,
        bedType: 'double',
        rating: { average: 4.2, count: 31 }
      }
    ];
    
    setTimeout(() => {
      setRooms(sampleRooms);
      setLoading(false);
    }, 1000);
  }, []);

  const calculateNights = () => {
    const timeDiff = filters.checkOut - filters.checkIn;
    return Math.max(1, Math.ceil(timeDiff / (1000 * 60 * 60 * 24)));
  };

  const calculateTotalPrice = (roomPrice) => {
    const nights = calculateNights();
    const subtotal = roomPrice * nights;
    const taxes = subtotal * 0.12;
    return subtotal + taxes;
  };

  const handleFilterChange = (key, value) => {
    setFilters({
      ...filters,
      [key]: value
    });
  };

  const filteredRooms = rooms.filter(room => {
    if (filters.roomType && room.type !== filters.roomType) return false;
    if (filters.guests > room.capacity.adults) return false;
    if (filters.priceRange) {
      const [min, max] = filters.priceRange.split('-').map(Number);
      if (room.price < min || (max && room.price > max)) return false;
    }
    return true;
  });

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<span key={i} className="text-warning">★</span>);
    }
    
    if (hasHalfStar) {
      stars.push(<span key="half" className="text-warning">☆</span>);
    }

    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<span key={`empty-${i}`} className="text-muted">☆</span>);
    }

    return stars;
  };

  return (
    <div>
      {/* Navigation */}
      <Navbar bg="dark" variant="dark" expand="lg" className="px-3">
        <Navbar.Brand as={Link} to="/">Hotel Management System</Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/">Home</Nav.Link>
            <Nav.Link as={Link} to="/rooms" className="active">Room Listing</Nav.Link>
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

      <Container className="my-5">
        {/* Search and Filter Section */}
        <Row className="mb-4">
          <Col>
            <Card className="p-4">
              <h4 className="mb-3">Find Your Perfect Room</h4>
              <Row>
                <Col md={3}>
                  <Form.Group>
                    <Form.Label>Check-in Date</Form.Label>
                    <DatePicker
                      selected={filters.checkIn}
                      onChange={(date) => handleFilterChange('checkIn', date)}
                      minDate={new Date()}
                      className="form-control"
                      dateFormat="MMM dd, yyyy"
                    />
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group>
                    <Form.Label>Check-out Date</Form.Label>
                    <DatePicker
                      selected={filters.checkOut}
                      onChange={(date) => handleFilterChange('checkOut', date)}
                      minDate={filters.checkIn}
                      className="form-control"
                      dateFormat="MMM dd, yyyy"
                    />
                  </Form.Group>
                </Col>
                <Col md={2}>
                  <Form.Group>
                    <Form.Label>Guests</Form.Label>
                    <Form.Select
                      value={filters.guests}
                      onChange={(e) => handleFilterChange('guests', parseInt(e.target.value))}
                    >
                      {[1,2,3,4,5,6].map(num => (
                        <option key={num} value={num}>{num} Guest{num > 1 ? 's' : ''}</option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={2}>
                  <Form.Group>
                    <Form.Label>Room Type</Form.Label>
                    <Form.Select
                      value={filters.roomType}
                      onChange={(e) => handleFilterChange('roomType', e.target.value)}
                    >
                      <option value="">All Types</option>
                      <option value="standard">Standard</option>
                      <option value="deluxe">Deluxe</option>
                      <option value="suite">Suite</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={2}>
                  <Form.Group>
                    <Form.Label>Price Range</Form.Label>
                    <Form.Select
                      value={filters.priceRange}
                      onChange={(e) => handleFilterChange('priceRange', e.target.value)}
                    >
                      <option value="">All Prices</option>
                      <option value="0-100">$0 - $100</option>
                      <option value="100-150">$100 - $150</option>
                      <option value="150-250">$150 - $250</option>
                      <option value="250">$250+</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>
            </Card>
          </Col>
        </Row>

        {/* Room Results */}
        <Row>
          <Col md={12}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h3>Available Rooms ({filteredRooms.length})</h3>
              <div className="text-muted">
                {calculateNights()} night{calculateNights() > 1 ? 's' : ''} • {filters.guests} guest{filters.guests > 1 ? 's' : ''}
              </div>
            </div>
          </Col>
        </Row>

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        ) : (
          <Row>
            {filteredRooms.map(room => (
              <Col key={room.id} lg={12} className="mb-4">
                <Card className="room-card h-100">
                  <Row className="g-0">
                    <Col md={4}>
                      <Card.Img 
                        src={room.images[0].url} 
                        alt={room.images[0].alt}
                        style={{ height: '250px', objectFit: 'cover' }}
                      />
                    </Col>
                    <Col md={5}>
                      <Card.Body>
                        <div className="d-flex justify-content-between align-items-start">
                          <Card.Title className="h4">{room.title}</Card.Title>
                          <div className="text-end">
                            <div>{renderStars(room.rating.average)} ({room.rating.count})</div>
                          </div>
                        </div>
                        <Card.Text className="text-muted">
                          Room {room.roomNumber} • {room.size} sq ft • {room.bedType} bed
                        </Card.Text>
                        <Card.Text>
                          {room.description}
                        </Card.Text>
                        <div className="mb-3">
                          <strong>Amenities: </strong>
                          {room.amenities.slice(0, 5).map(amenity => (
                            <span key={amenity} className="badge bg-light text-dark me-1">
                              {amenity.replace('-', ' ')}
                            </span>
                          ))}
                          {room.amenities.length > 5 && (
                            <span className="text-muted">+{room.amenities.length - 5} more</span>
                          )}
                        </div>
                        <div>
                          <strong>Capacity: </strong>
                          {room.capacity.adults} adult{room.capacity.adults > 1 ? 's' : ''}
                          {room.capacity.children > 0 && `, ${room.capacity.children} children`}
                        </div>
                      </Card.Body>
                    </Col>
                    <Col md={3}>
                      <Card.Body className="text-end">
                        <div className="h5 text-primary">${room.price}/night</div>
                        <div className="text-muted">
                          Total: ${calculateTotalPrice(room.price).toFixed(2)}
                          <br />
                          <small>({calculateNights()} nights + taxes)</small>
                        </div>
                        <Button 
                          as={Link} 
                          to={`/booking/${room.id}`}
                          variant="primary" 
                          size="lg" 
                          className="w-100 mt-3"
                        >
                          Book Now
                        </Button>
                        <div className="mt-2">
                          <small className="text-success">✓ Free cancellation</small>
                          <br />
                          <small className="text-success">✓ No prepayment needed</small>
                        </div>
                      </Card.Body>
                    </Col>
                  </Row>
                </Card>
              </Col>
            ))}
          </Row>
        )}

        {filteredRooms.length === 0 && !loading && (
          <div className="text-center py-5">
            <h4>No rooms found</h4>
            <p className="text-muted">Try adjusting your search criteria</p>
          </div>
        )}
      </Container>
    </div>
  );
};

export default RoomListing;