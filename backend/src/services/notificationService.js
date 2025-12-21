import logger from '../utils/logger.js';

class NotificationService {
  constructor() {
    this.socketIO = null;
  }

  // Initialize with Socket.IO instance
  initialize(io) {
    this.socketIO = io;
    logger.info('Notification service initialized');
  }

  // Send notification to specific user
  sendToUser(userId, event, data) {
    if (!this.socketIO) {
      logger.warn('Socket.IO not initialized');
      return;
    }

    try {
      this.socketIO.to(`user:${userId}`).emit(event, data);
      logger.debug(`Notification sent to user ${userId}:`, { event, data });
    } catch (error) {
      logger.error('Error sending notification:', error);
    }
  }

  // Send notification to all users at an event
  sendToEvent(eventId, event, data) {
    if (!this.socketIO) {
      logger.warn('Socket.IO not initialized');
      return;
    }

    try {
      this.socketIO.to(`event:${eventId}`).emit(event, data);
      logger.debug(`Notification sent to event ${eventId}:`, { event, data });
    } catch (error) {
      logger.error('Error sending event notification:', error);
    }
  }

  // Notify user of new message
  notifyNewMessage(receiverId, message) {
    this.sendToUser(receiverId, 'new_message', {
      messageId: message.id,
      senderId: message.senderId,
      senderUsername: message.senderUsername,
      content: message.content,
      eventId: message.eventId,
      timestamp: message.createdAt,
    });
  }

  // Notify event attendees of new check-in
  notifyNewCheckIn(eventId, user) {
    this.sendToEvent(eventId, 'user_checked_in', {
      userId: user.id,
      username: user.username,
      displayName: user.displayName,
      profilePhotoUrl: user.profilePhotoUrl,
      timestamp: new Date().toISOString(),
    });
  }

  // Notify event attendees of check-out
  notifyCheckOut(eventId, userId) {
    this.sendToEvent(eventId, 'user_checked_out', {
      userId,
      timestamp: new Date().toISOString(),
    });
  }

  // Notify user of location update
  notifyLocationUpdate(eventId, userId, location) {
    this.sendToEvent(eventId, 'location_update', {
      userId,
      latitude: location.latitude,
      longitude: location.longitude,
      timestamp: new Date().toISOString(),
    });
  }

  // Notify nearby users of proximity
  notifyNearbyUser(userId, nearbyUser) {
    this.sendToUser(userId, 'nearby_user', {
      userId: nearbyUser.userId,
      username: nearbyUser.username,
      displayName: nearbyUser.displayName,
      distance: nearbyUser.distanceMeters,
      timestamp: new Date().toISOString(),
    });
  }

  // Broadcast system message
  broadcastSystem(message) {
    if (!this.socketIO) return;
    
    this.socketIO.emit('system_message', {
      message,
      timestamp: new Date().toISOString(),
    });
  }

  // Send typing indicator
  notifyTyping(receiverId, senderId, isTyping) {
    this.sendToUser(receiverId, 'typing', {
      senderId,
      isTyping,
    });
  }
}

export default new NotificationService();
