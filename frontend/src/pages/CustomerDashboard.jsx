import React, { useState, useEffect, useContext } from 'react';
import { Row, Col, Card, Typography, Button, Tag, Table, Space, Select, DatePicker, TimePicker, message, Spin, Alert } from 'antd';
import { DesktopOutlined, CalendarOutlined, FileTextOutlined, PlayCircleOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { Option } = Select;

const CustomerDashboard = () => {
  const { user } = useContext(AuthContext);
  const [computers, setComputers] = useState([]);
  const [myBookings, setMyBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [selectedComputer, setSelectedComputer] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [compRes, bookRes] = await Promise.all([
        api.get('/computers/available'),
        api.get('/bookings?size=5')
      ]);
      setComputers(compRes.data);
      setMyBookings(bookRes.data.content || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickBook = async () => {
    if (!selectedComputer) {
      message.warning('Please select an available computer terminal!');
      return;
    }
    setBookingLoading(true);
    try {
      await api.post('/bookings', {
        computerId: selectedComputer,
        bookingDate: dayjs().format('YYYY-MM-DD'),
        loginTime: dayjs().format('HH:mm:ss'),
        status: 'PENDING'
      });
      message.success('Computer Booking Requested Successfully!');
      setSelectedComputer(null);
      fetchData();
    } catch (error) {
      message.error(error.response?.data?.message || 'Failed to request booking.');
    } finally {
      setBookingLoading(false);
    }
  };

  const activeBooking = myBookings.find(b => b.status === 'ACTIVE' || b.status === 'PENDING');

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id' },
    { title: 'Terminal', dataIndex: ['computer', 'name'], key: 'computer', render: (text) => text || 'Unassigned' },
    { title: 'Date', dataIndex: 'bookingDate', key: 'bookingDate' },
    { title: 'Login Time', dataIndex: 'loginTime', key: 'loginTime' },
    { title: 'Logout Time', dataIndex: 'logoutTime', key: 'logoutTime', render: (t) => t || '-' },
    { 
      title: 'Status', 
      dataIndex: 'status', 
      key: 'status',
      render: (status) => {
        let color = 'default';
        if (status === 'ACTIVE') color = 'processing';
        if (status === 'COMPLETED') color = 'success';
        if (status === 'PENDING') color = 'warning';
        if (status === 'CANCELLED') color = 'error';
        return <Tag color={color}>{status}</Tag>;
      }
    },
  ];

  if (loading) {
    return <div style={{ textAlign: 'center', padding: 80 }}><Spin size="large" tip="Loading Customer Dashboard..." /></div>;
  }

  return (
    <div>
      <Card style={{
        marginBottom: 24,
        borderRadius: 16,
        background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
        color: '#fff',
        border: 'none',
        overflow: 'hidden'
      }}>
        <Row align="middle" justify="space-between">
          <Col xs={24} md={14}>
            <Title level={2} style={{ color: '#fff', margin: 0 }}>Welcome, {user?.fullName || user?.username}!</Title>
            <Text style={{ color: '#94a3b8', fontSize: 16 }}>
              Book computer terminals, track your active session duration, and view your invoices.
            </Text>
          </Col>
          <Col xs={24} md={8} style={{ textAlign: 'right' }}>
            <img 
              src="https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=400&q=80" 
              alt="Internet Lab" 
              style={{ width: '100%', maxHeight: 120, objectFit: 'cover', borderRadius: 12, opacity: 0.85 }} 
            />
          </Col>
        </Row>
      </Card>

      <Row gutter={[16, 16]}>
        <Col xs={24} md={12}>
          <Card title="Quick Computer Reservation" style={{ borderRadius: 12, minHeight: 250 }}>
            <Text type="secondary">Select from currently available high-speed workstations:</Text>
            <div style={{ marginTop: 16, marginBottom: 20 }}>
              <Select
                placeholder="Choose Available PC Terminal"
                style={{ width: '100%' }}
                size="large"
                value={selectedComputer}
                onChange={setSelectedComputer}
              >
                {computers.map(c => (
                  <Option key={c.id} value={c.id}>
                    💻 {c.name} ({c.ipAddress || 'LAN Terminal'})
                  </Option>
                ))}
              </Select>
            </div>
            <Button 
              type="primary" 
              icon={<DesktopOutlined />} 
              size="large" 
              block
              loading={bookingLoading}
              onClick={handleQuickBook}
              disabled={computers.length === 0}
            >
              {computers.length > 0 ? 'Request Instant PC Booking' : 'No Terminals Available'}
            </Button>
          </Card>
        </Col>

        <Col xs={24} md={12}>
          <Card title="Active / Pending Booking Status" style={{ borderRadius: 12, minHeight: 250 }}>
            {activeBooking ? (
              <div>
                <Alert 
                  message={`Session Status: ${activeBooking.status}`} 
                  description={`Booked Terminal: ${activeBooking.computer?.name || 'Assigned soon'} on ${activeBooking.bookingDate} at ${activeBooking.loginTime}`}
                  type={activeBooking.status === 'ACTIVE' ? 'info' : 'warning'}
                  showIcon
                  icon={<ClockCircleOutlined />}
                  style={{ marginBottom: 16 }}
                />
                <Space>
                  <Button type="primary" onClick={() => navigate('/customer/bookings')}>
                    Manage My Bookings
                  </Button>
                </Space>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '30px 0', color: '#8c8c8c' }}>
                <ClockCircleOutlined style={{ fontSize: 36, marginBottom: 8 }} />
                <div>You currently have no active or pending PC session.</div>
              </div>
            )}
          </Card>
        </Col>
      </Row>

      <Card title="Recent Session History" style={{ marginTop: 24, borderRadius: 12 }}>
        <Table 
          columns={columns} 
          dataSource={myBookings} 
          rowKey="id" 
          pagination={false} 
        />
      </Card>
    </div>
  );
};

export default CustomerDashboard;
