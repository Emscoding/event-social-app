import * as Location from 'expo-location';
import { LOCATION_CONFIG } from '../utils/constants';
import { ensureLocationPermission } from '../utils/permissions';

let locationSubscription = null;

/**
 * Get current location
 * @returns {Promise<object>} Location coordinates
 */
export const getCurrentLocation = async () => {
  try {
    const hasPermission = await ensureLocationPermission();
    
    if (!hasPermission) {
      throw new Error('Location permission denied');
    }

    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });

    return {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      accuracy: location.coords.accuracy,
      timestamp: location.timestamp,
    };
  } catch (error) {
    console.error('Error getting current location:', error);
    throw error;
  }
};

/**
 * Start watching location
 * @param {function} callback - Callback function with location data
 * @returns {Promise<object>} Location subscription
 */
export const startLocationTracking = async (callback) => {
  try {
    const hasPermission = await ensureLocationPermission();
    
    if (!hasPermission) {
      throw new Error('Location permission denied');
    }

    // Stop existing subscription
    if (locationSubscription) {
      locationSubscription.remove();
    }

    locationSubscription = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        timeInterval: LOCATION_CONFIG.UPDATE_INTERVAL,
        distanceInterval: LOCATION_CONFIG.MIN_DISTANCE,
      },
      (location) => {
        callback({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          accuracy: location.coords.accuracy,
          timestamp: location.timestamp,
        });
      }
    );

    return locationSubscription;
  } catch (error) {
    console.error('Error starting location tracking:', error);
    throw error;
  }
};

/**
 * Stop watching location
 */
export const stopLocationTracking = () => {
  if (locationSubscription) {
    locationSubscription.remove();
    locationSubscription = null;
  }
};

/**
 * Calculate distance between two coordinates
 * @param {object} location1 - First location { latitude, longitude }
 * @param {object} location2 - Second location { latitude, longitude }
 * @returns {number} Distance in meters
 */
export const getDistance = (location1, location2) => {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = (location1.latitude * Math.PI) / 180;
  const φ2 = (location2.latitude * Math.PI) / 180;
  const Δφ = ((location2.latitude - location1.latitude) * Math.PI) / 180;
  const Δλ = ((location2.longitude - location1.longitude) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
};

/**
 * Check if location is within radius
 * @param {object} userLocation - User location { latitude, longitude }
 * @param {object} targetLocation - Target location { latitude, longitude }
 * @param {number} radius - Radius in meters
 * @returns {boolean} True if within radius
 */
export const isWithinRadius = (userLocation, targetLocation, radius) => {
  const distance = getDistance(userLocation, targetLocation);
  return distance <= radius;
};

/**
 * Get location permission status
 * @returns {Promise<string>} Permission status
 */
export const getLocationPermissionStatus = async () => {
  try {
    const { status } = await Location.getForegroundPermissionsAsync();
    return status;
  } catch (error) {
    console.error('Error getting location permission status:', error);
    return 'undetermined';
  }
};
