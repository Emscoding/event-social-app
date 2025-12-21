import { query } from '../../database/db.js';
import locationService from '../services/locationService.js';
import redisService from '../services/redisService.js';
import notificationService from '../services/notificationService.js';
import { isEventCheckInWindow } from '../utils/helpers.js';
import logger from '../utils/logger.js';

// Check in to event
export const checkIn = async (req, res) => {
  try {
    const { eventId } = req.params;
    const { latitude, longitude } = req.body;
    const userId = req.user.id;

    // Get event details
    const eventResult = await query(`
      SELECT start_time, name FROM events WHERE id = $1
    `, [eventId]);

    if (eventResult.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const event = eventResult.rows[0];

    // Check if within check-in time window
    if (!isEventCheckInWindow(event.start_time)) {
      return res.status(400).json({ 
        error: 'Event check-in not available yet. You can check in up to 3 hours before the event starts.' 
      });
    }

    // Update user location first
    await locationService.updateUserLocation(userId, latitude, longitude);

    // Validate user is near the event
    try {
      await locationService.validateCheckInLocation(userId, eventId);
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }

    // Check if already checked in
    const existingCheckIn = await query(`
      SELECT id FROM event_checkins
      WHERE user_id = $1 AND event_id = $2 AND is_active = true
    `, [userId, eventId]);

    if (existingCheckIn.rows.length > 0) {
      return res.status(400).json({ error: 'Already checked in to this event' });
    }

    // Create check-in
    const checkInResult = await query(`
      INSERT INTO event_checkins (
        user_id, event_id, checkin_location
      )
      VALUES (
        $1, $2, ST_SetSRID(ST_MakePoint($3, $4), 4326)
      )
      RETURNING id, checked_in_at
    `, [userId, eventId, longitude, latitude]);

    const checkIn = checkInResult.rows[0];

    // Add to Redis for fast access
    await redisService.addActiveCheckIn(eventId, userId);

    // Get user info for notification
    const userResult = await query(`
      SELECT username, display_name, profile_photo_url
      FROM users WHERE id = $1
    `, [userId]);

    const user = userResult.rows[0];

    // Notify other attendees
    notificationService.notifyNewCheckIn(eventId, {
      id: userId,
      username: user.username,
      displayName: user.display_name,
      profilePhotoUrl: user.profile_photo_url,
    });

    logger.info(`User ${userId} checked in to event ${eventId}`);

    res.json({
      checkInId: checkIn.id,
      eventId,
      eventName: event.name,
      checkedInAt: checkIn.checked_in_at,
    });
  } catch (error) {
    logger.error('Check-in error:', error);
    res.status(500).json({ error: 'Failed to check in' });
  }
};

// Check out from event
export const checkOut = async (req, res) => {
  try {
    const { eventId } = req.params;
    const userId = req.user.id;

    const result = await query(`
      UPDATE event_checkins
      SET is_active = false, checked_out_at = NOW()
      WHERE user_id = $1 AND event_id = $2 AND is_active = true
      RETURNING id
    `, [userId, eventId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'No active check-in found' });
    }

    // Remove from Redis
    await redisService.removeActiveCheckIn(eventId, userId);

    // Notify other attendees
    notificationService.notifyCheckOut(eventId, userId);

    logger.info(`User ${userId} checked out from event ${eventId}`);

    res.json({ message: 'Checked out successfully' });
  } catch (error) {
    logger.error('Check-out error:', error);
    res.status(500).json({ error: 'Failed to check out' });
  }
};

// Get user's active check-ins
export const getMyCheckIns = async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await query(`
      SELECT 
        ec.id,
        ec.event_id,
        e.name as event_name,
        e.venue_name,
        e.start_time,
        ec.checked_in_at
      FROM event_checkins ec
      JOIN events e ON ec.event_id = e.id
      WHERE ec.user_id = $1 AND ec.is_active = true
      ORDER BY ec.checked_in_at DESC
    `, [userId]);

    const checkIns = result.rows.map(row => ({
      id: row.id,
      eventId: row.event_id,
      eventName: row.event_name,
      venueName: row.venue_name,
      eventStartTime: row.start_time,
      checkedInAt: row.checked_in_at,
    }));

    res.json({ checkIns });
  } catch (error) {
    logger.error('Get check-ins error:', error);
    res.status(500).json({ error: 'Failed to get check-ins' });
  }
};

// Get nearby users at current event
export const getNearbyUsers = async (req, res) => {
  try {
    const { eventId } = req.params;
    const userId = req.user.id;

    // Verify user is checked in to this event
    const checkInResult = await query(`
      SELECT 1 FROM event_checkins
      WHERE user_id = $1 AND event_id = $2 AND is_active = true
    `, [userId, eventId]);

    if (checkInResult.rows.length === 0) {
      return res.status(403).json({ error: 'You must be checked in to this event' });
    }

    // Get nearby users
    const nearbyUsers = await locationService.getNearbyUsersAtEvent(userId, eventId);

    res.json({ nearbyUsers });
  } catch (error) {
    logger.error('Get nearby users error:', error);
    res.status(500).json({ error: 'Failed to get nearby users' });
  }
};

// Update location while checked in
export const updateLocation = async (req, res) => {
  try {
    const { latitude, longitude, accuracy } = req.body;
    const userId = req.user.id;

    const fuzzedLocation = await locationService.updateUserLocation(
      userId,
      latitude,
      longitude,
      accuracy
    );

    // Get user's active check-ins
    const checkIns = await query(`
      SELECT event_id FROM event_checkins
      WHERE user_id = $1 AND is_active = true
    `, [userId]);

    // Notify each event of location update
    for (const checkIn of checkIns.rows) {
      notificationService.notifyLocationUpdate(
        checkIn.event_id,
        userId,
        fuzzedLocation
      );
    }

    logger.debug(`Location updated for user ${userId}`);

    res.json({
      message: 'Location updated',
      location: fuzzedLocation,
    });
  } catch (error) {
    logger.error('Update location error:', error);
    res.status(500).json({ error: 'Failed to update location' });
  }
};

export default {
  checkIn,
  checkOut,
  getMyCheckIns,
  getNearbyUsers,
  updateLocation,
};
