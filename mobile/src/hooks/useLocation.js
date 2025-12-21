import { useState, useEffect, useCallback } from 'react';
import * as locationService from '../services/location';
import { ensureLocationPermission } from '../utils/permissions';

/**
 * Hook for location tracking
 * @returns {object} Location state and methods
 */
export const useLocation = () => {
  const [location, setLocation] = useState(null);
  const [isTracking, setIsTracking] = useState(false);
  const [error, setError] = useState(null);
  const [hasPermission, setHasPermission] = useState(false);

  // Check permission on mount
  useEffect(() => {
    checkPermission();
  }, []);

  const checkPermission = async () => {
    try {
      const status = await locationService.getLocationPermissionStatus();
      setHasPermission(status === 'granted');
    } catch (err) {
      setError(err.message);
    }
  };

  const requestPermission = async () => {
    try {
      const granted = await ensureLocationPermission();
      setHasPermission(granted);
      return granted;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  const getCurrentLocation = useCallback(async () => {
    try {
      setError(null);
      const loc = await locationService.getCurrentLocation();
      setLocation(loc);
      return loc;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  const startTracking = useCallback(async (callback) => {
    try {
      setError(null);
      setIsTracking(true);

      await locationService.startLocationTracking((loc) => {
        setLocation(loc);
        if (callback) {
          callback(loc);
        }
      });
    } catch (err) {
      setError(err.message);
      setIsTracking(false);
      throw err;
    }
  }, []);

  const stopTracking = useCallback(() => {
    locationService.stopLocationTracking();
    setIsTracking(false);
  }, []);

  return {
    location,
    isTracking,
    error,
    hasPermission,
    requestPermission,
    getCurrentLocation,
    startTracking,
    stopTracking,
  };
};
