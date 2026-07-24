import React, { useState, useEffect } from 'react';
import { Table, Button, Space, Modal, Form, Input, InputNumber, Card, Typography, message } from 'antd';
import { EditOutlined, PlusOutlined, SettingOutlined } from '@ant-design/icons';
import api from '../api/axiosConfig';

const { Title, Text } = Typography;

const ServiceManagement = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    setLoading(true);
    try {
      const response = await api.get('/services');
      setServices(response.data || []);
    } catch (error) {
      console.error(error);
      message.error('Failed to load services & prices.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenEditModal = (record) => {
    setEditingService(record);
    form.setFieldsValue({
      serviceName: record.serviceName,
      pricePerUnit: record.pricePerUnit,
      unitType: record.unitType
    });
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (values) => {
    try {
      if (editingService) {
        await api.put(`/services/${editingService.id}`, values);
        message.success('Service pricing updated successfully!');
      } else {
        await api.post('/services', values);
        message.success('Service added successfully!');
      }
      setIsModalOpen(false);
      form.resetFields();
      fetchServices();
    } catch (error) {
      message.error(error.response?.data?.message || 'Failed to save service price.');
    }
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
    { 
      title: 'Service Name', 
      dataIndex: 'serviceName', 
      key: 'serviceName',
      render: text => <strong>{text}</strong>
    },
    { 
      title: 'Rate / Price (₹)', 
      dataIndex: 'pricePerUnit', 
      key: 'pricePerUnit',
      render: val => `₹ ${(val || 0).toFixed(2)}`
    },
    { title: 'Unit Type', dataIndex: 'unitType', key: 'unitType' },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Button icon={<EditOutlined />} type="link" onClick={() => handleOpenEditModal(record)}>
          Edit Rate
        </Button>
      )
    }
  ];

  return (
    <Card style={{ borderRadius: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <Title level={3} style={{ margin: 0 }}>Services & Pricing Configuration</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingService(null); form.resetFields(); setIsModalOpen(true); }}>
          Add New Service Price
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={services}
        rowKey="id"
        loading={loading}
        pagination={false}
        bordered
      />

      <Modal
        title={editingService ? 'Edit Service Rate' : 'Add Service Rate'}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleFormSubmit}>
          <Form.Item name="serviceName" label="Service Name" rules={[{ required: true }]}>
            <Input placeholder="e.g. COMPUTER_RENTAL" disabled={!!editingService} />
          </Form.Item>
          <Form.Item name="pricePerUnit" label="Price Per Unit (₹)" rules={[{ required: true }]}>
            <InputNumber style={{ width: '100%' }} min={0} precision={2} />
          </Form.Item>
          <Form.Item name="unitType" label="Unit Type" rules={[{ required: true }]}>
            <Input placeholder="e.g. HOUR / PAGE / SCAN" />
          </Form.Item>
          <Form.Item style={{ textAlign: 'right', marginBottom: 0 }}>
            <Space>
              <Button onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button type="primary" htmlType="submit">Save Pricing</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default ServiceManagement;
