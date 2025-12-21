import jwt from 'jsonwebtoken';
import config from '../config/index.js';
import redisService from '../services/redisService.js';
import locationService from '../services/locationService.js';
import logger from '../utils/logger.js';

class SocketHandler {
  constructor(io) {
    this.io = io;
    this.setupMiddleware();
    this.setupHandlers();
  }

  // Authenticate socket connections
  setupMiddleware() {
    this.io.use(async (socket, next) => {
      try {
        const token = socket.handshake.auth.token;
        
        if (!token) {
          return next(new Error('Authentication required'));
        }

        // Verify JWT token
        const decoded = jwt.verify(token, config.jwt.secret);
        socket.userId = decoded.userId;
        
        next();
      } catch (error) {
        logger.error('Socket authentication failed:', error);
        next(new Error('Invalid token'));
      }
    });
  }

  // Setup socket event handlers
  setupHandlers() {
    this.io.on('connection', (socket) => {
      logger.info(`User connected: ${socket.userId}`);
      
      // Join user's personal room
      socket.join(`user:${socket.userId}`);
      
      // Mark user as online
      redisService.setUserOnline(socket.userId, socket.id);

      // Join event room
      socket.on('join_event', async (data) => {
        const { eventId } = data;
        socket.join(`event:${eventId}`);
        logger.debug(`User ${socket.userId} joined event ${eventId}`);
        
        // Notify others in the event
        socket.to(`event:${eventId}`).emit('user_online', {
          userId: socket.userId,
        });
      });

      // Leave event room
      socket.on('leave_event', async (data) => {
        const { eventId } = data;
        socket.leave(`event:${eventId}`);
        logger.debug(`User ${socket.userId} left event ${eventId}`);
        
        // Notify others in the event
        socket.to(`event:${eventId}`).emit('user_offline', {
          userId: socket.userId,
        });
      });

      // Real-time location update
      socket.on('update_location', async (data) => {
        try {
          const { latitude, longitude, accuracy, eventId } = data;
          
          // Update location in database
          const fuzzedLocation = await locationService.updateUserLocation(
            socket.userId,
            latitude,
            longitude,
            accuracy
          );

          // Broadcast to event room
          if (eventId) {
            socket.to(`event:${eventId}`).emit('location_update', {
              userId: socket.userId,
              latitude: fuzzedLocation.latitude,
              longitude: fuzzedLocation.longitude,
            });
          }
        } catch (error) {
          logger.error('Location update error:', error);
          socket.emit('error', { message: 'Failed to update location' });
        }
      });

      // Typing indicator
      socket.on('typing_start', (data) => {
        const { receiverId } = data;
        this.io.to(`user:${receiverId}`).emit('typing', {
          senderId: socket.userId,
          isTyping: true,
        });
      });

      socket.on('typing_stop', (data) => {
        const { receiverId } = data;
        this.io.to(`user:${receiverId}`).emit('typing', {
          senderId: socket.userId,
          isTyping: false,
        });
      });

      // Direct message (for instant delivery)
      socket.on('send_message', (data) => {
        const { receiverId, content } = data;
        this.io.to(`user:${receiverId}`).emit('new_message', {
          senderId: socket.userId,
          content,
          timestamp: new Date().toISOString(),
        });
      });

      // Ping/pong for connection health
      socket.on('ping', () => {
        socket.emit('pong');
      });

      // Handle disconnect
      socket.on('disconnect', () => {
        logger.info(`User disconnected: ${socket.userId}`);
        redisService.setUserOffline(socket.userId);
      });

      // Error handling
      socket.on('error', (error) => {
        logger.error('Socket error:', error);
      });
    });
  }

  // Broadcast to all users
  broadcast(event, data) {
    this.io.emit(event, data);
  }

  // Send to specific user
  sendToUser(userId, event, data) {
    this.io.to(`user:${userId}`).emit(event, data);
  }

  // Send to event room
  sendToEvent(eventId, event, data) {
    this.io.to(`event:${eventId}`).emit(event, data);
  }
}

export default SocketHandler;
