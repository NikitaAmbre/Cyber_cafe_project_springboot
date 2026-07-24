import React, { useState, useEffect } from 'react';
import { Table, Button, Space, Tag, Modal, Form, Select, Popconfirm, message, Card, Typography, Tooltip } from 'antd';
import { PlayCircleOutlined, CheckCircleOutlined, CloseCircleOutlined, PlusOutlined, SearchOutlined, DeleteOutlined } from '@ant-design/icons';
import api from '../api/axiosConfig';

const { Title, Text } = Typography;
const { Option } = Select;

const BookingManagement = () => {
  const [bookings, setBookings] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [availableComputers, setAvailableComputers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [startModalBooking, setStartModalBooking] = useState(null);
  const [selectedPC, setSelectedPC] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchBookings();
    fetchDropdowns();
  }, []);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const response = await api.get('/bookings?size=100');
      setBookings(response.data.content || []);
    } catch (error) {
      console.error(error);
      message.error('Failed to load bookings.');
    } finally {
      setLoading(false);
    }
  };

  const fetchDropdowns = async () => {
    try {
      const [custRes, compRes] = await Promise.all([
        api.get('/users/customers'),
        api.get('/computers/available')
      ]);
      setCustomers(custRes.data || []);
      setAvailableComputers(compRes.data || []);
    } catch (error) {
      console.error(error);
    }
  };

  const handleStartSessionModal = (record) => {
    setStartModalBooking(record);
    setSelectedPC(record.computer?.id || null);
    setIsModalOpen(true);
  };

  const handleStartSessionSubmit = async () => {
    if (!startModalBooking) return;
    try {
      await api.put(`/bookings/${startModalBooking.id}/start`, null, {
        params: { computerId: selectedPC }
      });
      message.success('Session started successfully!');
      setIsModalOpen(false);
      fetchBookings();
      fetchDropdowns();
    } catch (error) {
      message.error(error.response?.data?.message || 'Failed to start session.');
    }
  };

  const handleEndSession = async (id) => {
    try {
      const res = await api.put(`/bookings/${id}/end`);
      message.success(`Session Ended! Session cost calculated: ₹ ${(res.data.sessionAmount || 0).toFixed(2)}`);
      fetchBookings();
      fetchDropdowns();
    } catch (error) {
      message.error(error.response?.data?.message || 'Failed to end session.');
    }
  };

  const handleCancel = async (id) => {
    try {
      await api.put(`/bookings/${id}/cancel`);
      message.success('Booking cancelled.');
      fetchBookings();
      fetchDropdowns();
    } catch (error) {
      message.error('Failed to cancel booking.');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/bookings/${id}`);
      message.success('Booking record deleted.');
      fetchBookings();
    } catch (error) {
      message.error('Failed to delete booking.');
    }
  };

  const handleCreateBookingSubmit = async (values) => {
    try {
      await api.post('/bookings', {
        userId: values.userId,
        computerId: values.computerId,
        status: values.status || 'PENDING'
      });
      message.success('Booking created!');
      setIsModalOpen(false);
      form.resetFields();
      fetchBookings();
      fetchDropdowns();
    } catch (error) {
      message.error(error.response?.data?.message || 'Failed to create booking.');
    }
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
    { title: 'Customer Name', dataIndex: ['user', 'fullName'], key: 'user' },
    { title: 'Member Type', dataIndex: ['user', 'memberType'], key: 'memberType', render: t => <Tag>{t || 'REGULAR'}</Tag> },
    { title: 'Terminal', dataIndex: ['computer', 'name'], key: 'computer', render: text => text ? <strong>💻 {text}</strong> : <Text type="secondary">Unassigned</Text> },
    { title: 'Date', dataIndex: 'bookingDate', key: 'bookingDate' },
    { title: 'Login Time', dataIndex: 'loginTime', key: 'loginTime' },
    { title: 'Logout Time', dataIndex: 'logoutTime', key: 'logoutTime', render: t => t || '-' },
    { title: 'Duration', dataIndex: 'totalTime', key: 'totalTime', render: t => t || '-' },
    { 
      title: 'Session Cost', 
      dataIndex: 'sessionAmount', 
      key: 'sessionAmount',
      render: val => val ? `₹ ${val.toFixed(2)}` : '-'
    },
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
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space wrap>
          {record.status === 'PENDING' && (
            <Button type="primary" size="small" icon={<PlayCircleOutlined />} onClick={() => handleStartSessionModal(record)}>
              Start
            </Button>
          )}
          {record.status === 'ACTIVE' && (
            <Button type="primary" danger size="small" icon={<CheckCircleOutlined />} onClick={() => handleEndSession(record.id)}>
              End Session
            </Button>
          )}
          {(record.status === 'PENDING' || record.status === 'ACTIVE') && (
            <Button size="small" onClick={() => handleCancel(record.id)}>
              Cancel
            </Button>
          )}
          <Popconfirm title="Delete booking record?" onConfirm={() => handleDelete(record.id)}>
            <Button icon={<DeleteOutlined />} type="link" danger size="small" />
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <Card style={{ borderRadius: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <Title level={3} style={{ margin: 0 }}>Computer Session Bookings</Title>
        <Button type="primary" icon={<PlusOutlined />} size="large" onClick={() => { setStartModalBooking(null); form.resetFields(); setIsModalOpen(true); }}>
          New Booking Request
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={bookings}
        rowKey="id"
        loading={loading}
        pagination={{ pageSize: 10 }}
        bordered
      />

      {/* Start Session / Create Booking Modal */}
      <Modal
        title={startModalBooking ? `Start Session for Booking #${startModalBooking.id}` : 'Create New Booking'}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        {startModalBooking ? (
          <div>
            <div style={{ marginBottom: 16 }}>
              <Text strong>Customer:</Text> {startModalBooking.user?.fullName}
            </div>
            <div style={{ marginBottom: 16 }}>
              <label><Text strong>Assign Terminal Computer:</Text></label>
              <Select
                placeholder="Choose Terminal"
                style={{ width: '100%', marginTop: 8 }}
                value={selectedPC}
                onChange={setSelectedPC}
              >
                {availableComputers.map(c => (
                  <Option key={c.id} value={c.id}>💻 {c.name} ({c.ipAddress})</Option>
                ))}
              </Select>
            </div>
            <div style={{ textAlign: 'right', marginTop: 20 }}>
              <Space>
                <Button onClick={() => setIsModalOpen(false)}>Cancel</Button>
                <Button type="primary" icon={<PlayCircleOutlined />} onClick={handleStartSessionSubmit}>
                  Start Timer & Activate
                </Button>
              </Space>
            </div>
          </div>
        ) : (
          <Form form={form} layout="vertical" onFinish={handleCreateBookingSubmit}>
            <Form.Item name="userId" label="Customer" rules={[{ required: true }]}>
              <Select placeholder="Select Customer">
                {customers.map(c => (
                  <Option key={c.id} value={c.id}>{c.fullName} ({c.username})</Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item name="computerId" label="Computer Terminal">
              <Select placeholder="Select Terminal (Optional)">
                {availableComputers.map(c => (
                  <Option key={c.id} value={c.id}>💻 {c.name}</Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item name="status" label="Initial Status" initialValue="PENDING">
              <Select>
                <Option value="PENDING">Pending</Option>
                <Option value="ACTIVE">Active (Start Now)</Option>
              </Select>
            </Form.Item>
            <Form.Item style={{ textAlign: 'right', marginBottom: 0 }}>
              <Space>
                <Button onClick={() => setIsModalOpen(false)}>Cancel</Button>
                <Button type="primary" htmlType="submit">Save Booking</Button>
              </Space>
            </Form.Item>
          </Form>
        )}
      </Modal>
    </Card>
  );
};

export default BookingManagement;
