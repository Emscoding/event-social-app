import eventService from '../services/eventService.js';
import { query } from '../../database/db.js';
import logger from '../utils/logger.js';
import { paginate, formatPaginatedResponse } from '../utils/helpers.js';

// Search events
export const searchEvents = async (req, res) => {
  try {
    const { latitude, longitude, radius, startDate } = req.query;

    const events = await eventService.searchEvents(
      parseFloat(latitude),
      parseFloat(longitude),
      radius ? parseFloat(radius) : undefined,
      startDate
    );

    res.json({ events });
  } catch (error) {
    logger.error('Search events error:', error);
    res.status(500).json({ error: 'Failed to search events' });
  }
};

// Get event by ID
export const getEvent = async (req, res) => {
  try {
    const { eventId } = req.params;

    const event = await eventService.getEventById(eventId);

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Get attendee count
    const countResult = await query(`
      SELECT COUNT(*) as count
      FROM event_checkins
      WHERE event_id = $1 AND is_active = true
    `, [eventId]);

    const attendeeCount = parseInt(countResult.rows[0].count);

    res.json({
      ...event,
      attendeeCount,
    });
  } catch (error) {
    logger.error('Get event error:', error);
    res.status(500).json({ error: 'Failed to get event' });
  }
};

// Get event attendees
export const getEventAttendees = async (req, res) => {
  try {
    const { eventId } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const { limit: limitNum, offset } = paginate(page, limit);

    // Check if user is at the event (if authenticated)
    let userAtEvent = false;
    if (req.user) {
      const checkResult = await query(`
        SELECT 1 FROM event_checkins
        WHERE user_id = $1 AND event_id = $2 AND is_active = true
      `, [req.user.id, eventId]);
      userAtEvent = checkResult.rows.length > 0;
    }

    // Get total count
    const countResult = await query(`
      SELECT COUNT(*) as count
      FROM event_checkins ec
      JOIN users u ON ec.user_id = u.id
      WHERE ec.event_id = $1 AND ec.is_active = true AND u.is_active = true
    `, [eventId]);

    const total = parseInt(countResult.rows[0].count);

    // Get attendees
    const result = await query(`
      SELECT 
        u.id,
        u.username,
        u.display_name,
        u.profile_photo_url,
        ec.checked_in_at
      FROM event_checkins ec
      JOIN users u ON ec.user_id = u.id
      WHERE ec.event_id = $1
        AND ec.is_active = true
        AND u.is_active = true
        AND u.location_sharing_enabled = true
      ORDER BY ec.checked_in_at DESC
      LIMIT $2 OFFSET $3
    `, [eventId, limitNum, offset]);

    const attendees = result.rows.map(row => ({
      id: row.id,
      username: row.username,
      displayName: row.display_name,
      profilePhotoUrl: row.profile_photo_url,
      checkedInAt: row.checked_in_at,
    }));

    res.json(formatPaginatedResponse(attendees, total, page, limitNum));
  } catch (error) {
    logger.error('Get attendees error:', error);
    res.status(500).json({ error: 'Failed to get attendees' });
  }
};

// Get nearby events (for authenticated users based on their location)
export const getNearbyEvents = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get user's location
    const locationResult = await query(`
      SELECT 
        ST_Y(location::geometry) as latitude,
        ST_X(location::geometry) as longitude
      FROM user_locations
      WHERE user_id = $1
    `, [userId]);

    if (locationResult.rows.length === 0) {
      return res.status(400).json({ error: 'Location not set. Please update your location first.' });
    }

    const { latitude, longitude } = locationResult.rows[0];

    const events = await eventService.searchEvents(
      parseFloat(latitude),
      parseFloat(longitude)
    );

    res.json({ events });
  } catch (error) {
    logger.error('Get nearby events error:', error);
    res.status(500).json({ error: 'Failed to get nearby events' });
  }
};

export default {
  searchEvents,
  getEvent,
  getEventAttendees,
  getNearbyEvents,
};
