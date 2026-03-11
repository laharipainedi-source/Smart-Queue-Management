import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuthStatus = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const response = await api.get('/auth/me');
          setUser(response.data);
        } catch (error) {
          console.error('Failed to authenticate token', error);
          localStorage.removeItem('token');
        }
      }
      setLoading(false);
    };

    checkAuthStatus();
  }, []);

  const login = async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    localStorage.setItem('token', response.data.access_token);
    
    // Fetch user details
    const userResp = await api.get('/auth/me');
    setUser(userResp.data);
    return userResp.data;
  };

  const register = async (userData) => {
    await api.post('/auth/register', userData);
    // Auto login could happen here, or let them redirect to login
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    // Optional: Call logout endpoint to blacklist token
    api.post('/auth/logout').catch(console.error);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
