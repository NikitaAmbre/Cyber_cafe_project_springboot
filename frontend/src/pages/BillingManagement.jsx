import React, { useState, useEffect } from 'react';
import { Table, Button, Space, Tag, Modal, Form, Select, InputNumber, Card, Typography, Divider, Row, Col, Drawer, message } from 'antd';
import { DollarOutlined, PrinterOutlined, FileTextOutlined, EyeOutlined, PlusOutlined } from '@ant-design/icons';
import api from '../api/axiosConfig';

const { Title, Text } = Typography;
const { Option } = Select;

const BillingManagement = () => {
  const [bills, setBills] = useState([]);
  const [completedBookings, setCompletedBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewBillDrawer, setViewBillDrawer] = useState(null);
  const [form] = Form.useForm();

  // Dynamic live calculation state inside modal
  const [selectedBookingDetails, setSelectedBookingDetails] = useState(null);
  const [noOfPrints, setNoOfPrints] = useState(0);
  const [noOfScans, setNoOfScans] = useState(0);
  const [extraPay, setExtraPay] = useState(0);

  useEffect(() => {
    fetchBills();
    fetchCompletedBookings();
  }, []);

  const fetchBills = async () => {
    setLoading(true);
    try {
      const response = await api.get('/bills?size=100');
      setBills(response.data.content || []);
    } catch (error) {
      console.error(error);
      message.error('Failed to load bills.');
    } finally {
      setLoading(false);
    }
  };

  const fetchCompletedBookings = async () => {
    try {
      const response = await api.get('/bookings?size=100');
      const all = response.data.content || [];
      setCompletedBookings(all.filter(b => b.status === 'COMPLETED' || b.status === 'ACTIVE'));
    } catch (error) {
      console.error(error);
    }
  };

  const handleSelectBooking = (bookingId) => {
    const booking = completedBookings.find(b => b.id === bookingId);
    setSelectedBookingDetails(booking || null);
  };

  const handleGenerateBillSubmit = async (values) => {
    try {
      const response = await api.post('/bills', {
        bookingId: values.bookingId,
        noOfPrints: values.noOfPrints || 0,
        noOfScans: values.noOfScans || 0,
        extraPay: values.extraPay || 0
      });
      message.success('Invoice / Bill generated successfully!');
      setIsModalOpen(false);
      form.resetFields();
      setSelectedBookingDetails(null);
      fetchBills();
      setViewBillDrawer(response.data);
    } catch (error) {
      message.error(error.response?.data?.message || 'Failed to generate bill.');
    }
  };

  const printInvoice = () => {
    window.print();
  };

  const printAmount = noOfPrints * 5;
  const scanAmount = noOfScans * 5;
  const sessionAmount = selectedBookingDetails?.sessionAmount || 0;
  const memberType = selectedBookingDetails?.user?.memberType || 'REGULAR';
  const isRegular = memberType === 'REGULAR';
  const netAmount = isRegular ? (printAmount + scanAmount + extraPay) : (sessionAmount + printAmount + scanAmount + extraPay);

  const columns = [
    { title: 'Bill ID', dataIndex: 'id', key: 'id', width: 70 },
    { title: 'Customer Name', dataIndex: ['booking', 'user', 'fullName'], key: 'user' },
    { title: 'Member Type', dataIndex: ['booking', 'user', 'memberType'], key: 'memberType', render: t => <Tag>{t || 'REGULAR'}</Tag> },
    { title: 'Terminal', dataIndex: ['booking', 'computer', 'name'], key: 'computer', render: t => t ? `💻 ${t}` : '-' },
    { title: 'Date Time', dataIndex: 'billDate', key: 'billDate' },
    { title: 'Prints (₹)', dataIndex: 'printAmount', key: 'printAmount', render: val => `₹ ${(val || 0).toFixed(2)}` },
    { title: 'Scans (₹)', dataIndex: 'scanAmount', key: 'scanAmount', render: val => `₹ ${(val || 0).toFixed(2)}` },
    { title: 'Extras (₹)', dataIndex: 'extraPay', key: 'extraPay', render: val => `₹ ${(val || 0).toFixed(2)}` },
    { title: 'Net Amount (₹)', dataIndex: 'netAmount', key: 'netAmount', render: val => <strong>₹ ${(val || 0).toFixed(2)}</strong> },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Button icon={<EyeOutlined />} type="primary" ghost size="small" onClick={() => setViewBillDrawer(record)}>
          View Invoice
        </Button>
      )
    }
  ];

  return (
    <Card style={{ borderRadius: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <Title level={3} style={{ margin: 0 }}>Billing & Invoice Management</Title>
        <Button type="primary" icon={<PlusOutlined />} size="large" onClick={() => { setIsModalOpen(true); form.resetFields(); setSelectedBookingDetails(null); }}>
          Generate New Bill
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={bills}
        rowKey="id"
        loading={loading}
        pagination={{ pageSize: 10 }}
        bordered
      />

      {/* Generate Bill Modal */}
      <Modal
        title="Calculate & Generate Bill"
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        width={600}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleGenerateBillSubmit} initialValues={{ noOfPrints: 0, noOfScans: 0, extraPay: 0 }}>
          <Form.Item name="bookingId" label="Select Customer Session Booking" rules={[{ required: true }]}>
            <Select placeholder="Choose Completed Session" onChange={handleSelectBooking}>
              {completedBookings.map(b => (
                <Option key={b.id} value={b.id}>
                  Booking #{b.id} - {b.user?.fullName} ({b.computer?.name || 'PC'}) - Session Cost: ₹ {(b.sessionAmount || 0).toFixed(2)}
                </Option>
              ))}
            </Select>
          </Form.Item>

          {selectedBookingDetails && (
            <Card style={{ background: '#f8fafc', marginBottom: 16, borderRadius: 8 }}>
              <Row gutter={16}>
                <Col span={12}><Text strong>Customer:</Text> {selectedBookingDetails.user?.fullName}</Col>
                <Col span={12}><Text strong>Type:</Text> <Tag>{selectedBookingDetails.user?.memberType || 'REGULAR'}</Tag></Col>
                <Col span={12}><Text strong>Terminal:</Text> {selectedBookingDetails.computer?.name}</Col>
                <Col span={12}><Text strong>Session Rental Fee:</Text> ₹ {(selectedBookingDetails.sessionAmount || 0).toFixed(2)}</Col>
              </Row>
            </Card>
          )}

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="noOfPrints" label="Printouts (₹ 5/page)">
                <InputNumber min={0} style={{ width: '100%' }} onChange={val => setNoOfPrints(val || 0)} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="noOfScans" label="Scannings (₹ 5/scan)">
                <InputNumber min={0} style={{ width: '100%' }} onChange={val => setNoOfScans(val || 0)} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="extraPay" label="Extra Charges (₹)">
                <InputNumber min={0} style={{ width: '100%' }} onChange={val => setExtraPay(val || 0)} />
              </Form.Item>
            </Col>
          </Row>

          <Divider style={{ margin: '12px 0' }} />

          <div style={{ background: '#eff6ff', padding: 16, borderRadius: 8, marginBottom: 20 }}>
            <Row justify="space-between" align="middle">
              <Col><Text strong style={{ fontSize: 16 }}>Calculated Net Amount:</Text></Col>
              <Col><Title level={3} style={{ margin: 0, color: '#1d4ed8' }}>₹ {netAmount.toFixed(2)}</Title></Col>
            </Row>
          </div>

          <Form.Item style={{ textAlign: 'right', marginBottom: 0 }}>
            <Space>
              <Button onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button type="primary" htmlType="submit" icon={<DollarOutlined />}>Save & Print Invoice</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Invoice Drawer View */}
      <Drawer
        title="Official Tax Invoice"
        placement="right"
        width={480}
        onClose={() => setViewBillDrawer(null)}
        open={!!viewBillDrawer}
        extra={
          <Button type="primary" icon={<PrinterOutlined />} onClick={printInvoice}>
            Print Receipt
          </Button>
        }
      >
        {viewBillDrawer && (
          <div style={{ padding: 12 }}>
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <Title level={3} style={{ margin: 0, color: '#1890ff' }}>SHREE CYBER CAFE</Title>
              <Text type="secondary">High-Speed Internet & Digital Printing Services</Text>
              <div>Date: {viewBillDrawer.billDate}</div>
              <div>Invoice #: INV-{viewBillDrawer.id}</div>
            </div>

            <Divider />

            <div style={{ marginBottom: 12 }}>
              <div><Text strong>Customer Name:</Text> {viewBillDrawer.booking?.user?.fullName}</div>
              <div><Text strong>Member Type:</Text> {viewBillDrawer.booking?.user?.memberType || 'REGULAR'}</div>
              <div><Text strong>PC Terminal:</Text> {viewBillDrawer.booking?.computer?.name || 'PC'}</div>
              <div><Text strong>Session Usage:</Text> {viewBillDrawer.booking?.totalTime || '1 session'}</div>
            </div>

            <Divider />

            <Row justify="space-between" style={{ marginBottom: 8 }}>
              <Col>Computer Session Rental Fee</Col>
              <Col>₹ {(viewBillDrawer.booking?.sessionAmount || 0).toFixed(2)}</Col>
            </Row>
            <Row justify="space-between" style={{ marginBottom: 8 }}>
              <Col>Printouts ({viewBillDrawer.noOfPrints} pages @ ₹5)</Col>
              <Col>₹ {(viewBillDrawer.printAmount || 0).toFixed(2)}</Col>
            </Row>
            <Row justify="space-between" style={{ marginBottom: 8 }}>
              <Col>Scannings ({viewBillDrawer.noOfScans} scans @ ₹5)</Col>
              <Col>₹ {(viewBillDrawer.scanAmount || 0).toFixed(2)}</Col>
            </Row>
            <Row justify="space-between" style={{ marginBottom: 8 }}>
              <Col>Extra Charges</Col>
              <Col>₹ {(viewBillDrawer.extraPay || 0).toFixed(2)}</Col>
            </Row>

            <Divider style={{ margin: '12px 0' }} />

            <Row justify="space-between" style={{ fontSize: 18, fontWeight: 'bold' }}>
              <Col>Grand Total (Net Amount)</Col>
              <Col style={{ color: '#1890ff' }}>₹ {(viewBillDrawer.netAmount || 0).toFixed(2)}</Col>
            </Row>

            {viewBillDrawer.booking?.user?.memberType === 'REGULAR' && (
              <Row justify="space-between" style={{ marginTop: 8, color: '#52c41a' }}>
                <Col>Remaining Member Balance</Col>
                <Col>₹ {(viewBillDrawer.remainingBalance || 0).toFixed(2)}</Col>
              </Row>
            )}

            <div style={{ textAlign: 'center', marginTop: 40, color: '#8c8c8c' }}>
              Thank you for visiting Shree Cyber Cafe!
            </div>
          </div>
        )}
      </Drawer>
    </Card>
  );
};

export default BillingManagement;
