import { post, get } from './api';
import { ENDPOINTS } from '../utils/constants';
import {
  storeAuthToken,
  storeRefreshToken,
  storeUserData,
  getAuthToken,
  removeAuthToken,
  removeRefreshToken,
  removeUserData,
} from './storage';

/**
 * Login user
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise<object>} User data and tokens
 */
export const login = async (email, password) => {
  try {
    const response = await post(ENDPOINTS.AUTH.LOGIN, { email, password });
    
    if (response.token) {
      await storeAuthToken(response.token);
    }
    
    if (response.refreshToken) {
      await storeRefreshToken(response.refreshToken);
    }
    
    if (response.user) {
      await storeUserData(response.user);
    }
    
    return response;
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
};

/**
 * Register new user
 * @param {object} userData - User registration data
 * @returns {Promise<object>} User data and tokens
 */
export const register = async (userData) => {
  try {
    const response = await post(ENDPOINTS.AUTH.REGISTER, userData);
    
    if (response.token) {
      await storeAuthToken(response.token);
    }
    
    if (response.refreshToken) {
      await storeRefreshToken(response.refreshToken);
    }
    
    if (response.user) {
      await storeUserData(response.user);
    }
    
    return response;
  } catch (error) {
    console.error('Registration error:', error);
    throw error;
  }
};

/**
 * Logout user
 */
export const logout = async () => {
  try {
    await removeAuthToken();
    await removeRefreshToken();
    await removeUserData();
  } catch (error) {
    console.error('Logout error:', error);
  }
};

/**
 * Get current user profile
 * @returns {Promise<object>} User profile data
 */
export const getProfile = async () => {
  try {
    const response = await get(ENDPOINTS.AUTH.PROFILE);
    
    if (response.user) {
      await storeUserData(response.user);
    }
    
    return response;
  } catch (error) {
    console.error('Get profile error:', error);
    throw error;
  }
};

/**
 * Check if user is authenticated
 * @returns {Promise<boolean>} True if authenticated
 */
export const isAuthenticated = async () => {
  try {
    const token = await getAuthToken();
    return !!token;
  } catch (error) {
    return false;
  }
};

/**
 * Refresh auth token
 * @returns {Promise<object>} New tokens
 */
export const refreshAuthToken = async () => {
  try {
    const response = await post(ENDPOINTS.AUTH.REFRESH);
    
    if (response.token) {
      await storeAuthToken(response.token);
    }
    
    if (response.refreshToken) {
      await storeRefreshToken(response.refreshToken);
    }
    
    return response;
  } catch (error) {
    console.error('Token refresh error:', error);
    await logout();
    throw error;
  }
};
