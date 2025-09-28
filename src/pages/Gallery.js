import React, { useState } from 'react';
import { Container, Row, Col, Card, Button, Modal, Badge, Form } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const Gallery = () => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const categories = [
    { value: 'all', label: 'All Photos', count: 45 },
    { value: 'rooms', label: 'Luxury Rooms', count: 18 },
    { value: 'dining', label: 'Dining', count: 12 },
    { value: 'facilities', label: 'Facilities', count: 10 },
    { value: 'exterior', label: 'Hotel Exterior', count: 5 }
  ];

  const galleryImages = [
    // Rooms
    {
      id: 1,
      category: 'rooms',
      title: 'Presidential Suite',
      description: 'Luxurious presidential suite with panoramic city views',
      image: './assets/type-entertainment-complex-popular-resort-with-pools-water-parks-turkey-with-more-than-5-million-visitors-year-amara-dolce-vita-luxury-hotel-resort-tekirova-kemer.jpg',
      featured: true
    },
    {
      id: 2,
      category: 'rooms',
      title: 'Deluxe Ocean View Room',
      description: 'Elegant room with stunning ocean views and modern amenities',
      image: '/api/placeholder/800/600'
    },
    {
      id: 3,
      category: 'rooms',
      title: 'Executive Suite',
      description: 'Spacious suite perfect for business travelers',
      image: '/api/placeholder/800/600'
    },
    {
      id: 4,
      category: 'rooms',
      title: 'Family Room',
      description: 'Comfortable family room with separate living area',
      image: '/api/placeholder/800/600'
    },
    {
      id: 5,
      category: 'rooms',
      title: 'Standard Double Room',
      description: 'Cozy and comfortable standard room with modern furnishings',
      image: '/api/placeholder/800/600'
    },
    {
      id: 6,
      category: 'rooms',
      title: 'Honeymoon Suite',
      description: 'Romantic suite with jacuzzi and private balcony',
      image: '/api/placeholder/800/600'
    },
    
    // Dining
    {
      id: 7,
      category: 'dining',
      title: 'Main Restaurant',
      description: 'Elegant dining room serving international cuisine',
      image: '/api/placeholder/800/600',
      featured: true
    },
    {
      id: 8,
      category: 'dining',
      title: 'Rooftop Bar',
      description: 'Spectacular rooftop bar with city skyline views',
      image: '/api/placeholder/800/600'
    },
    {
      id: 9,
      category: 'dining',
      title: 'Coffee Lounge',
      description: 'Cozy coffee lounge perfect for morning meetings',
      image: '/api/placeholder/800/600'
    },
    {
      id: 10,
      category: 'dining',
      title: 'Private Dining Room',
      description: 'Intimate private dining space for special occasions',
      image: '/api/placeholder/800/600'
    },
    
    // Facilities
    {
      id: 11,
      category: 'facilities',
      title: 'Infinity Pool',
      description: 'Stunning infinity pool overlooking the city',
      image: '/api/placeholder/800/600',
      featured: true
    },
    {
      id: 12,
      category: 'facilities',
      title: 'Wellness Spa',
      description: 'Tranquil spa offering rejuvenating treatments',
      image: '/api/placeholder/800/600'
    },
    {
      id: 13,
      category: 'facilities',
      title: 'Fitness Center',
      description: 'State-of-the-art fitness center with modern equipment',
      image: '/api/placeholder/800/600'
    },
    {
      id: 14,
      category: 'facilities',
      title: 'Business Center',
      description: 'Professional business center with meeting facilities',
      image: '/api/placeholder/800/600'
    },
    {
      id: 15,
      category: 'facilities',
      title: 'Grand Ballroom',
      description: 'Elegant ballroom for weddings and events',
      image: '/api/placeholder/800/600'
    },
    
    // Exterior
    {
      id: 16,
      category: 'exterior',
      title: 'Hotel Entrance',
      description: 'Grand entrance with valet parking service',
      image: '/api/placeholder/800/600'
    },
    {
      id: 17,
      category: 'exterior',
      title: 'Night View',
      description: 'Beautiful night illumination of the hotel',
      image: '/api/placeholder/800/600'
    },
    {
      id: 18,
      category: 'exterior',
      title: 'Garden Terrace',
      description: 'Lush garden terrace perfect for relaxation',
      image: '/api/placeholder/800/600'
    }
  ];

  const filteredImages = selectedCategory === 'all' 
    ? galleryImages 
    : galleryImages.filter(img => img.category === selectedCategory);

  const featuredImages = galleryImages.filter(img => img.featured);

  const openImageModal = (image, index = 0) => {
    setSelectedImage(image);
    setCurrentImageIndex(index);
    setShowImageModal(true);
  };

  const navigateImage = (direction) => {
    const currentIndex = filteredImages.findIndex(img => img.id === selectedImage.id);
    let newIndex;
    
    if (direction === 'next') {
      newIndex = currentIndex === filteredImages.length - 1 ? 0 : currentIndex + 1;
    } else {
      newIndex = currentIndex === 0 ? filteredImages.length - 1 : currentIndex - 1;
    }
    
    setSelectedImage(filteredImages[newIndex]);
    setCurrentImageIndex(newIndex);
  };

  const ImageCard = ({ image, index, featured = false }) => (
    <Col lg={featured ? 6 : 4} md={featured ? 6 : 6} className="mb-4">
      <Card 
        className="border-0 shadow-sm overflow-hidden h-100 image-card"
        style={{ cursor: 'pointer' }}
        onClick={() => openImageModal(image, index)}
      >
        <div className="position-relative">
          <div
            className="card-img-top"
            style={{
              height: featured ? '300px' : '200px',
              background: `url("${image.image}")`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              transition: 'transform 0.3s ease'
            }}
          ></div>
          {featured && (
            <Badge 
              bg="primary" 
              className="position-absolute top-0 start-0 m-3"
            >
              Featured
            </Badge>
          )}
          <div className="position-absolute bottom-0 start-0 end-0 bg-gradient-to-t from-black to-transparent text-white p-3">
            <h6 className="mb-1 fw-bold">{image.title}</h6>
            <small className="opacity-75">{image.description}</small>
          </div>
          <div className="position-absolute top-50 start-50 translate-middle opacity-0 image-overlay">
            <Button variant="light" size="lg" className="rounded-circle">
              <i className="fas fa-search-plus"></i>
            </Button>
          </div>
        </div>
      </Card>
    </Col>
  );

  return (
    <>
      <Container fluid className="px-0">
        {/* Hero Section */}
        <div 
          className="position-relative text-white d-flex align-items-center" 
          style={{ 
            height: '50vh', 
            background: 'linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url("/api/placeholder/1920/600")',
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        >
          <Container>
            <Row>
              <Col lg={8} className="mx-auto text-center">
                <h1 className="display-4 fw-bold mb-4">
                  <i className="fas fa-images me-3"></i>
                  Hotel Gallery
                </h1>
                <p className="lead">
                  Discover the elegance and luxury of our hotel through these stunning photographs. 
                  From our beautifully appointed rooms to world-class amenities.
                </p>
              </Col>
            </Row>
          </Container>
        </div>
      </Container>

      <Container className="py-5">
        {/* Featured Images Section */}
        <Row className="mb-5">
          <Col lg={12}>
            <div className="text-center mb-4">
              <h2 className="fw-bold mb-3">Featured Photos</h2>
              <p className="text-muted">Highlights from our luxury hotel</p>
            </div>
            <Row>
              {featuredImages.map((image, index) => (
                <ImageCard key={image.id} image={image} index={index} featured={true} />
              ))}
            </Row>
          </Col>
        </Row>

        {/* Category Filter */}
        <Row className="mb-4">
          <Col lg={12}>
            <Card className="border-0 shadow-sm">
              <Card.Body className="p-3">
                <Row className="align-items-center">
                  <Col lg={8}>
                    <div className="d-flex flex-wrap gap-2">
                      {categories.map(category => (
                        <Button
                          key={category.value}
                          variant={selectedCategory === category.value ? 'primary' : 'outline-secondary'}
                          size="sm"
                          onClick={() => setSelectedCategory(category.value)}
                          className="d-flex align-items-center"
                        >
                          {category.label}
                          <Badge 
                            bg={selectedCategory === category.value ? 'light' : 'secondary'}
                            text={selectedCategory === category.value ? 'dark' : 'white'}
                            className="ms-2"
                          >
                            {category.count}
                          </Badge>
                        </Button>
                      ))}
                    </div>
                  </Col>
                  <Col lg={4} className="text-lg-end mt-3 mt-lg-0">
                    <small className="text-muted">
                      Showing {filteredImages.length} of {galleryImages.length} photos
                    </small>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Image Gallery Grid */}
        <Row>
          {filteredImages.map((image, index) => (
            <ImageCard key={image.id} image={image} index={index} />
          ))}
        </Row>

        {filteredImages.length === 0 && (
          <Row>
            <Col lg={12}>
              <Card className="border-0 shadow-sm">
                <Card.Body className="p-5 text-center">
                  <i className="fas fa-images fa-4x text-muted mb-4"></i>
                  <h5 className="text-muted mb-3">No Images Found</h5>
                  <p className="text-muted mb-4">
                    No images match the selected category. Try selecting a different category.
                  </p>
                  <Button 
                    variant="primary"
                    onClick={() => setSelectedCategory('all')}
                  >
                    View All Photos
                  </Button>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        )}

        {/* Call to Action */}
        <Row className="mt-5">
          <Col lg={10} className="mx-auto">
            <Card className="border-0 bg-primary text-white">
              <Card.Body className="p-5 text-center">
                <h3 className="fw-bold mb-4">Experience Our Hotel in Person</h3>
                <p className="lead mb-4">
                  These photos capture just a glimpse of what awaits you. 
                  Book your stay today and experience luxury firsthand.
                </p>
                <div className="d-flex justify-content-center gap-3 flex-wrap">
                  <Button as={Link} to="/rooms" variant="light" size="lg">
                    <i className="fas fa-bed me-2"></i>
                    View Rooms & Book
                  </Button>
                  <Button as={Link} to="/about" variant="outline-light" size="lg">
                    <i className="fas fa-info-circle me-2"></i>
                    Learn More
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Additional Services */}
        <Row className="mt-5">
          <Col lg={4} className="mb-4">
            <Card className="border-0 shadow-sm text-center h-100">
              <Card.Body className="p-4">
                <i className="fas fa-camera fa-2x text-primary mb-3"></i>
                <h6 className="fw-bold mb-2">Professional Photography</h6>
                <p className="text-muted mb-0 small">
                  Special event photography services available for weddings and celebrations
                </p>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={4} className="mb-4">
            <Card className="border-0 shadow-sm text-center h-100">
              <Card.Body className="p-4">
                <i className="fas fa-download fa-2x text-success mb-3"></i>
                <h6 className="fw-bold mb-2">High-Resolution Images</h6>
                <p className="text-muted mb-0 small">
                  Download high-quality images for your travel blog or social media
                </p>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={4} className="mb-4">
            <Card className="border-0 shadow-sm text-center h-100">
              <Card.Body className="p-4">
                <i className="fas fa-share-alt fa-2x text-info mb-3"></i>
                <h6 className="fw-bold mb-2">Share Your Experience</h6>
                <p className="text-muted mb-0 small">
                  Tag us on social media and share your amazing moments with us
                </p>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>

      {/* Image Modal */}
      <Modal show={showImageModal} onHide={() => setShowImageModal(false)} size="xl" centered>
        <Modal.Header closeButton className="border-0">
          <Modal.Title>{selectedImage?.title}</Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-0">
          {selectedImage && (
            <div className="position-relative">
              <img
                src={selectedImage.image}
                alt={selectedImage.title}
                className="img-fluid w-100"
                style={{ height: '70vh', objectFit: 'cover' }}
              />
              
              {/* Navigation Buttons */}
              <Button
                variant="dark"
                className="position-absolute top-50 start-0 translate-middle-y ms-3 opacity-75"
                onClick={() => navigateImage('prev')}
              >
                <i className="fas fa-chevron-left"></i>
              </Button>
              <Button
                variant="dark"
                className="position-absolute top-50 end-0 translate-middle-y me-3 opacity-75"
                onClick={() => navigateImage('next')}
              >
                <i className="fas fa-chevron-right"></i>
              </Button>
              
              {/* Image Info Overlay */}
              <div className="position-absolute bottom-0 start-0 end-0 bg-dark bg-opacity-75 text-white p-4">
                <h5 className="fw-bold mb-2">{selectedImage.title}</h5>
                <p className="mb-2">{selectedImage.description}</p>
                <div className="d-flex justify-content-between align-items-center">
                  <Badge bg="primary" className="text-capitalize">
                    {selectedImage.category}
                  </Badge>
                  <small>
                    {currentImageIndex + 1} of {filteredImages.length}
                  </small>
                </div>
              </div>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer className="border-0">
          <div className="d-flex gap-2 w-100 justify-content-center">
            <Button variant="outline-primary" size="sm">
              <i className="fas fa-download me-1"></i>
              Download
            </Button>
            <Button variant="outline-primary" size="sm">
              <i className="fas fa-share me-1"></i>
              Share
            </Button>
            <Button variant="outline-primary" size="sm">
              <i className="fas fa-heart me-1"></i>
              Favorite
            </Button>
          </div>
        </Modal.Footer>
      </Modal>

      {/* Custom CSS for hover effects */}
      <style jsx>{`
        .image-card:hover .card-img-top {
          transform: scale(1.05);
        }
        
        .image-card:hover .image-overlay {
          opacity: 1 !important;
        }
        
        .bg-gradient-to-t {
          background: linear-gradient(to top, rgba(0,0,0,0.8), transparent);
        }
      `}</style>
    </>
  );
};

export default Gallery;