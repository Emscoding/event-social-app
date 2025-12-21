import api from './api';

export const login = async (email, password) => {
  const response = await api.post('/auth/login', { email, password });
  if (response.data.success && response.data.data.user.role === 'admin') {
    localStorage.setItem('adminToken', response.data.data.token);
    localStorage.setItem('adminUser', JSON.stringify(response.data.data.user));
    return response.data;
  }
  throw new Error('Not authorized as admin');
};

export const logout = () => {
  localStorage.removeItem('adminToken');
  localStorage.removeItem('adminUser');
};

export const isAuthenticated = () => {
  return !!localStorage.getItem('adminToken');
};

export const getUser = () => {
  const userStr = localStorage.getItem('adminUser');
  return userStr ? JSON.parse(userStr) : null;
};
