import React, { useState } from 'react';
import { Form, Input, Button, Card, Typography, Select, message, Alert, Row, Col } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined, PhoneOutlined, HomeOutlined, DesktopOutlined } from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axiosConfig';

const { Title, Text } = Typography;
const { Option } = Select;

const Register = () => {
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const navigate = useNavigate();

  const onFinish = async (values) => {
    setLoading(true);
    setErrorMessage('');
    try {
      await api.post('/auth/signup', {
        fullName: values.fullName,
        username: values.username,
        email: values.email,
        mobileNumber: values.mobileNumber,
        password: values.password,
        confirmPassword: values.confirmPassword,
        address: values.address,
        memberType: values.memberType || 'REGULAR',
        role: 'CUSTOMER'
      });

      message.success('Registration Successful! Please login.');
      navigate('/login');
    } catch (error) {
      console.error(error);
      const msg = error.response?.data?.message || 'Registration failed. Please check your details.';
      setErrorMessage(msg);
      message.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%)',
      padding: '40px 20px'
    }}>
      <Card 
        style={{ 
          width: '100%', 
          maxWidth: 600, 
          borderRadius: 16, 
          boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
          border: '1px solid rgba(255,255,255,0.1)',
          background: 'rgba(30, 41, 59, 0.85)',
          backdropFilter: 'blur(10px)'
        }}
        bodyStyle={{ padding: 40 }}
      >
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{
            width: 50,
            height: 50,
            borderRadius: 12,
            background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontSize: 26,
            marginBottom: 12,
            boxShadow: '0 8px 16px rgba(59, 130, 246, 0.4)'
          }}>
            <DesktopOutlined />
          </div>
          <Title level={3} style={{ color: '#fff', margin: 0, fontWeight: 700 }}>Create New Account</Title>
          <Text style={{ color: '#94a3b8' }}>Join Cyber Cafe Management System</Text>
        </div>

        {errorMessage && (
          <Alert message={errorMessage} type="error" showIcon style={{ marginBottom: 20 }} />
        )}

        <Form
          name="register_form"
          onFinish={onFinish}
          layout="vertical"
          size="large"
          initialValues={{ memberType: 'REGULAR' }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="fullName"
                label={<span style={{ color: '#e2e8f0' }}>Full Name</span>}
                rules={[{ required: true, message: 'Please enter your full name!' }]}
              >
                <Input prefix={<UserOutlined style={{ color: '#64748b' }} />} placeholder="John Doe" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="username"
                label={<span style={{ color: '#e2e8f0' }}>Username</span>}
                rules={[{ required: true, message: 'Please enter a username!' }]}
              >
                <Input prefix={<UserOutlined style={{ color: '#64748b' }} />} placeholder="johndoe" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="email"
                label={<span style={{ color: '#e2e8f0' }}>Email</span>}
                rules={[
                  { required: true, message: 'Please enter your email!' },
                  { type: 'email', message: 'Please enter a valid email!' }
                ]}
              >
                <Input prefix={<MailOutlined style={{ color: '#64748b' }} />} placeholder="john@example.com" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="mobileNumber"
                label={<span style={{ color: '#e2e8f0' }}>Mobile Number</span>}
                rules={[
                  { required: true, message: 'Please enter mobile number!' },
                  { pattern: /^[0-9]{10}$/, message: 'Mobile number must be 10 digits!' }
                ]}
              >
                <Input prefix={<PhoneOutlined style={{ color: '#64748b' }} />} placeholder="9876543210" maxLength={10} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="password"
                label={<span style={{ color: '#e2e8f0' }}>Password</span>}
                rules={[
                  { required: true, message: 'Please enter password!' },
                  { min: 6, message: 'Password must be at least 6 characters!' }
                ]}
              >
                <Input.Password prefix={<LockOutlined style={{ color: '#64748b' }} />} placeholder="******" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="confirmPassword"
                label={<span style={{ color: '#e2e8f0' }}>Confirm Password</span>}
                dependencies={['password']}
                rules={[
                  { required: true, message: 'Please confirm password!' },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || getFieldValue('password') === value) {
                        return Promise.resolve();
                      }
                      return Promise.reject(new Error('Passwords do not match!'));
                    },
                  }),
                ]}
              >
                <Input.Password prefix={<LockOutlined style={{ color: '#64748b' }} />} placeholder="******" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="memberType"
                label={<span style={{ color: '#e2e8f0' }}>Membership Type</span>}
              >
                <Select>
                  <Option value="REGULAR">Regular Member</Option>
                  <Option value="IRREGULAR">Irregular / Guest</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="address"
                label={<span style={{ color: '#e2e8f0' }}>Address</span>}
              >
                <Input prefix={<HomeOutlined style={{ color: '#64748b' }} />} placeholder="City / Street" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item style={{ marginTop: 12 }}>
            <Button 
              type="primary" 
              htmlType="submit" 
              loading={loading}
              block 
              style={{ 
                height: 48, 
                borderRadius: 8, 
                fontSize: 16, 
                fontWeight: 600,
                background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                border: 'none'
              }}
            >
              Complete Registration
            </Button>
          </Form.Item>

          <div style={{ textAlign: 'center', color: '#94a3b8' }}>
            Already registered?{' '}
            <Link to="/login" style={{ color: '#60a5fa', fontWeight: 600 }}>
              Sign In Here
            </Link>
          </div>
        </Form>
      </Card>
    </div>
  );
};

export default Register;
