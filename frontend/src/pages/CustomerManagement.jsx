import React, { useState, useEffect } from 'react';
import { Table, Button, Input, Space, Tag, Modal, Form, Select, InputNumber, Popconfirm, message, Card, Typography } from 'antd';
import { PlusOutlined, SearchOutlined, EditOutlined, DeleteOutlined, UserAddOutlined } from '@ant-design/icons';
import api from '../api/axiosConfig';

const { Title } = Typography;
const { Option } = Select;

const CustomerManagement = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchCustomers(pagination.current, pagination.pageSize, search);
  }, []);

  const fetchCustomers = async (page = 1, pageSize = 10, searchText = '') => {
    setLoading(true);
    try {
      const response = await api.get('/users', {
        params: {
          page: page - 1,
          size: pageSize,
          search: searchText,
          role: 'CUSTOMER'
        }
      });
      setCustomers(response.data.content || []);
      setPagination({
        current: page,
        pageSize: pageSize,
        total: response.data.totalElements || 0
      });
    } catch (error) {
      console.error(error);
      message.error('Failed to load customers list.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (value) => {
    setSearch(value);
    fetchCustomers(1, pagination.pageSize, value);
  };

  const handleTableChange = (newPagination, filters, sorter) => {
    fetchCustomers(newPagination.current, newPagination.pageSize, search);
  };

  const handleOpenAddModal = () => {
    setEditingCustomer(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (record) => {
    setEditingCustomer(record);
    form.setFieldsValue({
      fullName: record.fullName,
      username: record.username,
      email: record.email,
      mobileNumber: record.mobileNumber,
      address: record.address,
      memberType: record.memberType || 'REGULAR',
      balanceAmount: record.balanceAmount || 0,
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/users/${id}`);
      message.success('Customer deleted successfully!');
      fetchCustomers(pagination.current, pagination.pageSize, search);
    } catch (error) {
      message.error(error.response?.data?.message || 'Failed to delete customer.');
    }
  };

  const handleFormSubmit = async (values) => {
    try {
      if (editingCustomer) {
        await api.put(`/users/${editingCustomer.id}`, values);
        message.success('Customer updated successfully!');
      } else {
        await api.post('/auth/signup', {
          ...values,
          role: 'CUSTOMER'
        });
        message.success('Customer created successfully!');
      }
      setIsModalOpen(false);
      form.resetFields();
      fetchCustomers(pagination.current, pagination.pageSize, search);
    } catch (error) {
      message.error(error.response?.data?.message || 'Operation failed.');
    }
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 70 },
    { title: 'Full Name', dataIndex: 'fullName', key: 'fullName', sorter: true },
    { title: 'Username', dataIndex: 'username', key: 'username' },
    { title: 'Email', dataIndex: 'email', key: 'email' },
    { title: 'Mobile No', dataIndex: 'mobileNumber', key: 'mobileNumber' },
    { 
      title: 'Type', 
      dataIndex: 'memberType', 
      key: 'memberType',
      render: (type) => (
        <Tag color={type === 'REGULAR' ? 'green' : 'orange'}>
          {type || 'REGULAR'}
        </Tag>
      )
    },
    { 
      title: 'Balance (₹)', 
      dataIndex: 'balanceAmount', 
      key: 'balanceAmount',
      render: (val) => `₹ ${(val || 0).toFixed(2)}`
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
            title="Delete Customer"
            description="Are you sure you want to delete this customer record?"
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
    <Card style={{ borderRadius: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <Title level={3} style={{ margin: 0 }}>Customer / Member Management</Title>
        <Button type="primary" icon={<UserAddOutlined />} size="large" onClick={handleOpenAddModal}>
          Add New Customer
        </Button>
      </div>

      <div style={{ marginBottom: 16 }}>
        <Input.Search
          placeholder="Search by Customer Name or Username..."
          allowClear
          enterButton={<SearchOutlined />}
          size="large"
          onSearch={handleSearch}
          style={{ maxWidth: 400 }}
        />
      </div>

      <Table
        columns={columns}
        dataSource={customers}
        rowKey="id"
        loading={loading}
        pagination={pagination}
        onChange={handleTableChange}
        bordered
      />

      <Modal
        title={editingCustomer ? 'Edit Customer Info' : 'Add New Customer'}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleFormSubmit}>
          <Form.Item name="fullName" label="Full Name" rules={[{ required: true }]}>
            <Input placeholder="Full Name" />
          </Form.Item>
          {!editingCustomer && (
            <>
              <Form.Item name="username" label="Username" rules={[{ required: true }]}>
                <Input placeholder="Username" />
              </Form.Item>
              <Form.Item name="password" label="Password" rules={[{ required: true, min: 6 }]}>
                <Input.Password placeholder="Password" />
              </Form.Item>
            </>
          )}
          <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}>
            <Input placeholder="Email Address" />
          </Form.Item>
          <Form.Item name="mobileNumber" label="Mobile Number" rules={[{ required: true, pattern: /^[0-9]{10}$/ }]}>
            <Input placeholder="10-digit Mobile Number" maxLength={10} />
          </Form.Item>
          <Form.Item name="memberType" label="Member Type">
            <Select>
              <Option value="REGULAR">Regular Member</Option>
              <Option value="IRREGULAR">Irregular / Guest</Option>
            </Select>
          </Form.Item>
          <Form.Item name="balanceAmount" label="Balance Amount (₹)">
            <InputNumber style={{ width: '100%' }} min={0} />
          </Form.Item>
          <Form.Item name="address" label="Address">
            <Input.TextArea placeholder="Address" rows={2} />
          </Form.Item>
          <Form.Item style={{ textAlign: 'right', marginBottom: 0 }}>
            <Space>
              <Button onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button type="primary" htmlType="submit">
                {editingCustomer ? 'Update Customer' : 'Save Customer'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default CustomerManagement;
