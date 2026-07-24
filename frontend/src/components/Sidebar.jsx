import React, { useContext } from 'react';
import { Layout, Menu } from 'antd';
import {
  DashboardOutlined,
  UserOutlined,
  DesktopOutlined,
  CalendarOutlined,
  DollarOutlined,
  SettingOutlined,
  LineChartOutlined,
  TeamOutlined,
  IdcardOutlined,
  FileTextOutlined
} from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const { Sider } = Layout;

const Sidebar = ({ collapsed, setCollapsed }) => {
  const { isAdmin, isDarkMode } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const adminMenuItems = [
    { key: '/admin/dashboard', icon: <DashboardOutlined />, label: 'Dashboard' },
    { key: '/admin/customers', icon: <TeamOutlined />, label: 'Customers' },
    { key: '/admin/computers', icon: <DesktopOutlined />, label: 'Computers' },
    { key: '/admin/bookings', icon: <CalendarOutlined />, label: 'Bookings' },
    { key: '/admin/billing', icon: <DollarOutlined />, label: 'Billing' },
    { key: '/admin/services', icon: <SettingOutlined />, label: 'Services & Pricing' },
    { key: '/admin/users', icon: <UserOutlined />, label: 'User Management' },
    { key: '/admin/reports', icon: <LineChartOutlined />, label: 'Reports & Analytics' },
    { key: '/profile', icon: <IdcardOutlined />, label: 'My Profile' },
  ];

  const customerMenuItems = [
    { key: '/customer/dashboard', icon: <DashboardOutlined />, label: 'Dashboard' },
    { key: '/customer/bookings', icon: <CalendarOutlined />, label: 'Book Computer' },
    { key: '/customer/bills', icon: <FileTextOutlined />, label: 'My Bills' },
    { key: '/profile', icon: <IdcardOutlined />, label: 'My Profile' },
  ];

  const menuItems = isAdmin ? adminMenuItems : customerMenuItems;

  return (
    <Sider 
      collapsible 
      collapsed={collapsed} 
      onCollapse={(value) => setCollapsed(value)}
      theme={isDarkMode ? 'dark' : 'light'}
      width={240}
      style={{
        boxShadow: '2px 0 8px rgba(0,0,0,0.05)',
        borderRight: isDarkMode ? '1px solid #303030' : '1px solid #f0f0f0'
      }}
    >
      <Menu
        theme={isDarkMode ? 'dark' : 'light'}
        mode="inline"
        selectedKeys={[location.pathname]}
        onClick={({ key }) => navigate(key)}
        items={menuItems}
        style={{ fontSize: 14, paddingTop: 12 }}
      />
    </Sider>
  );
};

export default Sidebar;
