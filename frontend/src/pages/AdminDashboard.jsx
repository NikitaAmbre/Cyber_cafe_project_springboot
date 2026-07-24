import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Statistic, Typography, Button, Space, Table, Tag, Spin } from 'antd';
import { 
  UserOutlined, 
  DesktopOutlined, 
  CalendarOutlined, 
  DollarOutlined, 
  CheckCircleOutlined,
  PlusOutlined,
  PlayCircleOutlined,
  FileTextOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import api from '../api/axiosConfig';

const { Title, Text } = Typography;

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const response = await api.get('/reports/dashboard');
      setStats(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: 80 }}><Spin size="large" tip="Loading Dashboard..." /></div>;
  }

  const chartData = [
    { name: 'Available PCs', count: stats?.availableComputers || 0 },
    { name: 'Active Sessions', count: stats?.activeSessions || 0 },
    { name: 'Pending Bookings', count: stats?.pendingBookings || 0 },
    { name: 'Completed Sessions', count: stats?.completedBookings || 0 },
  ];

  const pieData = [
    { name: 'Available', value: stats?.availableComputers || 0 },
    { name: 'Occupied', value: stats?.activeSessions || 0 },
    { name: 'Maintenance', value: (stats?.totalComputers || 0) - (stats?.availableComputers || 0) - (stats?.activeSessions || 0) },
  ].filter(d => d.value > 0);

  return (
    <div>
      {/* Banner Card with Royalty-Free Cyber Cafe Image */}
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
            <Title level={2} style={{ color: '#fff', margin: 0 }}>Cyber Cafe Control Center</Title>
            <Text style={{ color: '#94a3b8', fontSize: 16 }}>
              Real-time monitoring of computer terminals, customer sessions, bookings, and revenue.
            </Text>
            <div style={{ marginTop: 20 }}>
              <Space wrap size="middle">
                <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/admin/customers')}>
                  Add Customer
                </Button>
                <Button icon={<PlayCircleOutlined />} onClick={() => navigate('/admin/bookings')}>
                  Start Session
                </Button>
                <Button icon={<FileTextOutlined />} onClick={() => navigate('/admin/billing')}>
                  Generate Bill
                </Button>
              </Space>
            </div>
          </Col>
          <Col xs={24} md={8} style={{ textAlign: 'right', display: { xs: 'none', md: 'block' } }}>
            <img 
              src="https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=400&q=80" 
              alt="Cyber Cafe Lab" 
              style={{ width: '100%', maxHeight: 150, objectFit: 'cover', borderRadius: 12, opacity: 0.85 }} 
            />
          </Col>
        </Row>
      </Card>

      {/* Metrics Row */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card borderRadius={12} bodyStyle={{ padding: 20 }}>
            <Statistic 
              title="Total Customers" 
              value={stats?.totalCustomers || 0} 
              prefix={<UserOutlined style={{ color: '#1890ff', marginRight: 8 }} />} 
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card borderRadius={12} bodyStyle={{ padding: 20 }}>
            <Statistic 
              title="Available Terminals" 
              value={stats?.availableComputers || 0} 
              suffix={`/ ${stats?.totalComputers || 0}`}
              prefix={<DesktopOutlined style={{ color: '#52c41a', marginRight: 8 }} />} 
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card borderRadius={12} bodyStyle={{ padding: 20 }}>
            <Statistic 
              title="Active Sessions" 
              value={stats?.activeSessions || 0} 
              prefix={<CalendarOutlined style={{ color: '#faad14', marginRight: 8 }} />} 
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card borderRadius={12} bodyStyle={{ padding: 20 }}>
            <Statistic 
              title="Total Revenue" 
              value={stats?.totalRevenue || 0} 
              precision={2}
              prefix="₹ " 
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Analytics Charts */}
      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24} lg={16}>
          <Card title="Activity Summary" style={{ borderRadius: 12 }}>
            <div style={{ width: '100%', height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#1890ff" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title="Terminal Status Breakdown" style={{ borderRadius: 12 }}>
            <div style={{ width: '100%', height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" label>
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default AdminDashboard;
