import { query } from '../../database/db.js';
import privacyService from '../services/privacyService.js';
import logger from '../utils/logger.js';

// Get user profile
export const getProfile = async (req, res) => {
  try {
    const { userId } = req.params;

    const result = await query(`
      SELECT 
        id, username, display_name, bio, profile_photo_url,
        date_of_birth, show_age, location_sharing_enabled,
        created_at
      FROM users
      WHERE id = $1 AND is_active = true
    `, [userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = result.rows[0];

    // Check if blocked
    if (req.user) {
      const blocked = await privacyService.isBlocked(req.user.id, userId);
      if (blocked) {
        return res.status(403).json({ error: 'Cannot view this profile' });
      }
    }

    // Filter data based on privacy settings
    const filteredUser = privacyService.filterUserData(user, req.user?.id);

    res.json(filteredUser);
  } catch (error) {
    logger.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to get profile' });
  }
};

// Update user profile
export const updateProfile = async (req, res) => {
  try {
    const { displayName, bio, profilePhotoUrl } = req.body;
    const userId = req.user.id;

    const updates = [];
    const values = [userId];
    let paramCount = 2;

    if (displayName !== undefined) {
      updates.push(`display_name = $${paramCount++}`);
      values.push(displayName);
    }

    if (bio !== undefined) {
      updates.push(`bio = $${paramCount++}`);
      values.push(bio);
    }

    if (profilePhotoUrl !== undefined) {
      updates.push(`profile_photo_url = $${paramCount++}`);
      values.push(profilePhotoUrl);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    const result = await query(`
      UPDATE users
      SET ${updates.join(', ')}, updated_at = NOW()
      WHERE id = $1
      RETURNING id, username, display_name, bio, profile_photo_url
    `, values);

    logger.info(`Profile updated for user ${userId}`);

    res.json(result.rows[0]);
  } catch (error) {
    logger.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
};

// Update privacy settings
export const updatePrivacySettings = async (req, res) => {
  try {
    const { locationSharingEnabled, showAge, allowMessagesFrom } = req.body;
    const userId = req.user.id;

    await privacyService.updatePrivacySettings(userId, {
      locationSharingEnabled,
      showAge,
      allowMessagesFrom,
    });

    const settings = await privacyService.getPrivacySettings(userId);

    logger.info(`Privacy settings updated for user ${userId}`);

    res.json(settings);
  } catch (error) {
    logger.error('Update privacy settings error:', error);
    res.status(500).json({ error: 'Failed to update settings' });
  }
};

// Block user
export const blockUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const blockerId = req.user.id;

    await privacyService.blockUser(blockerId, userId);

    res.json({ message: 'User blocked successfully' });
  } catch (error) {
    logger.error('Block user error:', error);
    res.status(500).json({ error: error.message || 'Failed to block user' });
  }
};

// Unblock user
export const unblockUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const blockerId = req.user.id;

    await privacyService.unblockUser(blockerId, userId);

    res.json({ message: 'User unblocked successfully' });
  } catch (error) {
    logger.error('Unblock user error:', error);
    res.status(500).json({ error: 'Failed to unblock user' });
  }
};

// Get blocked users
export const getBlockedUsers = async (req, res) => {
  try {
    const userId = req.user.id;
    const blockedUsers = await privacyService.getBlockedUsers(userId);

    res.json({ blockedUsers });
  } catch (error) {
    logger.error('Get blocked users error:', error);
    res.status(500).json({ error: 'Failed to get blocked users' });
  }
};

// Delete account
export const deleteAccount = async (req, res) => {
  try {
    const userId = req.user.id;

    // Soft delete - deactivate account
    await query(`
      UPDATE users
      SET is_active = false, updated_at = NOW()
      WHERE id = $1
    `, [userId]);

    logger.info(`Account deleted for user ${userId}`);

    res.json({ message: 'Account deleted successfully' });
  } catch (error) {
    logger.error('Delete account error:', error);
    res.status(500).json({ error: 'Failed to delete account' });
  }
};

export default {
  getProfile,
  updateProfile,
  updatePrivacySettings,
  blockUser,
  unblockUser,
  getBlockedUsers,
  deleteAccount,
};
