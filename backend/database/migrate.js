import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pool, { query } from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function migrate() {
  try {
    console.log('Starting database migration...');
    
    // Read schema file
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    // Execute schema
    await query(schema);
    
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
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    console.error(error);
    process.exit(1);
  }
}

migrate();
