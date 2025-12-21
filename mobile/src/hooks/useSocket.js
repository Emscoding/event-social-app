import { useState, useEffect, useCallback } from 'react';
import * as socketService from '../services/socket';
import { useAuth } from './useAuth';

/**
 * Hook for WebSocket connection
 * @returns {object} Socket state and methods
 */
export const useSocket = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState(null);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      connect();
    } else {
      disconnect();
    }

    return () => {
      disconnect();
    };
  }, [isAuthenticated]);

  const connect = async () => {
    try {
      await socketService.connectSocket();
      setIsConnected(true);
      setError(null);
    } catch (err) {
      setError(err.message);
      setIsConnected(false);
    }
  };

  const disconnect = () => {
    socketService.disconnectSocket();
    setIsConnected(false);
  };

  const joinEvent = useCallback((eventId) => {
    socketService.joinEvent(eventId);
  }, []);

  const leaveEvent = useCallback((eventId) => {
    socketService.leaveEvent(eventId);
  }, []);

  const sendLocationUpdate = useCallback((eventId, latitude, longitude) => {
    socketService.sendLocationUpdate(eventId, latitude, longitude);
  }, []);

  const onUserJoined = useCallback((callback) => {
    socketService.onUserJoined(callback);
  }, []);

  const onUserLeft = useCallback((callback) => {
    socketService.onUserLeft(callback);
  }, []);

  const onUserMoved = useCallback((callback) => {
    socketService.onUserMoved(callback);
  }, []);

  const onNewMessage = useCallback((callback) => {
    socketService.onNewMessage(callback);
  }, []);

  const removeListener = useCallback((eventName) => {
    socketService.removeListener(eventName);
  }, []);

  return {
    isConnected,
    error,
    connect,
    disconnect,
    joinEvent,
    leaveEvent,
    sendLocationUpdate,
    onUserJoined,
    onUserLeft,
    onUserMoved,
    onNewMessage,
    removeListener,
  };
};
