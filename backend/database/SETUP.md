# Database Setup

This guide covers setting up PostgreSQL with PostGIS for the Event Social App backend.

## Prerequisites

The application requires:
- PostgreSQL 14 or higher
- PostGIS extension for geospatial queries
- Node.js 18+ (for running migrations)

## Installation

### macOS

Install PostgreSQL and PostGIS using Homebrew:

```bash
brew install postgresql@14
brew install postgis
brew services start postgresql@14
```

### Ubuntu/Debian

```bash
sudo apt-get update
sudo apt-get install postgresql-14 postgresql-14-postgis-3
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

### Windows

1. Download PostgreSQL installer from [postgresql.org](https://www.postgresql.org/download/windows/)
2. Run the installer and include PostGIS in the Stack Builder
3. Start PostgreSQL service from Services

## Database Creation

### Create Database

```bash
# Using createdb command
createdb event_social_db

# Or using psql
psql postgres -c "CREATE DATABASE event_social_db;"
```

### Enable Required Extensions

Connect to the database and enable PostGIS and uuid-ossp extensions:

```bash
psql event_social_db -c "CREATE EXTENSION IF NOT EXISTS postgis;"
psql event_social_db -c "CREATE EXTENSION IF NOT EXISTS \"uuid-ossp\";"
```

Alternatively, these extensions are automatically enabled when you run migrations (see below).

## Configuration

### Environment Variables

Create a `.env` file in the `backend` directory with your database connection string:

```bash
DATABASE_URL=postgresql://username:password@localhost:5432/event_social_db
```

Replace `username` and `password` with your PostgreSQL credentials. Default username is usually `postgres`.

### Connection String Format

```
postgresql://[user]:[password]@[host]:[port]/[database]
```

Example:
```
postgresql://postgres:mypassword@localhost:5432/event_social_db
```

## Running Migrations

Once PostgreSQL is installed and the database is created, run the migration script:

```bash
cd backend
npm run migrate
```

The migration script will:
1. Check if migrations have already been applied
2. Create all necessary tables with spatial indexing
3. Set up helper functions and views
4. Track the migration version

### Migration Output

Successful migration will show:

```
Starting database migration...
✅ Migration completed successfully!

Database schema created with:
- Users table with privacy settings
- User locations with spatial indexing
- Events table (Eventbrite integration)
- Event check-ins
- User blocks (privacy)
- Messages with auto-expiry
- Refresh tokens for JWT auth
- Audit logs
- Helper functions and views
- Schema migrations tracking table
```

## Troubleshooting

### "relation already exists" Error

If you see an error like `relation "users" already exists`, this means the database has already been migrated. This is safe to ignore.

The migration script now checks if migrations have been applied and will skip re-running them:

```
✅ Database already migrated to version v1.0.0
Skipping migration. Database is up to date.
```

### "PostGIS extension not found" Error

If you get an error about PostGIS not being available:

**macOS:**
```bash
brew install postgis
brew services restart postgresql@14
```

**Ubuntu/Debian:**
```bash
sudo apt-get install postgresql-14-postgis-3
sudo systemctl restart postgresql
```

**Windows:**
- Reinstall PostgreSQL using Stack Builder and select PostGIS
- Or download PostGIS separately from [postgis.net](https://postgis.net/windows_downloads/)

### Connection Refused

If you can't connect to PostgreSQL:

1. Verify PostgreSQL is running:
   ```bash
   # macOS
   brew services list | grep postgresql
   
   # Linux
   sudo systemctl status postgresql
   ```

2. Check PostgreSQL is listening on the correct port:
   ```bash
   psql postgres -c "SHOW port;"
   ```

3. Verify your DATABASE_URL in `.env` matches your PostgreSQL configuration

### Permission Denied

If you get permission errors:

1. Ensure your PostgreSQL user has CREATE privileges:
   ```bash
   psql postgres -c "ALTER USER your_username CREATEDB;"
   ```

2. Or create the database as a superuser:
   ```bash
   psql postgres -c "CREATE DATABASE event_social_db OWNER your_username;"
   ```

## Verifying Installation

### Check PostGIS Installation

```bash
psql event_social_db -c "SELECT PostGIS_version();"
```

Should output PostGIS version information.

### Check Tables

```bash
psql event_social_db -c "\dt"
```

Should list all created tables including:
- users
- user_locations
- events
- event_checkins
- user_blocks
- messages
- refresh_tokens
- audit_logs
- schema_migrations

### Check Spatial Capabilities

```bash
psql event_social_db -c "SELECT ST_Distance(ST_MakePoint(-73.9857, 40.7484), ST_MakePoint(-0.1276, 51.5074));"
```

Should return the distance between New York and London.

## Database Maintenance

### Backup Database

```bash
pg_dump event_social_db > backup.sql
```

### Restore Database

```bash
psql event_social_db < backup.sql
```

### Reset Database

To completely reset and re-create the database:

```bash
dropdb event_social_db
createdb event_social_db
psql event_social_db -c "CREATE EXTENSION IF NOT EXISTS postgis;"
psql event_social_db -c "CREATE EXTENSION IF NOT EXISTS \"uuid-ossp\";"
npm run migrate
```

## Next Steps

After successful database setup:

1. Configure other environment variables in `.env` (see `backend/.env.example`)
2. Start the backend server: `npm run dev`
3. Test the API: `curl http://localhost:3000/api/health`

For more information, see the main [backend README](../README.md).
