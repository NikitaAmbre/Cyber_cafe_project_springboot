import React, { useState, useEffect } from 'react';
import { Card, Table, Typography, Tag, Row, Col, Statistic, DatePicker, Button, Space } from 'antd';
import { DollarOutlined, LineChartOutlined, PrinterOutlined, FileTextOutlined } from '@ant-design/icons';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import api from '../api/axiosConfig';

const { Title, Text } = Typography;

const Reports = () => {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const response = await api.get('/bills?size=100');
      setBills(response.data.content || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const totalRevenue = bills.reduce((acc, b) => acc + (b.netAmount || 0), 0);
  const totalPrints = bills.reduce((acc, b) => acc + (b.noOfPrints || 0), 0);
  const totalScans = bills.reduce((acc, b) => acc + (b.noOfScans || 0), 0);

  const chartData = bills.map((b, idx) => ({
    name: `Inv #${b.id}`,
    netAmount: b.netAmount || 0,
    prints: b.printAmount || 0,
    scans: b.scanAmount || 0
  })).slice(-10);

  const columns = [
    { title: 'Bill ID', dataIndex: 'id', key: 'id' },
    { title: 'Customer Name', dataIndex: ['booking', 'user', 'fullName'], key: 'user' },
    { title: 'Terminal', dataIndex: ['booking', 'computer', 'name'], key: 'computer', render: t => t ? `💻 ${t}` : '-' },
    { title: 'Bill Date', dataIndex: 'billDate', key: 'billDate' },
    { title: 'Session Fee', dataIndex: ['booking', 'sessionAmount'], key: 'sessionAmount', render: val => `₹ ${(val || 0).toFixed(2)}` },
    { title: 'Prints Fee', dataIndex: 'printAmount', key: 'printAmount', render: val => `₹ ${(val || 0).toFixed(2)}` },
    { title: 'Scans Fee', dataIndex: 'scanAmount', key: 'scanAmount', render: val => `₹ ${(val || 0).toFixed(2)}` },
    { title: 'Grand Total', dataIndex: 'netAmount', key: 'netAmount', render: val => <strong>₹ ${(val || 0).toFixed(2)}</strong> },
  ];

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={8}>
          <Card borderRadius={12}>
            <Statistic title="Total Revenue Generated" value={totalRevenue} precision={2} prefix="₹ " valueStyle={{ color: '#3f8600' }} />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card borderRadius={12}>
            <Statistic title="Total Pages Printed" value={totalPrints} prefix={<PrinterOutlined style={{ color: '#1890ff' }} />} />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card borderRadius={12}>
            <Statistic title="Total Documents Scanned" value={totalScans} prefix={<FileTextOutlined style={{ color: '#faad14' }} />} />
          </Card>
        </Col>
      </Row>

      <Card title="Revenue & Invoice Distribution" style={{ borderRadius: 12, marginBottom: 24 }}>
        <div style={{ width: '100%', height: 300 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="netAmount" name="Grand Total (₹)" fill="#1890ff" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card title="All Billing & Audit Logs" style={{ borderRadius: 12 }}>
        <Table
          columns={columns}
          dataSource={bills}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
          bordered
        />
      </Card>
    </div>
  );
};

export default Reports;
