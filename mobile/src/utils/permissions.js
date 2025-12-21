import * as Location from 'expo-location';
import { Alert } from 'react-native';
import { ERROR_MESSAGES } from './constants';

/**
 * Request foreground location permission
 * @returns {Promise<boolean>} True if permission granted
 */
export const requestLocationPermission = async () => {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    return status === 'granted';
  } catch (error) {
    console.error('Error requesting location permission:', error);
    return false;
  }
};

/**
 * Request background location permission
 * @returns {Promise<boolean>} True if permission granted
 */
export const requestBackgroundLocationPermission = async () => {
  try {
    const { status } = await Location.requestBackgroundPermissionsAsync();
    return status === 'granted';
  } catch (error) {
    console.error('Error requesting background location permission:', error);
    return false;
  }
};

/**
 * Check if location permission is granted
 * @returns {Promise<boolean>} True if permission granted
 */
export const checkLocationPermission = async () => {
  try {
    const { status } = await Location.getForegroundPermissionsAsync();
    return status === 'granted';
  } catch (error) {
    console.error('Error checking location permission:', error);
    return false;
  }
};

/**
 * Show alert for location permission denied
 */
export const showLocationPermissionAlert = () => {
  Alert.alert(
    'Location Permission Required',
    ERROR_MESSAGES.LOCATION_PERMISSION,
    [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Open Settings', onPress: () => Location.openSettings?.() },
    ]
  );
};

/**
 * Request location permission with user-friendly prompts
 * @param {boolean} background - Whether to request background permission
 * @returns {Promise<boolean>} True if permission granted
 */
export const ensureLocationPermission = async (background = false) => {
  const hasPermission = await checkLocationPermission();
  
  if (hasPermission) {
    if (background) {
      return await requestBackgroundLocationPermission();
    }
    return true;
  }
  
  const granted = await requestLocationPermission();
  
  if (!granted) {
    showLocationPermissionAlert();
    return false;
  }
  
  if (background) {
    return await requestBackgroundLocationPermission();
  }
  
  return true;
};
