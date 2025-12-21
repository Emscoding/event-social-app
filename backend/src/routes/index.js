import express from 'express';
import { verifyToken, optionalAuth } from '../middleware/auth.js';
import * as authController from '../controllers/authController.js';
import * as userController from '../controllers/userController.js';
import * as eventController from '../controllers/eventController.js';
import * as checkinController from '../controllers/checkinController.js';
import * as messageController from '../controllers/messageController.js';
import * as validation from '../middleware/validation.js';
import { authLimiter, messageLimiter, locationLimiter, searchLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// Health check
router.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Auth routes
router.post('/auth/register', authLimiter, validation.validateRegistration, authController.register);
router.post('/auth/login', authLimiter, validation.validateLogin, authController.login);
router.post('/auth/refresh', authController.refreshAccessToken);
router.post('/auth/logout', authController.logout);
router.get('/auth/me', verifyToken, authController.getCurrentUser);

// User routes
router.get('/users/:userId', optionalAuth, userController.getProfile);
router.put('/users/profile', verifyToken, validation.validateProfileUpdate, userController.updateProfile);
router.put('/users/privacy', verifyToken, userController.updatePrivacySettings);
router.post('/users/:userId/block', verifyToken, validation.validateUUIDParam('userId'), userController.blockUser);
router.delete('/users/:userId/block', verifyToken, validation.validateUUIDParam('userId'), userController.unblockUser);
router.get('/users/blocked/list', verifyToken, userController.getBlockedUsers);
router.delete('/users/account', verifyToken, userController.deleteAccount);

// Event routes
router.get('/events/search', searchLimiter, validation.validateEventSearch, eventController.searchEvents);
router.get('/events/nearby', verifyToken, eventController.getNearbyEvents);
router.get('/events/:eventId', optionalAuth, eventController.getEvent);
router.get('/events/:eventId/attendees', optionalAuth, validation.validatePagination, eventController.getEventAttendees);

// Check-in routes
router.post('/checkins/:eventId', verifyToken, validation.validateCheckIn, checkinController.checkIn);
router.delete('/checkins/:eventId', verifyToken, checkinController.checkOut);
router.get('/checkins/my', verifyToken, checkinController.getMyCheckIns);
router.get('/checkins/:eventId/nearby', verifyToken, checkinController.getNearbyUsers);
router.put('/checkins/location', verifyToken, locationLimiter, validation.validateLocation, checkinController.updateLocation);

// Message routes
router.post('/messages', verifyToken, messageLimiter, validation.validateMessage, messageController.sendMessage);
router.get('/messages/conversations', verifyToken, messageController.getConversations);
router.get('/messages/:userId', verifyToken, validation.validateUUIDParam('userId'), validation.validatePagination, messageController.getMessages);
router.delete('/messages/:messageId', verifyToken, validation.validateUUIDParam('messageId'), messageController.deleteMessage);

// 404 handler
router.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

export default router;
