import { query } from '../../database/db.js';
import logger from '../utils/logger.js';

class PrivacyService {
  // Check if user A has blocked user B
  async isBlocked(userAId, userBId) {
    try {
      const result = await query(`
        SELECT 1 FROM user_blocks
        WHERE (blocker_id = $1 AND blocked_id = $2)
           OR (blocker_id = $2 AND blocked_id = $1)
        LIMIT 1
      `, [userAId, userBId]);

      return result.rows.length > 0;
    } catch (error) {
      logger.error('Error checking block status:', error);
      return false;
    }
  }

  // Block a user
  async blockUser(blockerId, blockedId) {
    try {
      if (blockerId === blockedId) {
        throw new Error('Cannot block yourself');
      }

      await query(`
        INSERT INTO user_blocks (blocker_id, blocked_id)
        VALUES ($1, $2)
        ON CONFLICT (blocker_id, blocked_id) DO NOTHING
      `, [blockerId, blockedId]);

      logger.info(`User ${blockerId} blocked user ${blockedId}`);
      return true;
    } catch (error) {
      logger.error('Error blocking user:', error);
      throw error;
    }
  }

  // Unblock a user
  async unblockUser(blockerId, blockedId) {
    try {
      await query(`
        DELETE FROM user_blocks
        WHERE blocker_id = $1 AND blocked_id = $2
      `, [blockerId, blockedId]);

      logger.info(`User ${blockerId} unblocked user ${blockedId}`);
      return true;
    } catch (error) {
      logger.error('Error unblocking user:', error);
      throw error;
    }
  }

  // Get list of blocked users
  async getBlockedUsers(userId) {
    try {
      const result = await query(`
        SELECT 
          u.id,
          u.username,
          u.display_name,
          ub.created_at as blocked_at
        FROM user_blocks ub
        JOIN users u ON ub.blocked_id = u.id
        WHERE ub.blocker_id = $1
        ORDER BY ub.created_at DESC
      `, [userId]);

      return result.rows.map(row => ({
        id: row.id,
        username: row.username,
        displayName: row.display_name,
        blockedAt: row.blocked_at,
      }));
    } catch (error) {
      logger.error('Error getting blocked users:', error);
      return [];
    }
  }

  // Check if user can message another user
  async canMessage(senderId, receiverId) {
    try {
      // Check if blocked
      const blocked = await this.isBlocked(senderId, receiverId);
      if (blocked) {
        return { allowed: false, reason: 'User relationship does not allow messaging' };
      }

      // Get receiver's message preferences
      const result = await query(`
        SELECT allow_messages_from FROM users WHERE id = $1
      `, [receiverId]);

      if (result.rows.length === 0) {
        return { allowed: false, reason: 'User not found' };
      }

      const preference = result.rows[0].allow_messages_from;

      if (preference === 'none') {
        return { allowed: false, reason: 'User has disabled messages' };
      }

      if (preference === 'everyone') {
        return { allowed: true };
      }

      if (preference === 'checked_in') {
        // Check if both users are checked in to the same event
        const sharedEvent = await this.areAtSameEvent(senderId, receiverId);
        if (!sharedEvent) {
          return { allowed: false, reason: 'You must be at the same event to message this user' };
        }
      }

      return { allowed: true };
    } catch (error) {
      logger.error('Error checking message permission:', error);
      return { allowed: false, reason: 'Error checking permissions' };
    }
  }

  // Check if two users are at the same event
  async areAtSameEvent(userAId, userBId) {
    try {
      const result = await query(`
        SELECT ec1.event_id
        FROM event_checkins ec1
        JOIN event_checkins ec2 ON ec1.event_id = ec2.event_id
        WHERE ec1.user_id = $1
          AND ec2.user_id = $2
          AND ec1.is_active = true
          AND ec2.is_active = true
        LIMIT 1
      `, [userAId, userBId]);

      return result.rows.length > 0;
    } catch (error) {
      logger.error('Error checking shared event:', error);
      return false;
    }
  }

  // Update user privacy settings
  async updatePrivacySettings(userId, settings) {
    try {
      const updates = [];
      const values = [userId];
      let paramCount = 2;

      if (settings.locationSharingEnabled !== undefined) {
        updates.push(`location_sharing_enabled = $${paramCount++}`);
        values.push(settings.locationSharingEnabled);
      }

      if (settings.showAge !== undefined) {
        updates.push(`show_age = $${paramCount++}`);
        values.push(settings.showAge);
      }

      if (settings.allowMessagesFrom !== undefined) {
        if (!['checked_in', 'everyone', 'none'].includes(settings.allowMessagesFrom)) {
          throw new Error('Invalid message preference');
        }
        updates.push(`allow_messages_from = $${paramCount++}`);
        values.push(settings.allowMessagesFrom);
      }

      if (updates.length === 0) {
        return true;
      }

      await query(`
        UPDATE users
        SET ${updates.join(', ')}, updated_at = NOW()
        WHERE id = $1
      `, values);

      logger.info(`Privacy settings updated for user ${userId}`);
      return true;
    } catch (error) {
      logger.error('Error updating privacy settings:', error);
      throw error;
    }
  }

  // Get user privacy settings
  async getPrivacySettings(userId) {
    try {
      const result = await query(`
        SELECT 
          location_sharing_enabled,
          show_age,
          allow_messages_from
        FROM users
        WHERE id = $1
      `, [userId]);

      if (result.rows.length === 0) {
        return null;
      }

      return {
        locationSharingEnabled: result.rows[0].location_sharing_enabled,
        showAge: result.rows[0].show_age,
        allowMessagesFrom: result.rows[0].allow_messages_from,
      };
    } catch (error) {
      logger.error('Error getting privacy settings:', error);
      return null;
    }
  }

  // Filter user data based on privacy settings
  filterUserData(user, viewerId = null) {
    const filtered = {
      id: user.id,
      username: user.username,
      displayName: user.display_name || user.displayName,
      profilePhotoUrl: user.profile_photo_url || user.profilePhotoUrl,
    };

    // Only show age if user allows it
    if (user.show_age && user.date_of_birth) {
      const age = this.calculateAge(user.date_of_birth);
      filtered.age = age;
    }

    // Don't include location unless explicitly requested and allowed
    if (user.location_sharing_enabled) {
      filtered.locationSharingEnabled = true;
    }

    return filtered;
  }

  calculateAge(dateOfBirth) {
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  }
}

export default new PrivacyService();
