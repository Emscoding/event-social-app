import { query } from '../../database/db.js';
import privacyService from '../services/privacyService.js';
import notificationService from '../services/notificationService.js';
import config from '../config/index.js';
import logger from '../utils/logger.js';
import { paginate, formatPaginatedResponse } from '../utils/helpers.js';

// Send message
export const sendMessage = async (req, res) => {
  try {
    const { receiverId, content, eventId } = req.body;
    const senderId = req.user.id;

    if (senderId === receiverId) {
      return res.status(400).json({ error: 'Cannot send message to yourself' });
    }

    // Check if can message
    const permission = await privacyService.canMessage(senderId, receiverId);
    if (!permission.allowed) {
      return res.status(403).json({ error: permission.reason });
    }

    // If no eventId provided, find shared event
    let messageEventId = eventId;
    if (!messageEventId) {
      const sharedEventResult = await query(`
        SELECT ec1.event_id
        FROM event_checkins ec1
        JOIN event_checkins ec2 ON ec1.event_id = ec2.event_id
        WHERE ec1.user_id = $1
          AND ec2.user_id = $2
          AND ec1.is_active = true
          AND ec2.is_active = true
        LIMIT 1
      `, [senderId, receiverId]);

      if (sharedEventResult.rows.length === 0) {
        return res.status(400).json({ error: 'No shared event found' });
      }

      messageEventId = sharedEventResult.rows[0].event_id;
    }

    // Calculate expiration time
    const expiresAt = new Date(
      Date.now() + config.messaging.autoExpireHours * 60 * 60 * 1000
    );

    // Create message
    const result = await query(`
      INSERT INTO messages (sender_id, receiver_id, event_id, content, expires_at)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, created_at
    `, [senderId, receiverId, messageEventId, content, expiresAt]);

    const message = result.rows[0];

    // Get sender info
    const senderResult = await query(`
      SELECT username FROM users WHERE id = $1
    `, [senderId]);

    // Notify receiver
    notificationService.notifyNewMessage(receiverId, {
      id: message.id,
      senderId,
      senderUsername: senderResult.rows[0].username,
      content,
      eventId: messageEventId,
      createdAt: message.created_at,
    });

    logger.info(`Message sent from ${senderId} to ${receiverId}`);

    res.json({
      messageId: message.id,
      sentAt: message.created_at,
      expiresAt,
    });
  } catch (error) {
    logger.error('Send message error:', error);
    res.status(500).json({ error: 'Failed to send message' });
  }
};

// Get messages (conversation with another user)
export const getMessages = async (req, res) => {
  try {
    const { userId } = req.params; // Other user ID
    const currentUserId = req.user.id;
    const { page = 1, limit = 50 } = req.query;

    const { limit: limitNum, offset } = paginate(page, limit);

    // Check if blocked
    const blocked = await privacyService.isBlocked(currentUserId, userId);
    if (blocked) {
      return res.status(403).json({ error: 'Cannot view messages' });
    }

    // Get total count
    const countResult = await query(`
      SELECT COUNT(*) as count
      FROM messages
      WHERE (
        (sender_id = $1 AND receiver_id = $2)
        OR (sender_id = $2 AND receiver_id = $1)
      )
      AND (expires_at IS NULL OR expires_at > NOW())
    `, [currentUserId, userId]);

    const total = parseInt(countResult.rows[0].count);

    // Get messages
    const result = await query(`
      SELECT 
        m.id,
        m.sender_id,
        m.receiver_id,
        m.content,
        m.is_read,
        m.created_at,
        m.expires_at,
        u.username as sender_username
      FROM messages m
      JOIN users u ON m.sender_id = u.id
      WHERE (
        (m.sender_id = $1 AND m.receiver_id = $2)
        OR (m.sender_id = $2 AND m.receiver_id = $1)
      )
      AND (m.expires_at IS NULL OR m.expires_at > NOW())
      ORDER BY m.created_at DESC
      LIMIT $3 OFFSET $4
    `, [currentUserId, userId, limitNum, offset]);

    const messages = result.rows.map(row => ({
      id: row.id,
      senderId: row.sender_id,
      receiverId: row.receiver_id,
      senderUsername: row.sender_username,
      content: row.content,
      isRead: row.is_read,
      createdAt: row.created_at,
      expiresAt: row.expires_at,
      isSentByMe: row.sender_id === currentUserId,
    }));

    // Mark messages as read
    await query(`
      UPDATE messages
      SET is_read = true
      WHERE receiver_id = $1 AND sender_id = $2 AND is_read = false
    `, [currentUserId, userId]);

    res.json(formatPaginatedResponse(messages, total, page, limitNum));
  } catch (error) {
    logger.error('Get messages error:', error);
    res.status(500).json({ error: 'Failed to get messages' });
  }
};

// Get all conversations
export const getConversations = async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await query(`
      SELECT DISTINCT ON (other_user_id)
        other_user_id,
        other_username,
        other_display_name,
        other_profile_photo,
        last_message,
        last_message_at,
        unread_count
      FROM (
        SELECT 
          CASE 
            WHEN m.sender_id = $1 THEN m.receiver_id
            ELSE m.sender_id
          END as other_user_id,
          u.username as other_username,
          u.display_name as other_display_name,
          u.profile_photo_url as other_profile_photo,
          m.content as last_message,
          m.created_at as last_message_at,
          (
            SELECT COUNT(*)
            FROM messages
            WHERE receiver_id = $1
              AND sender_id = CASE 
                WHEN m.sender_id = $1 THEN m.receiver_id
                ELSE m.sender_id
              END
              AND is_read = false
              AND (expires_at IS NULL OR expires_at > NOW())
          ) as unread_count
        FROM messages m
        JOIN users u ON u.id = CASE 
          WHEN m.sender_id = $1 THEN m.receiver_id
          ELSE m.sender_id
        END
        WHERE (m.sender_id = $1 OR m.receiver_id = $1)
          AND (m.expires_at IS NULL OR m.expires_at > NOW())
          AND u.is_active = true
        ORDER BY m.created_at DESC
      ) conversations
      ORDER BY other_user_id, last_message_at DESC
    `, [userId]);

    const conversations = result.rows.map(row => ({
      userId: row.other_user_id,
      username: row.other_username,
      displayName: row.other_display_name,
      profilePhotoUrl: row.other_profile_photo,
      lastMessage: row.last_message,
      lastMessageAt: row.last_message_at,
      unreadCount: parseInt(row.unread_count),
    }));

    res.json({ conversations });
  } catch (error) {
    logger.error('Get conversations error:', error);
    res.status(500).json({ error: 'Failed to get conversations' });
  }
};

// Delete message
export const deleteMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const userId = req.user.id;

    // Only sender can delete
    const result = await query(`
      DELETE FROM messages
      WHERE id = $1 AND sender_id = $2
      RETURNING id
    `, [messageId, userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Message not found or unauthorized' });
    }

    logger.info(`Message ${messageId} deleted by user ${userId}`);

    res.json({ message: 'Message deleted' });
  } catch (error) {
    logger.error('Delete message error:', error);
    res.status(500).json({ error: 'Failed to delete message' });
  }
};

export default {
  sendMessage,
  getMessages,
  getConversations,
  deleteMessage,
};
