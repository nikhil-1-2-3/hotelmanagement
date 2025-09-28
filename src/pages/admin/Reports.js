import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Alert, Spinner, Form, Badge, Table } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import AdminNavbar from '../../components/AdminNavbar';
import {
  getBookingReport,
  getRevenueReport,
  getOccupancyReport,
  getCustomerReport,
  getFeedbackReport,
  downloadReport,
  formatCurrency,
  formatDate
} from '../../services/adminAPI';

const Reports = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('bookings');
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0], // Start of year
    endDate: new Date().toISOString().split('T')[0] // Today
  });
  const [filters, setFilters] = useState({
    status: 'all',
    roomType: 'all',
    groupBy: 'month'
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

    loadReport();
  }, [navigate, activeTab, dateRange, filters]);

  const loadReport = async () => {
    try {
      setLoading(true);
      setError('');
      
      const params = {
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
        ...filters
      };

      // Remove 'all' values
      Object.keys(params).forEach(key => {
        if (params[key] === 'all') {
          delete params[key];
        }
      });

      let response;
      switch (activeTab) {
        case 'bookings':
          response = await getBookingReport(params);
          break;
        case 'revenue':
          response = await getRevenueReport(params);
          break;
        case 'occupancy':
          response = await getOccupancyReport(params);
          break;
        case 'customers':
          response = await getCustomerReport(params);
          break;
        case 'feedback':
          response = await getFeedbackReport(params);
          break;
        default:
          return;
      }
      
      if (response.data.success) {
        setReportData(response.data.data);
      } else {
        setError('Failed to load report data');
      }
    } catch (error) {
      console.error('Report error:', error);
      setError('Failed to load report data');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (format = 'csv') => {
    try {
      setSuccess('Generating report...');
      await downloadReport(activeTab, {
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
        format,
        ...filters
      });
      setSuccess('Report downloaded successfully!');
    } catch (error) {
      console.error('Download error:', error);
      setError('Failed to download report');
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleDateChange = (key, value) => {
    setDateRange(prev => ({ ...prev, [key]: value }));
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
                <Badge bg={trend > 0 ? 'success' : trend < 0 ? 'danger' : 'secondary'} className="bg-opacity-10 text-dark">
                  <i className={`fas fa-arrow-${trend > 0 ? 'up' : trend < 0 ? 'down' : 'right'} me-1`}></i>
                  {Math.abs(trend)}%
                </Badge>
              </div>
            )}
          </div>
        </div>
      </Card.Body>
    </Card>
  );

  const TabButton = ({ id, label, icon, active, onClick }) => (
    <Button
      variant={active ? 'primary' : 'outline-primary'}
      className="me-2 mb-2"
      onClick={() => onClick(id)}
    >
      <i className={`fas ${icon} me-2`}></i>
      {label}
    </Button>
  );

  const renderBookingReport = () => {
    if (!reportData) return null;

    return (
      <>
        <Row className="mb-4">
          <Col lg={3} md={6} className="mb-3">
            <StatCard
              title="Total Bookings"
              value={reportData.summary?.totalBookings || 0}
              icon="fa-calendar-check"
              color="primary"
              subtitle="In selected period"
            />
          </Col>
          <Col lg={3} md={6} className="mb-3">
            <StatCard
              title="Total Revenue"
              value={formatCurrency(reportData.summary?.totalRevenue || 0)}
              icon="fa-dollar-sign"
              color="success"
              subtitle="Paid bookings"
            />
          </Col>
          <Col lg={3} md={6} className="mb-3">
            <StatCard
              title="Average Booking Value"
              value={formatCurrency(reportData.summary?.averageBookingValue || 0)}
              icon="fa-chart-line"
              color="info"
              subtitle="Per booking"
            />
          </Col>
          <Col lg={3} md={6} className="mb-3">
            <StatCard
              title="Completion Rate"
              value={`${((reportData.summary?.totalBookings > 0 ? 
                (reportData.distributions?.status?.confirmed || 0) / reportData.summary.totalBookings * 100 : 0)).toFixed(1)}%`}
              icon="fa-percentage"
              color="warning"
              subtitle="Confirmed bookings"
            />
          </Col>
        </Row>

        {reportData.bookings && reportData.bookings.length > 0 && (
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-transparent border-0">
              <h5 className="fw-bold mb-0">
                <i className="fas fa-list me-2 text-primary"></i>
                Recent Bookings
              </h5>
            </Card.Header>
            <Card.Body>
              <Table responsive hover>
                <thead>
                  <tr>
                    <th>Booking ID</th>
                    <th>Guest</th>
                    <th>Room</th>
                    <th>Dates</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {reportData.bookings.slice(0, 10).map((booking) => (
                    <tr key={booking._id}>
                      <td><code>{booking.bookingId}</code></td>
                      <td>{booking.user?.name || 'N/A'}</td>
                      <td>{booking.room?.roomNumber || 'N/A'}</td>
                      <td>
                        {formatDate(booking.checkInDate)} - {formatDate(booking.checkOutDate)}
                      </td>
                      <td className="fw-semibold">{formatCurrency(booking.pricing?.totalAmount || 0)}</td>
                      <td>
                        <Badge 
                          bg={
                            booking.status === 'confirmed' ? 'success' :
                            booking.status === 'pending' ? 'warning' :
                            booking.status === 'cancelled' ? 'danger' : 'secondary'
                          }
                          className="text-capitalize"
                        >
                          {booking.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        )}
      </>
    );
  };

  const renderRevenueReport = () => {
    if (!reportData) return null;

    return (
      <>
        <Row className="mb-4">
          <Col lg={3} md={6} className="mb-3">
            <StatCard
              title="Total Revenue"
              value={formatCurrency(reportData.summary?.totalRevenue || 0)}
              icon="fa-dollar-sign"
              color="success"
              subtitle="All paid bookings"
            />
          </Col>
          <Col lg={3} md={6} className="mb-3">
            <StatCard
              title="Total Bookings"
              value={reportData.summary?.totalBookings || 0}
              icon="fa-calendar-check"
              color="primary"
              subtitle="Revenue generating"
            />
          </Col>
          <Col lg={3} md={6} className="mb-3">
            <StatCard
              title="Average Revenue per Booking"
              value={formatCurrency(reportData.summary?.averageRevenuePerBooking || 0)}
              icon="fa-chart-bar"
              color="info"
              subtitle="Per booking"
            />
          </Col>
          <Col lg={3} md={6} className="mb-3">
            <StatCard
              title="Total Taxes"
              value={formatCurrency(reportData.summary?.totalTaxes || 0)}
              icon="fa-receipt"
              color="warning"
              subtitle="Tax collected"
            />
          </Col>
        </Row>

        {reportData.revenueByRoomType && Object.keys(reportData.revenueByRoomType).length > 0 && (
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-transparent border-0">
              <h5 className="fw-bold mb-0">
                <i className="fas fa-chart-pie me-2 text-primary"></i>
                Revenue by Room Type
              </h5>
            </Card.Header>
            <Card.Body>
              <Table responsive>
                <thead>
                  <tr>
                    <th>Room Type</th>
                    <th>Bookings</th>
                    <th>Revenue</th>
                    <th>Avg per Booking</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(reportData.revenueByRoomType).map(([type, data]) => (
                    <tr key={type}>
                      <td className="text-capitalize fw-semibold">{type}</td>
                      <td>{data.bookings}</td>
                      <td className="fw-semibold">{formatCurrency(data.revenue)}</td>
                      <td>{formatCurrency(data.bookings > 0 ? data.revenue / data.bookings : 0)}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        )}
      </>
    );
  };

  const renderOccupancyReport = () => {
    if (!reportData) return null;

    return (
      <>
        <Row className="mb-4">
          <Col lg={4} md={6} className="mb-3">
            <StatCard
              title="Average Occupancy Rate"
              value={`${reportData.summary?.averageOccupancyRate || 0}%`}
              icon="fa-percentage"
              color="primary"
              subtitle="Overall average"
            />
          </Col>
          <Col lg={4} md={6} className="mb-3">
            <StatCard
              title="Total Rooms"
              value={reportData.summary?.totalRooms || 0}
              icon="fa-bed"
              color="info"
              subtitle="Available rooms"
            />
          </Col>
          <Col lg={4} md={6} className="mb-3">
            <StatCard
              title="Total Days"
              value={reportData.summary?.totalDays || 0}
              icon="fa-calendar"
              color="secondary"
              subtitle="In report period"
            />
          </Col>
        </Row>

        {reportData.occupancyByRoomType && Object.keys(reportData.occupancyByRoomType).length > 0 && (
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-transparent border-0">
              <h5 className="fw-bold mb-0">
                <i className="fas fa-chart-bar me-2 text-primary"></i>
                Occupancy by Room Type
              </h5>
            </Card.Header>
            <Card.Body>
              <Table responsive>
                <thead>
                  <tr>
                    <th>Room Type</th>
                    <th>Total Rooms</th>
                    <th>Total Bookings</th>
                    <th>Occupancy Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(reportData.occupancyByRoomType).map(([type, data]) => (
                    <tr key={type}>
                      <td className="text-capitalize fw-semibold">{type}</td>
                      <td>{data.totalRooms}</td>
                      <td>{data.totalBookings}</td>
                      <td>
                        <div className="d-flex align-items-center">
                          <div className="progress me-2" style={{ width: '100px', height: '8px' }}>
                            <div 
                              className="progress-bar bg-primary" 
                              style={{ width: `${Math.min(parseFloat(data.occupancyRate), 100)}%` }}
                            ></div>
                          </div>
                          <span className="fw-semibold">{data.occupancyRate}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        )}
      </>
    );
  };

  return (
    <>
      <AdminNavbar />
      <Container fluid>
        {/* Header */}
        <Row className="mb-4">
          <Col>
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h2 className="fw-bold mb-1">Reports & Analytics</h2>
                <p className="text-muted mb-0">Generate detailed reports for business insights</p>
              </div>
              <div>
                <Button 
                  variant="success" 
                  onClick={() => handleDownload('csv')}
                  className="me-2"
                  disabled={!reportData || loading}
                >
                  <i className="fas fa-download me-2"></i>
                  Download CSV
                </Button>
                <Button variant="outline-primary" onClick={loadReport} disabled={loading}>
                  <i className="fas fa-sync-alt me-2"></i>
                  Refresh
                </Button>
              </div>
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

        {/* Report Type Tabs */}
        <Card className="border-0 shadow-sm mb-4">
          <Card.Body>
            <div className="mb-3">
              <h6 className="fw-bold mb-3">Report Type</h6>
              <div className="d-flex flex-wrap">
                <TabButton
                  id="bookings"
                  label="Bookings"
                  icon="fa-calendar-check"
                  active={activeTab === 'bookings'}
                  onClick={setActiveTab}
                />
                <TabButton
                  id="revenue"
                  label="Revenue"
                  icon="fa-dollar-sign"
                  active={activeTab === 'revenue'}
                  onClick={setActiveTab}
                />
                <TabButton
                  id="occupancy"
                  label="Occupancy"
                  icon="fa-percentage"
                  active={activeTab === 'occupancy'}
                  onClick={setActiveTab}
                />
                <TabButton
                  id="customers"
                  label="Customers"
                  icon="fa-users"
                  active={activeTab === 'customers'}
                  onClick={setActiveTab}
                />
                <TabButton
                  id="feedback"
                  label="Feedback"
                  icon="fa-comments"
                  active={activeTab === 'feedback'}
                  onClick={setActiveTab}
                />
              </div>
            </div>

            {/* Date Range and Filters */}
            <Row>
              <Col md={3} className="mb-3">
                <Form.Label className="fw-semibold">Start Date</Form.Label>
                <Form.Control
                  type="date"
                  value={dateRange.startDate}
                  onChange={(e) => handleDateChange('startDate', e.target.value)}
                />
              </Col>
              <Col md={3} className="mb-3">
                <Form.Label className="fw-semibold">End Date</Form.Label>
                <Form.Control
                  type="date"
                  value={dateRange.endDate}
                  onChange={(e) => handleDateChange('endDate', e.target.value)}
                />
              </Col>
              {(activeTab === 'bookings' || activeTab === 'revenue') && (
                <Col md={3} className="mb-3">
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
                  </Form.Select>
                </Col>
              )}
              {activeTab === 'revenue' && (
                <Col md={3} className="mb-3">
                  <Form.Label className="fw-semibold">Group By</Form.Label>
                  <Form.Select
                    value={filters.groupBy}
                    onChange={(e) => handleFilterChange('groupBy', e.target.value)}
                  >
                    <option value="day">Day</option>
                    <option value="week">Week</option>
                    <option value="month">Month</option>
                    <option value="year">Year</option>
                  </Form.Select>
                </Col>
              )}
            </Row>
          </Card.Body>
        </Card>

        {/* Report Content */}
        {loading ? (
          <div className="text-center py-5">
            <Spinner animation="border" variant="primary" />
            <p className="mt-3 text-muted">Generating report...</p>
          </div>
        ) : (
          <>
            {activeTab === 'bookings' && renderBookingReport()}
            {activeTab === 'revenue' && renderRevenueReport()}
            {activeTab === 'occupancy' && renderOccupancyReport()}
            {(activeTab === 'customers' || activeTab === 'feedback') && (
              <Card className="border-0 shadow-sm">
                <Card.Body className="text-center py-5">
                  <i className="fas fa-chart-line fa-3x text-muted mb-3"></i>
                  <h5 className="text-muted">Report Coming Soon</h5>
                  <p className="text-muted">
                    The {activeTab} report is being developed and will be available soon.
                  </p>
                </Card.Body>
              </Card>
            )}
          </>
        )}
      </Container>
    </>
  );
};

export default Reports;