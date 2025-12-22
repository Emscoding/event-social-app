-- Complete Database Schema for Event Social App

-- Enable PostGIS extension for location features
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Schema migrations tracking table
CREATE TABLE IF NOT EXISTS schema_migrations (
    id SERIAL PRIMARY KEY,
    version VARCHAR(50) UNIQUE NOT NULL,
    applied_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Users table with profile and privacy settings
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    display_name VARCHAR(100),
    date_of_birth DATE NOT NULL,
    bio TEXT,
    profile_photo_url TEXT,
    
    -- Privacy settings
    location_sharing_enabled BOOLEAN DEFAULT true,
    show_age BOOLEAN DEFAULT false,
    allow_messages_from VARCHAR(20) DEFAULT 'checked_in', -- 'checked_in', 'everyone', 'none'
    
    -- Account status
    is_verified BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    last_seen TIMESTAMP WITH TIME ZONE,
    
    -- Metadata
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- User locations (current location, fuzzed for privacy)
CREATE TABLE IF NOT EXISTS user_locations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    location GEOGRAPHY(POINT, 4326) NOT NULL,
    fuzzed_location GEOGRAPHY(POINT, 4326) NOT NULL, -- Slightly randomized location
    accuracy_meters NUMERIC(10, 2),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(user_id)
);

-- Create spatial index for efficient location queries
CREATE INDEX idx_user_locations_location ON user_locations USING GIST(location);
CREATE INDEX idx_user_locations_fuzzed ON user_locations USING GIST(fuzzed_location);

-- Events table (cached from Eventbrite)
CREATE TABLE IF NOT EXISTS events (
    id VARCHAR(100) PRIMARY KEY, -- Eventbrite event ID
    name VARCHAR(500) NOT NULL,
    description TEXT,
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE,
    venue_name VARCHAR(255),
    venue_address TEXT,
    location GEOGRAPHY(POINT, 4326),
    latitude NUMERIC(10, 7),
    longitude NUMERIC(10, 7),
    url TEXT,
    image_url TEXT,
    category VARCHAR(100),
    organizer_name VARCHAR(255),
    
    -- Metadata
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_fetched TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create spatial index for events
CREATE INDEX idx_events_location ON events USING GIST(location);
CREATE INDEX idx_events_start_time ON events(start_time);

-- Event check-ins
CREATE TABLE IF NOT EXISTS event_checkins (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    event_id VARCHAR(100) REFERENCES events(id) ON DELETE CASCADE,
    checkin_location GEOGRAPHY(POINT, 4326) NOT NULL,
    checked_in_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    checked_out_at TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true,
    
    UNIQUE(user_id, event_id, checked_in_at)
);

-- Indexes for check-ins
CREATE INDEX idx_checkins_user ON event_checkins(user_id);
CREATE INDEX idx_checkins_event ON event_checkins(event_id);
CREATE INDEX idx_checkins_active ON event_checkins(is_active) WHERE is_active = true;
CREATE INDEX idx_checkins_time ON event_checkins(checked_in_at);

-- User relationships (blocking)
CREATE TABLE IF NOT EXISTS user_blocks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    blocker_id UUID REFERENCES users(id) ON DELETE CASCADE,
    blocked_id UUID REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(blocker_id, blocked_id),
    CHECK (blocker_id != blocked_id)
);

-- Indexes for blocks
CREATE INDEX idx_blocks_blocker ON user_blocks(blocker_id);
CREATE INDEX idx_blocks_blocked ON user_blocks(blocked_id);

-- Messages between users at same event
CREATE TABLE IF NOT EXISTS messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sender_id UUID REFERENCES users(id) ON DELETE CASCADE,
    receiver_id UUID REFERENCES users(id) ON DELETE CASCADE,
    event_id VARCHAR(100) REFERENCES events(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    is_read BOOLEAN DEFAULT false,
    expires_at TIMESTAMP WITH TIME ZONE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CHECK (sender_id != receiver_id)
);

-- Indexes for messages
CREATE INDEX idx_messages_sender ON messages(sender_id);
CREATE INDEX idx_messages_receiver ON messages(receiver_id);
CREATE INDEX idx_messages_event ON messages(event_id);
CREATE INDEX idx_messages_created ON messages(created_at);
CREATE INDEX idx_messages_expires ON messages(expires_at) WHERE expires_at IS NOT NULL;

-- Refresh tokens for JWT auth
CREATE TABLE IF NOT EXISTS refresh_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(500) UNIQUE NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    revoked_at TIMESTAMP WITH TIME ZONE
);

-- Indexes for refresh tokens
CREATE INDEX idx_refresh_tokens_user ON refresh_tokens(user_id);
CREATE INDEX idx_refresh_tokens_expires ON refresh_tokens(expires_at);

-- Audit log for important actions
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50),
    entity_id VARCHAR(100),
    details JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Index for audit logs
CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_created ON audit_logs(created_at);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_events_updated_at BEFORE UPDATE ON events
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- View: Active check-ins with user and event details
CREATE VIEW active_checkins_view AS
SELECT 
    ec.id,
    ec.user_id,
    ec.event_id,
    u.username,
    u.display_name,
    u.profile_photo_url,
    e.name AS event_name,
    e.start_time AS event_start,
    ec.checked_in_at,
    ul.fuzzed_location AS user_location
FROM event_checkins ec
JOIN users u ON ec.user_id = u.id
JOIN events e ON ec.event_id = e.id
LEFT JOIN user_locations ul ON ec.user_id = ul.user_id
WHERE ec.is_active = true
    AND u.is_active = true
    AND u.location_sharing_enabled = true;

-- Sample function: Get nearby users at event
CREATE OR REPLACE FUNCTION get_nearby_users_at_event(
    p_user_id UUID,
    p_event_id VARCHAR,
    p_radius_meters NUMERIC DEFAULT 1609.34 -- 1 mile in meters
)
RETURNS TABLE (
    user_id UUID,
    username VARCHAR,
    display_name VARCHAR,
    distance_meters NUMERIC,
    fuzzed_location GEOGRAPHY
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        u.id,
        u.username,
        u.display_name,
        ST_Distance(ul1.fuzzed_location, ul2.fuzzed_location)::NUMERIC AS distance_meters,
        ul2.fuzzed_location
    FROM users u
    JOIN event_checkins ec ON u.id = ec.user_id
    JOIN user_locations ul2 ON u.id = ul2.user_id
    CROSS JOIN user_locations ul1
    WHERE ec.event_id = p_event_id
        AND ec.is_active = true
        AND u.is_active = true
        AND u.location_sharing_enabled = true
        AND u.id != p_user_id
        AND ul1.user_id = p_user_id
        AND ST_DWithin(ul1.fuzzed_location, ul2.fuzzed_location, p_radius_meters)
        -- Exclude blocked users
        AND NOT EXISTS (
            SELECT 1 FROM user_blocks 
            WHERE (blocker_id = p_user_id AND blocked_id = u.id)
                OR (blocker_id = u.id AND blocked_id = p_user_id)
        )
    ORDER BY distance_meters;
END;
$$ LANGUAGE plpgsql;
