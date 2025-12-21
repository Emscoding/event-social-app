import { createClient } from 'redis';
import config from '../config/index.js';
import logger from '../utils/logger.js';

class RedisService {
  constructor() {
    this.client = null;
    this.isConnected = false;
  }

  // Initialize Redis connection
  async connect() {
    try {
      this.client = createClient({
        url: config.redis.url,
      });

      this.client.on('error', (err) => {
        logger.error('Redis error:', err);
        this.isConnected = false;
      });

      this.client.on('connect', () => {
        logger.info('Redis connected');
        this.isConnected = true;
      });

      await this.client.connect();
      return this.client;
    } catch (error) {
      logger.error('Failed to connect to Redis:', error);
      throw error;
    }
  }

  // Disconnect from Redis
  async disconnect() {
    if (this.client) {
      await this.client.quit();
      this.isConnected = false;
      logger.info('Redis disconnected');
    }
  }

  // Set key-value with expiration
  async set(key, value, expirationSeconds = 3600) {
    try {
      if (!this.isConnected) return false;
      
      const stringValue = typeof value === 'object' ? JSON.stringify(value) : String(value);
      await this.client.setEx(key, expirationSeconds, stringValue);
      return true;
    } catch (error) {
      logger.error('Redis SET error:', error);
      return false;
    }
  }

  // Get value by key
  async get(key) {
    try {
      if (!this.isConnected) return null;
      
      const value = await this.client.get(key);
      if (!value) return null;
      
      // Try to parse as JSON
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    } catch (error) {
      logger.error('Redis GET error:', error);
      return null;
    }
  }

  // Delete key
  async del(key) {
    try {
      if (!this.isConnected) return false;
      
      await this.client.del(key);
      return true;
    } catch (error) {
      logger.error('Redis DEL error:', error);
      return false;
    }
  }

  // Check if key exists
  async exists(key) {
    try {
      if (!this.isConnected) return false;
      
      const result = await this.client.exists(key);
      return result === 1;
    } catch (error) {
      logger.error('Redis EXISTS error:', error);
      return false;
    }
  }

  // Set with no expiration
  async setPermanent(key, value) {
    try {
      if (!this.isConnected) return false;
      
      const stringValue = typeof value === 'object' ? JSON.stringify(value) : String(value);
      await this.client.set(key, stringValue);
      return true;
    } catch (error) {
      logger.error('Redis SET error:', error);
      return false;
    }
  }

  // Increment value
  async incr(key) {
    try {
      if (!this.isConnected) return null;
      
      return await this.client.incr(key);
    } catch (error) {
      logger.error('Redis INCR error:', error);
      return null;
    }
  }

  // Cache user session
  async cacheUserSession(userId, sessionData, expirationSeconds = 86400) {
    const key = `session:${userId}`;
    return await this.set(key, sessionData, expirationSeconds);
  }

  // Get user session
  async getUserSession(userId) {
    const key = `session:${userId}`;
    return await this.get(key);
  }

  // Delete user session
  async deleteUserSession(userId) {
    const key = `session:${userId}`;
    return await this.del(key);
  }

  // Cache event data
  async cacheEvent(eventId, eventData, expirationSeconds = 3600) {
    const key = `event:${eventId}`;
    return await this.set(key, eventData, expirationSeconds);
  }

  // Get cached event
  async getCachedEvent(eventId) {
    const key = `event:${eventId}`;
    return await this.get(key);
  }

  // Track online users
  async setUserOnline(userId, socketId) {
    const key = `online:${userId}`;
    return await this.set(key, socketId, 300); // 5 minutes
  }

  // Check if user is online
  async isUserOnline(userId) {
    const key = `online:${userId}`;
    return await this.exists(key);
  }

  // Remove user from online list
  async setUserOffline(userId) {
    const key = `online:${userId}`;
    return await this.del(key);
  }

  // Store active check-ins in Redis for fast access
  async addActiveCheckIn(eventId, userId) {
    const key = `checkins:${eventId}`;
    try {
      if (!this.isConnected) return false;
      
      await this.client.sAdd(key, userId);
      await this.client.expire(key, 86400); // 24 hours
      return true;
    } catch (error) {
      logger.error('Redis SADD error:', error);
      return false;
    }
  }

  // Remove check-in
  async removeActiveCheckIn(eventId, userId) {
    const key = `checkins:${eventId}`;
    try {
      if (!this.isConnected) return false;
      
      await this.client.sRem(key, userId);
      return true;
    } catch (error) {
      logger.error('Redis SREM error:', error);
      return false;
    }
  }

  // Get all checked-in users
  async getActiveCheckIns(eventId) {
    const key = `checkins:${eventId}`;
    try {
      if (!this.isConnected) return [];
      
      return await this.client.sMembers(key);
    } catch (error) {
      logger.error('Redis SMEMBERS error:', error);
      return [];
    }
  }
}

export default new RedisService();
