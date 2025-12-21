import Constants from 'expo-constants';

// API Configuration
export const API_URL = Constants.expoConfig?.extra?.apiUrl || 'http://localhost:3000';
export const MAPBOX_TOKEN = Constants.expoConfig?.extra?.mapboxToken;

// API Endpoints
export const ENDPOINTS = {
  AUTH: {
    LOGIN: '/api/auth/login',
    REGISTER: '/api/auth/register',
    REFRESH: '/api/auth/refresh',
    PROFILE: '/api/auth/profile',
  },
  EVENTS: {
    NEARBY: '/api/events/nearby',
    DETAILS: (id) => `/api/events/${id}`,
    CHECKIN: (id) => `/api/events/${id}/checkin`,
    CHECKOUT: (id) => `/api/events/${id}/checkout`,
  },
  USERS: {
    PROFILE: (id) => `/api/users/${id}`,
    UPDATE_PROFILE: '/api/users/profile',
    SETTINGS: '/api/users/settings',
    BLOCK: (id) => `/api/users/${id}/block`,
    UNBLOCK: (id) => `/api/users/${id}/unblock`,
  },
  MESSAGES: {
    CONVERSATIONS: '/api/messages/conversations',
    MESSAGES: (conversationId) => `/api/messages/${conversationId}`,
    SEND: '/api/messages/send',
  },
  LOCATION: {
    UPDATE: '/api/location/update',
    NEARBY_USERS: (eventId) => `/api/location/event/${eventId}/users`,
  },
};

// Socket Events
export const SOCKET_EVENTS = {
  CONNECT: 'connect',
  DISCONNECT: 'disconnect',
  JOIN_EVENT: 'joinEvent',
  LEAVE_EVENT: 'leaveEvent',
  LOCATION_UPDATE: 'locationUpdate',
  USER_JOINED: 'userJoined',
  USER_LEFT: 'userLeft',
  USER_MOVED: 'userMoved',
  NEW_MESSAGE: 'newMessage',
  TYPING: 'typing',
  STOP_TYPING: 'stopTyping',
};

// Colors
export const COLORS = {
  primary: '#6366f1',
  secondary: '#8b5cf6',
  success: '#10b981',
  danger: '#ef4444',
  warning: '#f59e0b',
  info: '#3b82f6',
  light: '#f3f4f6',
  dark: '#1f2937',
  text: '#111827',
  textSecondary: '#6b7280',
  border: '#e5e7eb',
  background: '#ffffff',
  backgroundSecondary: '#f9fafb',
  white: '#ffffff',
  black: '#000000',
};

// Location Constants
export const LOCATION_CONFIG = {
  ACCURACY: 'high',
  UPDATE_INTERVAL: 15000, // 15 seconds
  MIN_DISTANCE: 10, // 10 meters
  CHECKIN_RADIUS: 100, // 100 meters
  FUZZING_RADIUS: 50, // 50 meters for privacy
};

// UI Constants
export const UI_CONFIG = {
  ANIMATION_DURATION: 300,
  DEBOUNCE_DELAY: 500,
  AVATAR_SIZE: 40,
  MARKER_SIZE: 30,
  MAP_ZOOM: 15,
};

// Validation
export const VALIDATION = {
  MIN_PASSWORD_LENGTH: 6,
  MIN_AGE: 18,
  MAX_BIO_LENGTH: 500,
  MAX_MESSAGE_LENGTH: 1000,
};

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Unable to connect to server. Please check your internet connection.',
  UNAUTHORIZED: 'Your session has expired. Please login again.',
  LOCATION_PERMISSION: 'Location permission is required to use this feature.',
  LOCATION_UNAVAILABLE: 'Unable to get your location. Please try again.',
  GENERIC_ERROR: 'Something went wrong. Please try again.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  CHECKIN_TOO_FAR: 'You must be within 100 meters of the event to check in.',
  NOT_CHECKED_IN: 'You must be checked into an event to use this feature.',
};
