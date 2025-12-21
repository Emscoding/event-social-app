import axios from 'axios';
import config from '../config/index.js';
import { query } from '../../database/db.js';
import logger from '../utils/logger.js';

class EventService {
  constructor() {
    this.baseURL = config.eventbrite.apiUrl || 'https://www.eventbriteapi.com/v3';
    this.token = config.eventbrite.apiToken;
  }

  // Search events from Eventbrite
  async searchEvents(latitude, longitude, radiusMiles = 25, startDate = null) {
    try {
      if (!this.token) {
        logger.warn('Eventbrite API token not configured, returning mock data');
        return this.getMockEvents(latitude, longitude);
      }

      const params = {
        'location.latitude': latitude,
        'location.longitude': longitude,
        'location.within': `${radiusMiles}mi`,
        'expand': 'venue',
        'sort_by': 'date',
      };

      if (startDate) {
        params['start_date.range_start'] = startDate;
      }

      const response = await axios.get(`${this.baseURL}/events/search/`, {
        headers: {
          'Authorization': `Bearer ${this.token}`,
        },
        params,
      });

      const events = response.data.events || [];
      
      // Cache events in database
      await this.cacheEvents(events);
      
      return events.map(this.formatEvent);
    } catch (error) {
      logger.error('Eventbrite API error:', error.message);
      
      // Fallback to cached events
      return this.getCachedEvents(latitude, longitude, radiusMiles);
    }
  }

  // Format Eventbrite event
  formatEvent(event) {
    const venue = event.venue || {};
    
    return {
      id: event.id,
      name: event.name?.text || 'Unnamed Event',
      description: event.description?.text || '',
      startTime: event.start?.utc,
      endTime: event.end?.utc,
      venueName: venue.name,
      venueAddress: venue.address?.localized_address_display,
      latitude: venue.latitude ? parseFloat(venue.latitude) : null,
      longitude: venue.longitude ? parseFloat(venue.longitude) : null,
      url: event.url,
      imageUrl: event.logo?.url,
      category: event.category?.name,
      organizerName: event.organizer?.name,
    };
  }

  // Cache events in database
  async cacheEvents(events) {
    try {
      for (const event of events) {
        const formatted = this.formatEvent(event);
        
        if (!formatted.latitude || !formatted.longitude) continue;

        await query(`
          INSERT INTO events (
            id, name, description, start_time, end_time,
            venue_name, venue_address, latitude, longitude,
            location, url, image_url, category, organizer_name,
            last_fetched
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, ST_SetSRID(ST_MakePoint($10, $11), 4326), $12, $13, $14, $15, NOW())
          ON CONFLICT (id) DO UPDATE SET
            name = EXCLUDED.name,
            description = EXCLUDED.description,
            start_time = EXCLUDED.start_time,
            end_time = EXCLUDED.end_time,
            venue_name = EXCLUDED.venue_name,
            venue_address = EXCLUDED.venue_address,
            latitude = EXCLUDED.latitude,
            longitude = EXCLUDED.longitude,
            location = EXCLUDED.location,
            url = EXCLUDED.url,
            image_url = EXCLUDED.image_url,
            category = EXCLUDED.category,
            organizer_name = EXCLUDED.organizer_name,
            last_fetched = NOW(),
            updated_at = NOW()
        `, [
          formatted.id,
          formatted.name,
          formatted.description,
          formatted.startTime,
          formatted.endTime,
          formatted.venueName,
          formatted.venueAddress,
          formatted.latitude,
          formatted.longitude,
          formatted.longitude,
          formatted.latitude,
          formatted.url,
          formatted.imageUrl,
          formatted.category,
          formatted.organizerName,
        ]);
      }
    } catch (error) {
      logger.error('Error caching events:', error);
    }
  }

  // Get cached events from database
  async getCachedEvents(latitude, longitude, radiusMiles) {
    try {
      const radiusMeters = radiusMiles * 1609.34;
      
      const result = await query(`
        SELECT 
          id, name, description, start_time, end_time,
          venue_name, venue_address, latitude, longitude,
          url, image_url, category, organizer_name
        FROM events
        WHERE ST_DWithin(
          location::geography,
          ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography,
          $3
        )
        AND start_time >= NOW()
        ORDER BY start_time
        LIMIT 50
      `, [longitude, latitude, radiusMeters]);

      return result.rows.map(row => ({
        id: row.id,
        name: row.name,
        description: row.description,
        startTime: row.start_time,
        endTime: row.end_time,
        venueName: row.venue_name,
        venueAddress: row.venue_address,
        latitude: parseFloat(row.latitude),
        longitude: parseFloat(row.longitude),
        url: row.url,
        imageUrl: row.image_url,
        category: row.category,
        organizerName: row.organizer_name,
      }));
    } catch (error) {
      logger.error('Error fetching cached events:', error);
      return [];
    }
  }

  // Get mock events for development
  getMockEvents(latitude, longitude) {
    return [
      {
        id: 'mock-event-1',
        name: 'Tech Networking Mixer',
        description: 'Connect with local tech professionals',
        startTime: new Date(Date.now() + 86400000).toISOString(),
        endTime: new Date(Date.now() + 90000000).toISOString(),
        venueName: 'Tech Hub Downtown',
        venueAddress: '123 Main St',
        latitude: latitude + 0.01,
        longitude: longitude + 0.01,
        url: 'https://example.com/event1',
        imageUrl: 'https://via.placeholder.com/400x300',
        category: 'Technology',
        organizerName: 'Tech Community',
      },
      {
        id: 'mock-event-2',
        name: 'Local Music Festival',
        description: 'Enjoy live music from local artists',
        startTime: new Date(Date.now() + 172800000).toISOString(),
        endTime: new Date(Date.now() + 194400000).toISOString(),
        venueName: 'City Park Amphitheater',
        venueAddress: '456 Park Ave',
        latitude: latitude - 0.02,
        longitude: longitude - 0.01,
        url: 'https://example.com/event2',
        imageUrl: 'https://via.placeholder.com/400x300',
        category: 'Music',
        organizerName: 'City Events',
      },
    ];
  }

  // Get event by ID
  async getEventById(eventId) {
    try {
      const result = await query(
        'SELECT * FROM events WHERE id = $1',
        [eventId]
      );
      
      if (result.rows.length === 0) {
        return null;
      }
      
      const row = result.rows[0];
      return {
        id: row.id,
        name: row.name,
        description: row.description,
        startTime: row.start_time,
        endTime: row.end_time,
        venueName: row.venue_name,
        venueAddress: row.venue_address,
        latitude: parseFloat(row.latitude),
        longitude: parseFloat(row.longitude),
        url: row.url,
        imageUrl: row.image_url,
        category: row.category,
        organizerName: row.organizer_name,
      };
    } catch (error) {
      logger.error('Error fetching event:', error);
      return null;
    }
  }
}

export default new EventService();
