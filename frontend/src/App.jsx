import React, { useContext, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider, theme, Layout } from 'antd';
import { AuthContext, AuthProvider } from './context/AuthContext';

import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import CustomerDashboard from './pages/CustomerDashboard';
import CustomerManagement from './pages/CustomerManagement';
import ComputerManagement from './pages/ComputerManagement';
import BookingManagement from './pages/BookingManagement';
import BillingManagement from './pages/BillingManagement';
import ServiceManagement from './pages/ServiceManagement';
import UserManagement from './pages/UserManagement';
import CustomerProfile from './pages/CustomerProfile';
import Reports from './pages/Reports';

const { Content } = Layout;

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { token, user, isAdmin } = useContext(AuthContext);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && !isAdmin) {
    return <Navigate to="/customer/dashboard" replace />;
  }

  return children;
};

const MainLayout = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const { isDarkMode } = useContext(AuthContext);

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Navbar collapsed={collapsed} setCollapsed={setCollapsed} />
      <Layout>
        <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
        <Content style={{ 
          margin: 24, 
          padding: 0, 
          minHeight: 280, 
          background: isDarkMode ? '#141414' : '#f5f5f5' 
        }}>
          {children}
        </Content>
      </Layout>
    </Layout>
  );
};

const AppRoutes = () => {
  const { isDarkMode } = useContext(AuthContext);

  return (
    <ConfigProvider
      theme={{
        algorithm: isDarkMode ? theme.darkAlgorithm : theme.defaultAlgorithm,
        token: {
          colorPrimary: '#1890ff',
          fontFamily: "'Inter', sans-serif",
          borderRadius: 8,
        },
      }}
    >
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Admin Routes */}
          <Route path="/admin/dashboard" element={<ProtectedRoute adminOnly><MainLayout><AdminDashboard /></MainLayout></ProtectedRoute>} />
          <Route path="/admin/customers" element={<ProtectedRoute adminOnly><MainLayout><CustomerManagement /></MainLayout></ProtectedRoute>} />
          <Route path="/admin/computers" element={<ProtectedRoute adminOnly><MainLayout><ComputerManagement /></MainLayout></ProtectedRoute>} />
          <Route path="/admin/bookings" element={<ProtectedRoute adminOnly><MainLayout><BookingManagement /></MainLayout></ProtectedRoute>} />
          <Route path="/admin/billing" element={<ProtectedRoute adminOnly><MainLayout><BillingManagement /></MainLayout></ProtectedRoute>} />
          <Route path="/admin/services" element={<ProtectedRoute adminOnly><MainLayout><ServiceManagement /></MainLayout></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute adminOnly><MainLayout><UserManagement /></MainLayout></ProtectedRoute>} />
          <Route path="/admin/reports" element={<ProtectedRoute adminOnly><MainLayout><Reports /></MainLayout></ProtectedRoute>} />

          {/* Customer Routes */}
          <Route path="/customer/dashboard" element={<ProtectedRoute><MainLayout><CustomerDashboard /></MainLayout></ProtectedRoute>} />
          <Route path="/customer/bookings" element={<ProtectedRoute><MainLayout><BookingManagement /></MainLayout></ProtectedRoute>} />
          <Route path="/customer/bills" element={<ProtectedRoute><MainLayout><BillingManagement /></MainLayout></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><MainLayout><CustomerProfile /></MainLayout></ProtectedRoute>} />

          {/* Default Redirect */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </ConfigProvider>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;
