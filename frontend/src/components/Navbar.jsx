import React, { useContext } from 'react';
import { Layout, Button, Space, Typography, Tag, Switch } from 'antd';
import { UserOutlined, LogoutOutlined, SunOutlined, MoonOutlined, DesktopOutlined } from '@ant-design/icons';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const { Header } = Layout;
const { Text, Title } = Typography;

const Navbar = ({ collapsed, setCollapsed }) => {
  const { user, logout, isAdmin, isDarkMode, toggleTheme } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <Header style={{ 
      padding: '0 24px', 
      background: isDarkMode ? '#141414' : '#fff', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'space-between',
      borderBottom: isDarkMode ? '1px solid #303030' : '1px solid #f0f0f0',
      boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
    }}>
      <Space align="center" style={{ cursor: 'pointer' }} onClick={() => navigate(isAdmin ? '/admin/dashboard' : '/customer/dashboard')}>
        <div style={{
          width: 38,
          height: 38,
          borderRadius: 8,
          background: 'linear-gradient(135deg, #1890ff 0%, #096dd9 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
          fontSize: 20
        }}>
          <DesktopOutlined />
        </div>
        <Title level={4} style={{ margin: 0, fontWeight: 700, color: isDarkMode ? '#fff' : '#1890ff' }}>
          CYBER CAFE
        </Title>
      </Space>

      <Space size="large">
        <Space>
          <SunOutlined style={{ color: isDarkMode ? '#8c8c8c' : '#faad14' }} />
          <Switch 
            checked={isDarkMode} 
            onChange={toggleTheme} 
            checkedChildren={<MoonOutlined />} 
            unCheckedChildren={<SunOutlined />} 
          />
          <MoonOutlined style={{ color: isDarkMode ? '#1890ff' : '#8c8c8c' }} />
        </Space>

        {user && (
          <Space size="middle">
            <Tag color={isAdmin ? 'volcano' : 'blue'} style={{ fontSize: 13, padding: '4px 10px', borderRadius: 12 }}>
              {isAdmin ? 'ADMIN' : 'CUSTOMER'}
            </Tag>

            <Space style={{ cursor: 'pointer' }} onClick={() => navigate('/profile')}>
              <UserOutlined style={{ fontSize: 16 }} />
              <Text strong style={{ color: isDarkMode ? '#d9d9d9' : '#262626' }}>{user.fullName || user.username}</Text>
            </Space>

            <Button 
              type="primary" 
              danger 
              icon={<LogoutOutlined />} 
              onClick={handleLogout}
              shape="round"
            >
              Logout
            </Button>
          </Space>
        )}
      </Space>
    </Header>
  );
};

export default Navbar;
