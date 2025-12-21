import crypto from 'crypto';

// Calculate distance between two points (Haversine formula)
export const calculateDistance = (lat1, lon1, lat2, lon2, unit = 'km') => {
  const R = unit === 'km' ? 6371 : 3959; // Earth's radius in km or miles
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
    Math.cos(toRadians(lat2)) *
    Math.sin(dLon / 2) *
    Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const toRadians = (degrees) => degrees * (Math.PI / 180);

// Fuzz location for privacy (add random offset)
export const fuzzLocation = (lat, lon, metersOffset = 75) => {
  // Convert meters to degrees (approximate)
  const latOffset = (metersOffset / 111320) * (Math.random() - 0.5) * 2;
  const lonOffset = (metersOffset / (111320 * Math.cos(toRadians(lat)))) * (Math.random() - 0.5) * 2;
  
  return {
    latitude: lat + latOffset,
    longitude: lon + lonOffset,
  };
};

// Validate coordinates
export const isValidCoordinates = (lat, lon) => {
  return (
    typeof lat === 'number' &&
    typeof lon === 'number' &&
    lat >= -90 &&
    lat <= 90 &&
    lon >= -180 &&
    lon <= 180
  );
};

// Format date to ISO string
export const formatDate = (date) => {
  return new Date(date).toISOString();
};

// Calculate age from date of birth
export const calculateAge = (dateOfBirth) => {
  const today = new Date();
  const birthDate = new Date(dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
};

// Validate age (18+)
export const isAdult = (dateOfBirth) => {
  return calculateAge(dateOfBirth) >= 18;
};

// Generate random token
export const generateToken = (length = 32) => {
  return crypto.randomBytes(length).toString('hex');
};

// Sanitize user input
export const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  
  return input
    .trim()
    .replace(/[<>]/g, '') // Remove potential HTML tags
    .slice(0, 10000); // Max length
};

// Paginate results
export const paginate = (page = 1, limit = 20) => {
  const pageNum = Math.max(1, parseInt(page));
  const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
  const offset = (pageNum - 1) * limitNum;
  
  return {
    limit: limitNum,
    offset,
    page: pageNum,
  };
};

// Format pagination response
export const formatPaginatedResponse = (data, total, page, limit) => {
  const totalPages = Math.ceil(total / limit);
  
  return {
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    },
  };
};

// Check if event is within check-in time window
export const isEventCheckInWindow = (eventStartTime, windowHours = 3) => {
  const now = new Date();
  const eventStart = new Date(eventStartTime);
  const hoursUntilEvent = (eventStart - now) / (1000 * 60 * 60);
  
  // Can check in up to windowHours before event
  return hoursUntilEvent <= windowHours && hoursUntilEvent >= -24;
};

// Miles to meters conversion
export const milesToMeters = (miles) => miles * 1609.34;

// Kilometers to meters conversion
export const kilometersToMeters = (km) => km * 1000;

// Format error response
export const formatError = (message, statusCode = 500, details = null) => {
  return {
    error: {
      message,
      statusCode,
      ...(details && { details }),
    },
  };
};

// Format success response
export const formatSuccess = (data, message = null) => {
  return {
    success: true,
    ...(message && { message }),
    ...(data && { data }),
  };
};

// Sleep helper for testing
export const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export default {
  calculateDistance,
  fuzzLocation,
  isValidCoordinates,
  formatDate,
  calculateAge,
  isAdult,
  generateToken,
  sanitizeInput,
  paginate,
  formatPaginatedResponse,
  isEventCheckInWindow,
  milesToMeters,
  kilometersToMeters,
  formatError,
  formatSuccess,
  sleep,
};
