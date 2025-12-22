import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pool, { query } from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MIGRATION_VERSION = 'v1.0.0';

async function migrate() {
  try {
    console.log('Starting database migration...');
    
    // Check if migration has already been applied
    try {
      const result = await query(
        'SELECT version FROM schema_migrations WHERE version = $1',
        [MIGRATION_VERSION]
      );
      
      if (result.rows.length > 0) {
        console.log('✅ Database already migrated to version', MIGRATION_VERSION);
        console.log('Skipping migration. Database is up to date.');
        process.exit(0);
      }
    } catch (error) {
      // If schema_migrations table doesn't exist yet, that's okay - continue with migration
      console.log('No migration tracking found. Proceeding with initial migration...');
    }
    
    // Read schema file
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    // Execute schema
    await query(schema);
    
    // Record migration
    await query(
      'INSERT INTO schema_migrations (version) VALUES ($1) ON CONFLICT (version) DO NOTHING',
      [MIGRATION_VERSION]
    );
    
    console.log('✅ Migration completed successfully!');
    console.log('\nDatabase schema created with:');
    console.log('- Users table with privacy settings');
    console.log('- User locations with spatial indexing');
    console.log('- Events table (Eventbrite integration)');
    console.log('- Event check-ins');
    console.log('- User blocks (privacy)');
    console.log('- Messages with auto-expiry');
    console.log('- Refresh tokens for JWT auth');
    console.log('- Audit logs');
    console.log('- Helper functions and views');
    console.log('- Schema migrations tracking table');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    console.error(error);
    process.exit(1);
  }
}

migrate();
