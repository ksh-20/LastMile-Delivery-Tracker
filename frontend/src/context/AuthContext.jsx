import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('lastmile_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('lastmile_token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const savedToken = localStorage.getItem('lastmile_token');
      if (savedToken) {
        try {
          const res = await api.get('/auth/me');
          setUser(res.data);
          localStorage.setItem('lastmile_user', JSON.stringify(res.data));
        } catch (err) {
          console.error("Auth check failed:", err);
          logout();
        }
      }
      setLoading(false);
    };
    checkAuth();
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { access_token, user: userData } = res.data;
    localStorage.setItem('lastmile_token', access_token);
    localStorage.setItem('lastmile_user', JSON.stringify(userData));
    setToken(access_token);
    setUser(userData);
    return userData;
  };

  const register = async (payload) => {
    const res = await api.post('/auth/register', payload);
    const { access_token, user: userData } = res.data;
    localStorage.setItem('lastmile_token', access_token);
    localStorage.setItem('lastmile_user', JSON.stringify(userData));
    setToken(access_token);
    setUser(userData);
    return userData;
  };

  const logout = () => {
    localStorage.removeItem('lastmile_token');
    localStorage.removeItem('lastmile_user');
    setToken(null);
    setUser(null);
  };

  // Quick switch function for demo & evaluation ease
  const quickDemoLogin = async (role) => {
    const accounts = {
      admin: { email: 'admin@lastmile.com', pass: 'Admin@123' },
      agent: { email: 'agent.rahul@lastmile.com', pass: 'Agent@123' },
      customer: { email: 'customer.b2c@example.com', pass: 'Customer@123' },
    };
    const target = accounts[role.toLowerCase()] || accounts.admin;
    return await login(target.email, target.pass);
  };

  const value = {
    user,
    token,
    loading,
    login,
    register,
    logout,
    quickDemoLogin,
    isAdmin: user?.role === 'ADMIN',
    isAgent: user?.role === 'AGENT',
    isCustomer: user?.role === 'CUSTOMER',
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
