import { query } from '../../database/db.js';
import { fuzzLocation, calculateDistance, isValidCoordinates } from '../utils/helpers.js';
import config from '../config/index.js';
import logger from '../utils/logger.js';

class LocationService {
  // Update user location
  async updateUserLocation(userId, latitude, longitude, accuracy = null) {
    try {
      if (!isValidCoordinates(latitude, longitude)) {
        throw new Error('Invalid coordinates');
      }

      // Generate fuzzed location for privacy
      const fuzzed = fuzzLocation(latitude, longitude, config.location.fuzzMeters);

      await query(`
        INSERT INTO user_locations (user_id, location, fuzzed_location, accuracy_meters)
        VALUES (
          $1,
          ST_SetSRID(ST_MakePoint($2, $3), 4326),
          ST_SetSRID(ST_MakePoint($4, $5), 4326),
          $6
        )
        ON CONFLICT (user_id) DO UPDATE SET
          location = EXCLUDED.location,
          fuzzed_location = EXCLUDED.fuzzed_location,
          accuracy_meters = EXCLUDED.accuracy_meters,
          updated_at = NOW()
      `, [userId, longitude, latitude, fuzzed.longitude, fuzzed.latitude, accuracy]);

      logger.info(`Location updated for user ${userId}`);
      
      return {
        latitude: fuzzed.latitude,
        longitude: fuzzed.longitude,
      };
    } catch (error) {
      logger.error('Error updating location:', error);
      throw error;
    }
  }

  // Get user location (fuzzed)
  async getUserLocation(userId) {
    try {
      const result = await query(`
        SELECT 
          ST_Y(fuzzed_location::geometry) as latitude,
          ST_X(fuzzed_location::geometry) as longitude,
          updated_at
        FROM user_locations
        WHERE user_id = $1
      `, [userId]);

      if (result.rows.length === 0) {
        return null;
      }

      return {
        latitude: parseFloat(result.rows[0].latitude),
        longitude: parseFloat(result.rows[0].longitude),
        updatedAt: result.rows[0].updated_at,
      };
    } catch (error) {
      logger.error('Error getting location:', error);
      return null;
    }
  }

  // Check if user is within radius of event
  async isUserNearEvent(userId, eventId, radiusKm = null) {
    try {
      const radius = radiusKm || config.location.checkinRadiusKm;
      const radiusMeters = radius * 1000;

      const result = await query(`
        SELECT 
          ST_DWithin(
            ul.location::geography,
            e.location::geography,
            $3
          ) as is_near
        FROM user_locations ul
        CROSS JOIN events e
        WHERE ul.user_id = $1
          AND e.id = $2
      `, [userId, eventId, radiusMeters]);

      return result.rows.length > 0 && result.rows[0].is_near;
    } catch (error) {
      logger.error('Error checking proximity:', error);
      return false;
    }
  }

  // Get nearby users at event
  async getNearbyUsersAtEvent(userId, eventId, radiusMiles = null) {
    try {
      const radius = radiusMiles || config.location.nearbyUserRadiusMiles;

      const result = await query(`
        SELECT * FROM get_nearby_users_at_event($1, $2, $3)
      `, [userId, eventId, radius * 1609.34]); // Convert miles to meters

      return result.rows.map(row => ({
        userId: row.user_id,
        username: row.username,
        displayName: row.display_name,
        distanceMeters: parseFloat(row.distance_meters),
        latitude: row.fuzzed_location ? parseFloat(row.fuzzed_location.coordinates[1]) : null,
        longitude: row.fuzzed_location ? parseFloat(row.fuzzed_location.coordinates[0]) : null,
      }));
    } catch (error) {
      logger.error('Error getting nearby users:', error);
      return [];
    }
  }

  // Calculate distance between two coordinates
  calculateDistance(lat1, lon1, lat2, lon2, unit = 'km') {
    return calculateDistance(lat1, lon1, lat2, lon2, unit);
  }

  // Validate check-in location
  async validateCheckInLocation(userId, eventId) {
    try {
      const isNear = await this.isUserNearEvent(userId, eventId);
      
      if (!isNear) {
        throw new Error('You must be within 20km of the event to check in');
      }

      return true;
    } catch (error) {
      logger.error('Check-in validation failed:', error);
      throw error;
    }
  }

  // Get all active user locations for map display
  async getActiveUserLocations(eventId) {
    try {
      const result = await query(`
        SELECT 
          u.id,
          u.username,
          u.display_name,
          u.profile_photo_url,
          ST_Y(ul.fuzzed_location::geometry) as latitude,
          ST_X(ul.fuzzed_location::geometry) as longitude
        FROM event_checkins ec
        JOIN users u ON ec.user_id = u.id
        JOIN user_locations ul ON u.id = ul.user_id
        WHERE ec.event_id = $1
          AND ec.is_active = true
          AND u.is_active = true
          AND u.location_sharing_enabled = true
      `, [eventId]);

      return result.rows.map(row => ({
        userId: row.id,
        username: row.username,
        displayName: row.display_name,
        profilePhotoUrl: row.profile_photo_url,
        latitude: parseFloat(row.latitude),
        longitude: parseFloat(row.longitude),
      }));
    } catch (error) {
      logger.error('Error getting active locations:', error);
      return [];
    }
  }
}

export default new LocationService();
