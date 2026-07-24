import React, { useState, useEffect, useContext } from 'react';
import { Card, Form, Input, Button, Typography, Row, Col, Tag, message, Divider, Spin } from 'antd';
import { UserOutlined, PhoneOutlined, MailOutlined, HomeOutlined, LockOutlined, IdcardOutlined } from '@ant-design/icons';
import api from '../api/axiosConfig';
import { AuthContext } from '../context/AuthContext';

const { Title, Text } = Typography;

const CustomerProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();
  const { user } = useContext(AuthContext);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await api.get('/users/me');
      setProfile(response.data);
      form.setFieldsValue({
        fullName: response.data.fullName,
        email: response.data.email,
        mobileNumber: response.data.mobileNumber,
        address: response.data.address
      });
    } catch (error) {
      console.error(error);
      message.error('Failed to load profile.');
    } finally {
      setLoading(false);
    }
  };

  const onFinish = async (values) => {
    setSaving(true);
    try {
      await api.put('/users/me', values);
      message.success('Profile updated successfully!');
      fetchProfile();
    } catch (error) {
      message.error('Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: 80 }}><Spin size="large" tip="Loading Profile..." /></div>;
  }

  return (
    <Row gutter={[24, 24]}>
      <Col xs={24} md={8}>
        <Card style={{ borderRadius: 16, textAlign: 'center' }}>
          <div style={{
            width: 90,
            height: 90,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #1890ff 0%, #096dd9 100%)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontSize: 42,
            marginBottom: 16
          }}>
            <UserOutlined />
          </div>
          <Title level={3} style={{ margin: 0 }}>{profile?.fullName}</Title>
          <Text type="secondary">@{profile?.username}</Text>

          <div style={{ marginTop: 16 }}>
            <Tag color={profile?.role === 'ADMIN' ? 'volcano' : 'blue'} style={{ fontSize: 14, padding: '4px 12px' }}>
              {profile?.role}
            </Tag>
            {profile?.role === 'CUSTOMER' && (
              <Tag color="green" style={{ fontSize: 14, padding: '4px 12px' }}>
                {profile?.memberType || 'REGULAR'}
              </Tag>
            )}
          </div>

          <Divider style={{ margin: '20px 0' }} />

          <div style={{ textAlign: 'left' }}>
            <p><MailOutlined /> <strong>Email:</strong> {profile?.email}</p>
            <p><PhoneOutlined /> <strong>Mobile:</strong> {profile?.mobileNumber}</p>
            <p><HomeOutlined /> <strong>Address:</strong> {profile?.address || 'Not specified'}</p>
            {profile?.role === 'CUSTOMER' && (
              <p><IdcardOutlined /> <strong>Deposit Balance:</strong> ₹ {(profile?.balanceAmount || 0).toFixed(2)}</p>
            )}
          </div>
        </Card>
      </Col>

      <Col xs={24} md={16}>
        <Card title="Edit Personal Information" style={{ borderRadius: 16 }}>
          <Form form={form} layout="vertical" onFinish={onFinish}>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item name="fullName" label="Full Name" rules={[{ required: true }]}>
                  <Input prefix={<UserOutlined />} />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="email" label="Email Address">
                  <Input prefix={<MailOutlined />} disabled />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item name="mobileNumber" label="Mobile Number" rules={[{ required: true, pattern: /^[0-9]{10}$/ }]}>
                  <Input prefix={<PhoneOutlined />} maxLength={10} />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="password" label="New Password (optional)">
                  <Input.Password prefix={<LockOutlined />} placeholder="Leave blank to keep unchanged" />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item name="address" label="Home / Office Address">
              <Input.TextArea rows={3} prefix={<HomeOutlined />} />
            </Form.Item>

            <Form.Item style={{ textAlign: 'right', marginBottom: 0 }}>
              <Button type="primary" htmlType="submit" size="large" loading={saving}>
                Update Profile Info
              </Button>
            </Form.Item>
          </Form>
        </Card>
      </Col>
    </Row>
  );
};

export default CustomerProfile;
