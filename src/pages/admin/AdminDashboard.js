import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Alert, Spinner, Badge, Table } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import AdminNavbar from '../../components/AdminNavbar';
import { getDashboardData, formatCurrency, formatDateTime } from '../../services/adminAPI';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

    loadDashboardData();
  }, [navigate]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const response = await getDashboardData();
      
      if (response.data.success) {
        setDashboardData(response.data.data);
      } else {
        setError('Failed to load dashboard data');
      }
    } catch (error) {
      console.error('Dashboard error:', error);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, icon, color, subtitle, trend }) => (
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
            {trend && (
              <div className="mt-1">
                <Badge bg={trend.type === 'positive' ? 'success' : 'danger'} className="bg-opacity-10 text-dark border-0">
                  <i className={`fas fa-arrow-${trend.type === 'positive' ? 'up' : 'down'} me-1`}></i>
                  {trend.value}
                </Badge>
              </div>
            )}
          </div>
        </div>
      </Card.Body>
    </Card>
  );

  const QuickActionCard = ({ title, description, icon, color, onClick, badge }) => (
    <Card className="h-100 border-0 shadow-sm cursor-pointer" onClick={onClick} style={{ cursor: 'pointer' }}>
      <Card.Body className="text-center p-4">
        <div className={`p-3 rounded-circle bg-${color} bg-opacity-10 d-inline-flex mb-3`}>
          <i className={`fas ${icon} fa-2x text-${color}`}></i>
          {badge && (
            <Badge bg="danger" className="position-absolute top-0 end-0 translate-middle">
              {badge}
            </Badge>
          )}
        </div>
        <h6 className="fw-bold mb-2">{title}</h6>
        <p className="text-muted small mb-0">{description}</p>
      </Card.Body>
    </Card>
  );

  if (loading) {
    return (
      <>
        <AdminNavbar />
        <Container className="d-flex justify-content-center align-items-center" style={{ height: '60vh' }}>
          <div className="text-center">
            <Spinner animation="border" variant="primary" />
            <p className="mt-3 text-muted">Loading dashboard...</p>
          </div>
        </Container>
      </>
    );
  }

  if (error) {
    return (
      <>
        <AdminNavbar />
        <Container>
          <Alert variant="danger">
            <i className="fas fa-exclamation-triangle me-2"></i>
            {error}
            <Button variant="outline-danger" size="sm" className="ms-3" onClick={loadDashboardData}>
              <i className="fas fa-redo me-1"></i>
              Retry
            </Button>
          </Alert>
        </Container>
      </>
    );
  }

  return (
    <>
      <AdminNavbar />
      <Container fluid>
        {/* Header */}
        <Row className="mb-4">
          <Col>
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h2 className="fw-bold mb-1">Dashboard Overview</h2>
                <p className="text-muted mb-0">Welcome back! Here's what's happening at your hotel today.</p>
              </div>
              <Button variant="outline-primary" onClick={loadDashboardData}>
                <i className="fas fa-sync-alt me-2"></i>
                Refresh
              </Button>
            </div>
          </Col>
        </Row>

        {/* Overview Stats */}
        <Row className="mb-4">
          <Col lg={3} md={6} className="mb-3">
            <StatCard
              title="Total Rooms"
              value={dashboardData?.overview?.totalRooms || 0}
              icon="fa-bed"
              color="primary"
              subtitle={`${dashboardData?.overview?.availableRooms || 0} available`}
            />
          </Col>
          <Col lg={3} md={6} className="mb-3">
            <StatCard
              title="Occupancy Rate"
              value={`${dashboardData?.overview?.occupancyRate || 0}%`}
              icon="fa-percentage"
              color="success"
              subtitle={`${dashboardData?.overview?.totalRooms - (dashboardData?.overview?.availableRooms || 0)} occupied`}
            />
          </Col>
          <Col lg={3} md={6} className="mb-3">
            <StatCard
              title="Monthly Revenue"
              value={formatCurrency(dashboardData?.overview?.monthlyRevenue || 0)}
              icon="fa-dollar-sign"
              color="warning"
              subtitle="This month"
            />
          </Col>
          <Col lg={3} md={6} className="mb-3">
            <StatCard
              title="Total Guests"
              value={dashboardData?.overview?.totalUsers || 0}
              icon="fa-users"
              color="info"
              subtitle="Registered users"
            />
          </Col>
        </Row>

        {/* Today's Activities */}
        <Row className="mb-4">
          <Col lg={4} className="mb-3">
            <Card className="border-0 shadow-sm">
              <Card.Header className="bg-transparent border-0 pb-0">
                <h6 className="fw-bold mb-0">
                  <i className="fas fa-calendar-day me-2 text-primary"></i>
                  Today's Activities
                </h6>
              </Card.Header>
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div>
                    <small className="text-muted">Check-ins</small>
                    <h4 className="mb-0 fw-bold text-success">{dashboardData?.todayActivities?.checkIns || 0}</h4>
                  </div>
                  <div>
                    <small className="text-muted">Check-outs</small>
                    <h4 className="mb-0 fw-bold text-warning">{dashboardData?.todayActivities?.checkOuts || 0}</h4>
                  </div>
                  <div>
                    <small className="text-muted">New Bookings</small>
                    <h4 className="mb-0 fw-bold text-info">{dashboardData?.todayActivities?.newBookings || 0}</h4>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
          
          {/* Quick Actions */}
          <Col lg={8}>
            <div className="mb-3">
              <h6 className="fw-bold mb-3">
                <i className="fas fa-bolt me-2 text-warning"></i>
                Quick Actions
              </h6>
              <Row>
                <Col md={3} className="mb-3">
                  <QuickActionCard
                    title="Manage Bookings"
                    description="View and update reservations"
                    icon="fa-calendar-check"
                    color="primary"
                    onClick={() => navigate('/admin/bookings')}
                    badge={dashboardData?.pendingItems?.pendingBookings > 0 ? dashboardData.pendingItems.pendingBookings : null}
                  />
                </Col>
                <Col md={3} className="mb-3">
                  <QuickActionCard
                    title="Room Management"
                    description="Add or edit room details"
                    icon="fa-bed"
                    color="success"
                    onClick={() => navigate('/admin/rooms')}
                    badge={dashboardData?.pendingItems?.maintenanceRooms > 0 ? dashboardData.pendingItems.maintenanceRooms : null}
                  />
                </Col>
                <Col md={3} className="mb-3">
                  <QuickActionCard
                    title="Feedback Review"
                    description="Review customer feedback"
                    icon="fa-comments"
                    color="warning"
                    onClick={() => navigate('/admin/feedback')}
                    badge={dashboardData?.pendingItems?.pendingFeedback > 0 ? dashboardData.pendingItems.pendingFeedback : null}
                  />
                </Col>
                <Col md={3} className="mb-3">
                  <QuickActionCard
                    title="Generate Reports"
                    description="View analytics and reports"
                    icon="fa-chart-bar"
                    color="info"
                    onClick={() => navigate('/admin/reports')}
                  />
                </Col>
              </Row>
            </div>
          </Col>
        </Row>

        {/* Recent Bookings */}
        <Row>
          <Col>
            <Card className="border-0 shadow-sm">
              <Card.Header className="bg-transparent border-0">
                <div className="d-flex justify-content-between align-items-center">
                  <h6 className="fw-bold mb-0">
                    <i className="fas fa-clock me-2 text-primary"></i>
                    Recent Bookings
                  </h6>
                  <Button variant="outline-primary" size="sm" onClick={() => navigate('/admin/bookings')}>
                    View All
                  </Button>
                </div>
              </Card.Header>
              <Card.Body>
                {dashboardData?.recentBookings?.length > 0 ? (
                  <Table responsive hover>
                    <thead>
                      <tr>
                        <th>Booking ID</th>
                        <th>Guest</th>
                        <th>Room</th>
                        <th>Check-in</th>
                        <th>Status</th>
                        <th>Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dashboardData.recentBookings.slice(0, 5).map((booking) => (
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
                            <span className="fw-semibold">{booking.room?.roomNumber}</span>
                            <br />
                            <small className="text-muted text-capitalize">{booking.room?.type}</small>
                          </td>
                          <td>{formatDateTime(booking.checkInDate)}</td>
                          <td>
                            <Badge 
                              bg={
                                booking.status === 'confirmed' ? 'success' :
                                booking.status === 'pending' ? 'warning' :
                                booking.status === 'cancelled' ? 'danger' :
                                'secondary'
                              }
                              className="text-capitalize"
                            >
                              {booking.status}
                            </Badge>
                          </td>
                          <td className="fw-semibold">
                            {formatCurrency(booking.pricing?.totalAmount || 0)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                ) : (
                  <div className="text-center py-4">
                    <i className="fas fa-inbox fa-3x text-muted mb-3"></i>
                    <p className="text-muted">No recent bookings found</p>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </>
  );
};

export default AdminDashboard;