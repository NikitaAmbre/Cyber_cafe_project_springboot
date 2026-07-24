import React, { useState, useEffect } from 'react';
import { Table, Button, Input, Space, Tag, Modal, Form, Select, Popconfirm, message, Card, Typography, Row, Col, Badge } from 'antd';
import { PlusOutlined, SearchOutlined, EditOutlined, DeleteOutlined, DesktopOutlined } from '@ant-design/icons';
import api from '../api/axiosConfig';

const { Title, Text } = Typography;
const { Option } = Select;

const ComputerManagement = () => {
  const [computers, setComputers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingComputer, setEditingComputer] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchComputers(search);
  }, []);

  const fetchComputers = async (searchText = '') => {
    setLoading(true);
    try {
      const response = await api.get('/computers', {
        params: { search: searchText, size: 50 }
      });
      setComputers(response.data.content || []);
    } catch (error) {
      console.error(error);
      message.error('Failed to load computer terminals.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (value) => {
    setSearch(value);
    fetchComputers(value);
  };

  const handleOpenAddModal = () => {
    setEditingComputer(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (record) => {
    setEditingComputer(record);
    form.setFieldsValue({
      name: record.name,
      ipAddress: record.ipAddress,
      status: record.status
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/computers/${id}`);
      message.success('Computer terminal deleted!');
      fetchComputers(search);
    } catch (error) {
      message.error(error.response?.data?.message || 'Failed to delete computer.');
    }
  };

  const handleFormSubmit = async (values) => {
    try {
      if (editingComputer) {
        await api.put(`/computers/${editingComputer.id}`, values);
        message.success('Computer updated successfully!');
      } else {
        await api.post('/computers', values);
        message.success('Computer added successfully!');
      }
      setIsModalOpen(false);
      form.resetFields();
      fetchComputers(search);
    } catch (error) {
      message.error(error.response?.data?.message || 'Operation failed.');
    }
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 70 },
    { 
      title: 'Terminal Name', 
      dataIndex: 'name', 
      key: 'name',
      render: (text) => <span>💻 <strong>{text}</strong></span>
    },
    { title: 'IP Address', dataIndex: 'ipAddress', key: 'ipAddress', render: (text) => text || 'N/A' },
    { 
      title: 'Status', 
      dataIndex: 'status', 
      key: 'status',
      render: (status) => {
        let color = 'green';
        if (status === 'OCCUPIED') color = 'blue';
        if (status === 'MAINTENANCE') color = 'red';
        return <Tag color={color}>{status}</Tag>;
      }
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Button icon={<EditOutlined />} type="link" onClick={() => handleOpenEditModal(record)}>
            Edit
          </Button>
          <Popconfirm
            title="Delete Terminal"
            description="Are you sure you want to remove this computer terminal?"
            onConfirm={() => handleDelete(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Button icon={<DeleteOutlined />} type="link" danger>
              Delete
            </Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div>
      <Card style={{ borderRadius: 12, marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <Title level={3} style={{ margin: 0 }}>Computer Terminals Management</Title>
          <Button type="primary" icon={<PlusOutlined />} size="large" onClick={handleOpenAddModal}>
            Add New PC Terminal
          </Button>
        </div>

        <div style={{ marginBottom: 16 }}>
          <Input.Search
            placeholder="Search by Computer Name (e.g. PC-01)..."
            allowClear
            enterButton={<SearchOutlined />}
            size="large"
            onSearch={handleSearch}
            style={{ maxWidth: 400 }}
          />
        </div>

        <Table
          columns={columns}
          dataSource={computers}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
          bordered
        />
      </Card>

      <Modal
        title={editingComputer ? 'Edit Terminal' : 'Add Terminal'}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleFormSubmit} initialValues={{ status: 'AVAILABLE' }}>
          <Form.Item name="name" label="Terminal Name" rules={[{ required: true, message: 'Please enter name' }]}>
            <Input placeholder="PC-01" />
          </Form.Item>
          <Form.Item name="ipAddress" label="IP Address">
            <Input placeholder="192.168.1.101" />
          </Form.Item>
          <Form.Item name="status" label="Status">
            <Select>
              <Option value="AVAILABLE">Available</Option>
              <Option value="OCCUPIED">Occupied</Option>
              <Option value="MAINTENANCE">Maintenance</Option>
            </Select>
          </Form.Item>
          <Form.Item style={{ textAlign: 'right', marginBottom: 0 }}>
            <Space>
              <Button onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button type="primary" htmlType="submit">
                {editingComputer ? 'Update PC' : 'Save PC'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ComputerManagement;
