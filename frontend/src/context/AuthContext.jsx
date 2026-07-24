import React, { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [isDarkMode, setIsDarkMode] = useState(localStorage.getItem('theme') === 'dark');

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
    }
  }, [token]);

  const login = (data) => {
    localStorage.setItem('token', data.token);
    const userInfo = {
      id: data.id,
      username: data.username,
      email: data.email,
      fullName: data.fullName,
      mobileNumber: data.mobileNumber,
      roles: data.roles,
    };
    localStorage.setItem('user', JSON.stringify(userInfo));
    setToken(data.token);
    setUser(userInfo);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken('');
    setUser(null);
  };

  const toggleTheme = () => {
    const nextTheme = !isDarkMode;
    setIsDarkMode(nextTheme);
    localStorage.setItem('theme', nextTheme ? 'dark' : 'light');
  };

  const isAdmin = user && user.roles && user.roles.includes('ADMIN');

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isAdmin, isDarkMode, toggleTheme }}>
      {children}
    </AuthContext.Provider>
  );
};
