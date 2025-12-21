import dotenv from 'dotenv';

dotenv.config();

const config = {
  // Server
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT) || 3000,
  
  // Database
  database: {
    url: process.env.DATABASE_URL,
    poolMin: parseInt(process.env.DATABASE_POOL_MIN) || 2,
    poolMax: parseInt(process.env.DATABASE_POOL_MAX) || 10,
  },
  
  // Redis
  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379',
  },
  
  // JWT
  jwt: {
    secret: process.env.JWT_SECRET || 'dev-secret-change-in-production',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret',
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
  },
  
  // External APIs
  eventbrite: {
    apiToken: process.env.EVENTBRITE_API_TOKEN,
    apiUrl: 'https://www.eventbriteapi.com/v3',
  },
  
  // Location settings
  location: {
    defaultSearchRadiusMiles: parseFloat(process.env.DEFAULT_SEARCH_RADIUS_MI) || 25,
    checkinRadiusKm: parseFloat(process.env.CHECKIN_RADIUS_KM) || 20,
    nearbyUserRadiusMiles: parseFloat(process.env.NEARBY_USER_RADIUS_MI) || 1,
    fuzzMeters: parseFloat(process.env.LOCATION_FUZZ_METERS) || 75,
    eventCheckinWindowHours: parseInt(process.env.EVENT_CHECKIN_WINDOW_HOURS) || 3,
  },
  
  // Messaging
  messaging: {
    autoExpireHours: parseInt(process.env.MESSAGE_AUTO_EXPIRE_HOURS) || 24,
  },
  
  // Security
  security: {
    bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS) || 12,
    rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 900000, // 15 min
    rateLimitMaxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 5,
  },
  
  // Helper functions
  isProduction() {
    return this.env === 'production';
  },
  
  isDevelopment() {
    return this.env === 'development';
  },
};

// Validate required config
const validateConfig = () => {
  const required = [
    'DATABASE_URL',
    'JWT_SECRET',
    'JWT_REFRESH_SECRET',
  ];
  
  const missing = required.filter(key => !process.env[key]);
  
  if (missing.length > 0) {
    console.warn(`⚠️  Missing environment variables: ${missing.join(', ')}`);
    if (config.isProduction()) {
      throw new Error('Required environment variables missing in production');
    }
  }
};

validateConfig();

export default config;
