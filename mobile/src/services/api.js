import axios from 'axios';
import { API_URL, ERROR_MESSAGES } from '../utils/constants';
import { getAuthToken, removeAuthToken, removeRefreshToken, removeUserData } from './storage';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config) => {
    const token = await getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Handle 401 Unauthorized
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      // Clear auth data and redirect to login
      await removeAuthToken();
      await removeRefreshToken();
      await removeUserData();

      // Throw error to trigger logout in AuthContext
      return Promise.reject({
        ...error,
        message: ERROR_MESSAGES.UNAUTHORIZED,
        shouldLogout: true,
      });
    }

    // Handle network errors
    if (!error.response) {
      return Promise.reject({
        ...error,
        message: ERROR_MESSAGES.NETWORK_ERROR,
      });
    }

    // Handle validation errors
    if (error.response?.status === 400) {
      return Promise.reject({
        ...error,
        message: error.response.data?.message || ERROR_MESSAGES.VALIDATION_ERROR,
      });
    }

    // Handle other errors
    return Promise.reject({
      ...error,
      message: error.response?.data?.message || ERROR_MESSAGES.GENERIC_ERROR,
    });
  }
);

/**
 * GET request
 * @param {string} url - Request URL
 * @param {object} config - Axios config
 * @returns {Promise} Response data
 */
export const get = async (url, config = {}) => {
  try {
    const response = await api.get(url, config);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * POST request
 * @param {string} url - Request URL
 * @param {object} data - Request data
 * @param {object} config - Axios config
 * @returns {Promise} Response data
 */
export const post = async (url, data = {}, config = {}) => {
  try {
    const response = await api.post(url, data, config);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * PUT request
 * @param {string} url - Request URL
 * @param {object} data - Request data
 * @param {object} config - Axios config
 * @returns {Promise} Response data
 */
export const put = async (url, data = {}, config = {}) => {
  try {
    const response = await api.put(url, data, config);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * PATCH request
 * @param {string} url - Request URL
 * @param {object} data - Request data
 * @param {object} config - Axios config
 * @returns {Promise} Response data
 */
export const patch = async (url, data = {}, config = {}) => {
  try {
    const response = await api.patch(url, data, config);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * DELETE request
 * @param {string} url - Request URL
 * @param {object} config - Axios config
 * @returns {Promise} Response data
 */
export const del = async (url, config = {}) => {
  try {
    const response = await api.delete(url, config);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export default api;
