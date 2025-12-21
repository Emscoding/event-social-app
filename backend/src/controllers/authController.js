import bcrypt from 'bcryptjs';
import { query } from '../../database/db.js';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../middleware/auth.js';
import { isAdult } from '../utils/helpers.js';
import config from '../config/index.js';
import logger from '../utils/logger.js';

// Register new user
export const register = async (req, res) => {
  try {
    const { email, password, username, dateOfBirth, displayName } = req.body;

    // Validate age
    if (!isAdult(dateOfBirth)) {
      return res.status(400).json({ error: 'You must be 18 or older to register' });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, config.security.bcryptRounds);

    // Create user
    const result = await query(`
      INSERT INTO users (email, password_hash, username, date_of_birth, display_name)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, email, username, display_name, created_at
    `, [email, passwordHash, username, dateOfBirth, displayName || username]);

    const user = result.rows[0];

    // Generate tokens
    const accessToken = generateAccessToken(user.id);
    const refreshToken = generateRefreshToken(user.id);

    // Store refresh token
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days
    await query(`
      INSERT INTO refresh_tokens (user_id, token, expires_at)
      VALUES ($1, $2, $3)
    `, [user.id, refreshToken, expiresAt]);

    logger.info(`New user registered: ${user.username}`);

    res.status(201).json({
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        displayName: user.display_name,
      },
      accessToken,
      refreshToken,
    });
  } catch (error) {
    logger.error('Registration error:', error);
    
    if (error.code === '23505') { // Unique violation
      return res.status(409).json({ error: 'Email or username already exists' });
    }
    
    res.status(500).json({ error: 'Registration failed' });
  }
};

// Login
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const result = await query(`
      SELECT id, email, username, password_hash, display_name, is_active
      FROM users
      WHERE email = $1
    `, [email]);

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = result.rows[0];

    if (!user.is_active) {
      return res.status(401).json({ error: 'Account is disabled' });
    }

    // Verify password
    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate tokens
    const accessToken = generateAccessToken(user.id);
    const refreshToken = generateRefreshToken(user.id);

    // Store refresh token
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    await query(`
      INSERT INTO refresh_tokens (user_id, token, expires_at)
      VALUES ($1, $2, $3)
    `, [user.id, refreshToken, expiresAt]);

    // Update last seen
    await query('UPDATE users SET last_seen = NOW() WHERE id = $1', [user.id]);

    logger.info(`User logged in: ${user.username}`);

    res.json({
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        displayName: user.display_name,
      },
      accessToken,
      refreshToken,
    });
  } catch (error) {
    logger.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
};

// Refresh access token
export const refreshAccessToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ error: 'Refresh token required' });
    }

    // Verify refresh token
    let decoded;
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch (error) {
      return res.status(401).json({ error: 'Invalid refresh token' });
    }

    // Check if token exists and not revoked
    const result = await query(`
      SELECT user_id, expires_at
      FROM refresh_tokens
      WHERE token = $1 AND revoked_at IS NULL
    `, [refreshToken]);

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Refresh token not found or revoked' });
    }

    const tokenData = result.rows[0];

    if (new Date(tokenData.expires_at) < new Date()) {
      return res.status(401).json({ error: 'Refresh token expired' });
    }

    // Generate new access token
    const accessToken = generateAccessToken(decoded.userId);

    res.json({ accessToken });
  } catch (error) {
    logger.error('Token refresh error:', error);
    res.status(500).json({ error: 'Failed to refresh token' });
  }
};

// Logout
export const logout = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (refreshToken) {
      // Revoke refresh token
      await query(`
        UPDATE refresh_tokens
        SET revoked_at = NOW()
        WHERE token = $1
      `, [refreshToken]);
    }

    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    logger.error('Logout error:', error);
    res.status(500).json({ error: 'Logout failed' });
  }
};

// Get current user
export const getCurrentUser = async (req, res) => {
  try {
    const result = await query(`
      SELECT 
        id, email, username, display_name, bio, profile_photo_url,
        date_of_birth, show_age, location_sharing_enabled,
        allow_messages_from, created_at
      FROM users
      WHERE id = $1
    `, [req.user.id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = result.rows[0];

    res.json({
      id: user.id,
      email: user.email,
      username: user.username,
      displayName: user.display_name,
      bio: user.bio,
      profilePhotoUrl: user.profile_photo_url,
      dateOfBirth: user.date_of_birth,
      showAge: user.show_age,
      locationSharingEnabled: user.location_sharing_enabled,
      allowMessagesFrom: user.allow_messages_from,
      createdAt: user.created_at,
    });
  } catch (error) {
    logger.error('Get current user error:', error);
    res.status(500).json({ error: 'Failed to get user' });
  }
};

export default {
  register,
  login,
  refreshAccessToken,
  logout,
  getCurrentUser,
};
