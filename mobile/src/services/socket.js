import { io } from 'socket.io-client';
import { API_URL, SOCKET_EVENTS } from '../utils/constants';
import { getAuthToken } from './storage';

let socket = null;

/**
 * Connect to Socket.IO server
 * @returns {Promise<object>} Socket instance
 */
export const connectSocket = async () => {
  if (socket && socket.connected) {
    return socket;
  }

  try {
    const token = await getAuthToken();
    
    socket = io(API_URL, {
      auth: {
        token,
      },
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socket.on(SOCKET_EVENTS.CONNECT, () => {
      console.log('Socket connected:', socket.id);
    });

    socket.on(SOCKET_EVENTS.DISCONNECT, (reason) => {
      console.log('Socket disconnected:', reason);
    });

    socket.on('error', (error) => {
      console.error('Socket error:', error);
    });

    return socket;
  } catch (error) {
    console.error('Socket connection error:', error);
    throw error;
  }
};

/**
 * Disconnect from Socket.IO server
 */
export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

/**
 * Get current socket instance
 * @returns {object|null} Socket instance
 */
export const getSocket = () => {
  return socket;
};

/**
 * Join event room
 * @param {string} eventId - Event ID
 */
export const joinEvent = (eventId) => {
  if (socket && socket.connected) {
    socket.emit(SOCKET_EVENTS.JOIN_EVENT, { eventId });
  }
};

/**
 * Leave event room
 * @param {string} eventId - Event ID
 */
export const leaveEvent = (eventId) => {
  if (socket && socket.connected) {
    socket.emit(SOCKET_EVENTS.LEAVE_EVENT, { eventId });
  }
};

/**
 * Send location update
 * @param {string} eventId - Event ID
 * @param {number} latitude - Latitude
 * @param {number} longitude - Longitude
 */
export const sendLocationUpdate = (eventId, latitude, longitude) => {
  if (socket && socket.connected) {
    socket.emit(SOCKET_EVENTS.LOCATION_UPDATE, {
      eventId,
      latitude,
      longitude,
    });
  }
};

/**
 * Listen for user joined event
 * @param {function} callback - Callback function
 */
export const onUserJoined = (callback) => {
  if (socket) {
    socket.on(SOCKET_EVENTS.USER_JOINED, callback);
  }
};

/**
 * Listen for user left event
 * @param {function} callback - Callback function
 */
export const onUserLeft = (callback) => {
  if (socket) {
    socket.on(SOCKET_EVENTS.USER_LEFT, callback);
  }
};

/**
 * Listen for user moved
 * @param {function} callback - Callback function
 */
export const onUserMoved = (callback) => {
  if (socket) {
    socket.on(SOCKET_EVENTS.USER_MOVED, callback);
  }
};

/**
 * Listen for new message
 * @param {function} callback - Callback function
 */
export const onNewMessage = (callback) => {
  if (socket) {
    socket.on(SOCKET_EVENTS.NEW_MESSAGE, callback);
  }
};

/**
 * Remove all listeners for an event
 * @param {string} eventName - Event name
 */
export const removeListener = (eventName) => {
  if (socket) {
    socket.off(eventName);
  }
};

/**
 * Remove all listeners
 */
export const removeAllListeners = () => {
  if (socket) {
    socket.removeAllListeners();
  }
};
