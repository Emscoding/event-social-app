import { query } from '../../database/db.js';
import logger from '../utils/logger.js';

class CleanupJobs {
  constructor() {
    this.intervals = [];
  }

  // Start all cleanup jobs
  start() {
    logger.info('Starting cleanup jobs...');

    // Clean expired messages every hour
    this.intervals.push(
      setInterval(() => this.cleanExpiredMessages(), 60 * 60 * 1000)
    );

    // Clean expired refresh tokens every 6 hours
    this.intervals.push(
      setInterval(() => this.cleanExpiredTokens(), 6 * 60 * 60 * 1000)
    );

    // Clean old audit logs every 24 hours
    this.intervals.push(
      setInterval(() => this.cleanOldAuditLogs(), 24 * 60 * 60 * 1000)
    );

    // Auto-checkout inactive users every 30 minutes
    this.intervals.push(
      setInterval(() => this.autoCheckoutInactiveUsers(), 30 * 60 * 1000)
    );

    // Run initial cleanup
    this.cleanExpiredMessages();
    this.cleanExpiredTokens();
    this.autoCheckoutInactiveUsers();

    logger.info('Cleanup jobs started');
  }

  // Stop all cleanup jobs
  stop() {
    this.intervals.forEach(interval => clearInterval(interval));
    this.intervals = [];
    logger.info('Cleanup jobs stopped');
  }

  // Delete expired messages
  async cleanExpiredMessages() {
    try {
      const result = await query(`
        DELETE FROM messages
        WHERE expires_at IS NOT NULL
          AND expires_at < NOW()
      `);

      if (result.rowCount > 0) {
        logger.info(`Cleaned ${result.rowCount} expired messages`);
      }
    } catch (error) {
      logger.error('Error cleaning expired messages:', error);
    }
  }

  // Delete expired refresh tokens
  async cleanExpiredTokens() {
    try {
      const result = await query(`
        DELETE FROM refresh_tokens
        WHERE expires_at < NOW()
          OR revoked_at < NOW() - INTERVAL '30 days'
      `);

      if (result.rowCount > 0) {
        logger.info(`Cleaned ${result.rowCount} expired tokens`);
      }
    } catch (error) {
      logger.error('Error cleaning expired tokens:', error);
    }
  }

  // Delete audit logs older than 90 days
  async cleanOldAuditLogs() {
    try {
      const result = await query(`
        DELETE FROM audit_logs
        WHERE created_at < NOW() - INTERVAL '90 days'
      `);

      if (result.rowCount > 0) {
        logger.info(`Cleaned ${result.rowCount} old audit logs`);
      }
    } catch (error) {
      logger.error('Error cleaning old audit logs:', error);
    }
  }

  // Auto-checkout users who haven't updated location in 4 hours
  async autoCheckoutInactiveUsers() {
    try {
      const result = await query(`
        UPDATE event_checkins
        SET is_active = false, checked_out_at = NOW()
        WHERE is_active = true
          AND checked_in_at < NOW() - INTERVAL '4 hours'
      `);

      if (result.rowCount > 0) {
        logger.info(`Auto-checked out ${result.rowCount} inactive users`);
      }
    } catch (error) {
      logger.error('Error auto-checking out users:', error);
    }
  }

  // Clean old cached events (older than 7 days with no check-ins)
  async cleanOldEvents() {
    try {
      const result = await query(`
        DELETE FROM events
        WHERE last_fetched < NOW() - INTERVAL '7 days'
          AND NOT EXISTS (
            SELECT 1 FROM event_checkins
            WHERE event_checkins.event_id = events.id
          )
      `);

      if (result.rowCount > 0) {
        logger.info(`Cleaned ${result.rowCount} old cached events`);
      }
    } catch (error) {
      logger.error('Error cleaning old events:', error);
    }
  }
}

export default new CleanupJobs();
