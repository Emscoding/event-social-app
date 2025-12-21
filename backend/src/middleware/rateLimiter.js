import rateLimit from 'express-rate-limit';
import config from '../config/index.js';

// General API rate limiter
export const apiLimiter = rateLimit({
  windowMs: config.security.rateLimitWindowMs,
  max: config.security.rateLimitMaxRequests,
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Strict rate limiter for authentication endpoints
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 requests per window
  message: 'Too many authentication attempts, please try again later.',
  skipSuccessfulRequests: true, // Don't count successful requests
});

// Rate limiter for message sending
export const messageLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // 10 messages per minute
  message: 'Too many messages sent, please slow down.',
});

// Rate limiter for location updates
export const locationLimiter = rateLimit({
  windowMs: 10 * 1000, // 10 seconds
  max: 1, // 1 update per 10 seconds
  message: 'Location updates too frequent.',
});

// Rate limiter for event searches
export const searchLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30, // 30 searches per minute
  message: 'Too many search requests.',
});

export default {
  apiLimiter,
  authLimiter,
  messageLimiter,
  locationLimiter,
  searchLimiter,
};
