-- Capital Factory Platform Database Schema
-- Migration: 001_initial_schema.sql
-- Description: Complete database structure for mentor-mentee matching platform

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Custom types
CREATE TYPE user_role AS ENUM ('mentor', 'mentee', 'staff', 'admin');
CREATE TYPE user_status AS ENUM ('active', 'inactive', 'pending', 'suspended');
CREATE TYPE match_status AS ENUM ('pending', 'accepted', 'declined', 'expired');
CREATE TYPE booking_status AS ENUM ('pending', 'confirmed', 'completed', 'cancelled', 'no_show');
CREATE TYPE booking_type AS ENUM ('one_time', 'recurring', 'emergency');
CREATE TYPE reputation_type AS ENUM ('booking_completion', 'mentor_rating', 'mentee_rating', 'platform_behavior', 'ai_feedback');
CREATE TYPE availability_type AS ENUM ('weekly_recurring', 'specific_date', 'date_range');
CREATE TYPE notification_type AS ENUM ('booking_request', 'booking_confirmed', 'booking_reminder', 'match_found', 'reputation_update');

-- Users table (extends Supabase auth.users)
CREATE TABLE users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    role user_role NOT NULL DEFAULT 'mentee',
    status user_status NOT NULL DEFAULT 'pending',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_active_at TIMESTAMPTZ,
    onboarded_at TIMESTAMPTZ,
    deactivated_at TIMESTAMPTZ
);

-- User profiles with rich data for AI matching
CREATE TABLE profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    display_name TEXT,
    bio TEXT,
    avatar_url TEXT,
    phone_number TEXT,
    linkedin_url TEXT,
    company TEXT,
    job_title TEXT,
    experience_years INTEGER,
    location_city TEXT,
    location_state TEXT,
    location_country TEXT DEFAULT 'US',
    timezone TEXT NOT NULL DEFAULT 'America/Chicago',
    -- Mentor-specific fields
    mentor_years_experience INTEGER,
    mentor_max_mentees INTEGER DEFAULT 5,
    mentor_rate_per_hour DECIMAL(10,2),
    mentor_is_premium BOOLEAN DEFAULT FALSE,
    mentor_min_reputation_required INTEGER DEFAULT 0,
    -- Mentee-specific fields
    mentee_career_stage TEXT,
    mentee_goals TEXT[],
    mentee_budget_max DECIMAL(10,2),
    -- AI matching data
    skills TEXT[],
    interests TEXT[],
    industries TEXT[],
    learning_objectives TEXT[],
    communication_style TEXT,
    preferred_meeting_type TEXT[], -- ['video', 'phone', 'in_person', 'chat']
    languages TEXT[] DEFAULT ARRAY['English'],
    -- Profile completion and verification
    profile_completion_score INTEGER DEFAULT 0,
    is_verified BOOLEAN DEFAULT FALSE,
    verification_date TIMESTAMPTZ,
    -- Preferences
    email_notifications BOOLEAN DEFAULT TRUE,
    sms_notifications BOOLEAN DEFAULT FALSE,
    marketing_emails BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id)
);

-- Tags system for skills, interests, and industries with AI confidence
CREATE TABLE tags (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT UNIQUE NOT NULL,
    category TEXT NOT NULL, -- 'skill', 'interest', 'industry', 'goal'
    description TEXT,
    ai_confidence_score DECIMAL(3,2) DEFAULT 1.0, -- 0.00 to 1.00
    usage_count INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Profile tags junction table with AI confidence
CREATE TABLE profile_tags (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    tag_id UUID NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    proficiency_level INTEGER CHECK (proficiency_level >= 1 AND proficiency_level <= 5),
    ai_confidence DECIMAL(3,2) DEFAULT 1.0,
    user_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(profile_id, tag_id)
);

-- Reputation system with historical tracking
CREATE TABLE reputation_scores (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    current_score INTEGER NOT NULL DEFAULT 100,
    total_interactions INTEGER DEFAULT 0,
    completed_bookings INTEGER DEFAULT 0,
    cancelled_bookings INTEGER DEFAULT 0,
    no_show_count INTEGER DEFAULT 0,
    average_rating DECIMAL(3,2) DEFAULT 0.00,
    total_ratings INTEGER DEFAULT 0,
    mentor_rating_sum INTEGER DEFAULT 0,
    mentee_rating_sum INTEGER DEFAULT 0,
    streak_current INTEGER DEFAULT 0,
    streak_longest INTEGER DEFAULT 0,
    last_rating_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id)
);

-- Reputation history for audit trail
CREATE TABLE reputation_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    score_change INTEGER NOT NULL,
    previous_score INTEGER NOT NULL,
    new_score INTEGER NOT NULL,
    reason reputation_type NOT NULL,
    reference_id UUID, -- booking_id, match_id, etc.
    notes TEXT,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- AI matching system
CREATE TABLE matches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    mentor_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    mentee_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    ai_score DECIMAL(5,2) NOT NULL, -- 0.00 to 100.00
    match_explanation JSONB, -- AI explanation of why they match
    skill_alignment_score DECIMAL(3,2),
    goal_alignment_score DECIMAL(3,2),
    availability_overlap_score DECIMAL(3,2),
    communication_compatibility_score DECIMAL(3,2),
    status match_status NOT NULL DEFAULT 'pending',
    mentor_response_at TIMESTAMPTZ,
    mentee_response_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '72 hours'),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(mentor_id, mentee_id)
);

-- Availability management
CREATE TABLE availability (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type availability_type NOT NULL,
    -- For weekly recurring
    day_of_week INTEGER CHECK (day_of_week >= 0 AND day_of_week <= 6), -- 0 = Sunday
    start_time TIME,
    end_time TIME,
    -- For specific dates
    start_datetime TIMESTAMPTZ,
    end_datetime TIMESTAMPTZ,
    -- Common fields
    timezone TEXT NOT NULL DEFAULT 'America/Chicago',
    is_available BOOLEAN NOT NULL DEFAULT TRUE,
    max_bookings_per_slot INTEGER DEFAULT 1,
    buffer_time_minutes INTEGER DEFAULT 15,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Booking system
CREATE TABLE bookings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    mentor_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    mentee_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    match_id UUID REFERENCES matches(id),
    title TEXT NOT NULL,
    description TEXT,
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ NOT NULL,
    timezone TEXT NOT NULL DEFAULT 'America/Chicago',
    meeting_type TEXT NOT NULL DEFAULT 'video', -- 'video', 'phone', 'in_person', 'chat'
    meeting_url TEXT,
    meeting_location TEXT,
    status booking_status NOT NULL DEFAULT 'pending',
    type booking_type NOT NULL DEFAULT 'one_time',
    -- Recurring booking fields
    parent_booking_id UUID REFERENCES bookings(id),
    recurrence_pattern TEXT, -- JSON string for complex patterns
    recurrence_end_date DATE,
    -- Cost and payment
    hourly_rate DECIMAL(10,2),
    total_cost DECIMAL(10,2),
    payment_status TEXT DEFAULT 'pending', -- 'pending', 'paid', 'refunded'
    payment_id TEXT,
    -- Confirmation and reminders
    mentor_confirmed_at TIMESTAMPTZ,
    mentee_confirmed_at TIMESTAMPTZ,
    reminder_sent_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    cancelled_at TIMESTAMPTZ,
    cancellation_reason TEXT,
    cancelled_by UUID REFERENCES users(id),
    -- Ratings and feedback
    mentor_rating INTEGER CHECK (mentor_rating >= 1 AND mentor_rating <= 5),
    mentee_rating INTEGER CHECK (mentee_rating >= 1 AND mentee_rating <= 5),
    mentor_feedback TEXT,
    mentee_feedback TEXT,
    mentor_feedback_at TIMESTAMPTZ,
    mentee_feedback_at TIMESTAMPTZ,
    -- Admin fields
    admin_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Notifications system
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type notification_type NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    data JSONB, -- Additional structured data
    read_at TIMESTAMPTZ,
    email_sent_at TIMESTAMPTZ,
    sms_sent_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Admin analytics tables
CREATE TABLE user_analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    sessions_count INTEGER DEFAULT 0,
    time_spent_minutes INTEGER DEFAULT 0,
    bookings_created INTEGER DEFAULT 0,
    bookings_completed INTEGER DEFAULT 0,
    matches_received INTEGER DEFAULT 0,
    matches_accepted INTEGER DEFAULT 0,
    profile_views INTEGER DEFAULT 0,
    revenue_generated DECIMAL(10,2) DEFAULT 0.00,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, date)
);

CREATE TABLE platform_analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    date DATE NOT NULL UNIQUE,
    total_users INTEGER DEFAULT 0,
    active_users INTEGER DEFAULT 0,
    new_signups INTEGER DEFAULT 0,
    new_mentors INTEGER DEFAULT 0,
    new_mentees INTEGER DEFAULT 0,
    total_matches INTEGER DEFAULT 0,
    successful_matches INTEGER DEFAULT 0,
    total_bookings INTEGER DEFAULT 0,
    completed_bookings INTEGER DEFAULT 0,
    cancelled_bookings INTEGER DEFAULT 0,
    no_show_bookings INTEGER DEFAULT 0,
    total_revenue DECIMAL(10,2) DEFAULT 0.00,
    average_session_duration_minutes INTEGER DEFAULT 0,
    platform_uptime_percentage DECIMAL(5,2) DEFAULT 100.00,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Audit log for sensitive operations
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    action TEXT NOT NULL,
    table_name TEXT NOT NULL,
    record_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Performance indexes
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_status ON users(status);
CREATE INDEX idx_users_created_at ON users(created_at);
CREATE INDEX idx_users_last_active ON users(last_active_at);

CREATE INDEX idx_profiles_user_id ON profiles(user_id);
CREATE INDEX idx_profiles_location ON profiles(location_city, location_state);
CREATE INDEX idx_profiles_skills ON profiles USING GIN(skills);
CREATE INDEX idx_profiles_interests ON profiles USING GIN(interests);
CREATE INDEX idx_profiles_industries ON profiles USING GIN(industries);
CREATE INDEX idx_profiles_mentor_premium ON profiles(mentor_is_premium) WHERE mentor_is_premium = TRUE;

CREATE INDEX idx_tags_category ON tags(category);
CREATE INDEX idx_tags_name ON tags(name);
CREATE INDEX idx_profile_tags_profile_id ON profile_tags(profile_id);
CREATE INDEX idx_profile_tags_tag_id ON profile_tags(tag_id);

CREATE INDEX idx_reputation_scores_user_id ON reputation_scores(user_id);
CREATE INDEX idx_reputation_scores_current_score ON reputation_scores(current_score);
CREATE INDEX idx_reputation_history_user_id ON reputation_history(user_id);
CREATE INDEX idx_reputation_history_created_at ON reputation_history(created_at);

CREATE INDEX idx_matches_mentor_id ON matches(mentor_id);
CREATE INDEX idx_matches_mentee_id ON matches(mentee_id);
CREATE INDEX idx_matches_status ON matches(status);
CREATE INDEX idx_matches_ai_score ON matches(ai_score DESC);
CREATE INDEX idx_matches_expires_at ON matches(expires_at);

CREATE INDEX idx_availability_user_id ON availability(user_id);
CREATE INDEX idx_availability_type ON availability(type);
CREATE INDEX idx_availability_day_time ON availability(day_of_week, start_time, end_time);
CREATE INDEX idx_availability_datetime ON availability(start_datetime, end_datetime);

CREATE INDEX idx_bookings_mentor_id ON bookings(mentor_id);
CREATE INDEX idx_bookings_mentee_id ON bookings(mentee_id);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_start_time ON bookings(start_time);
CREATE INDEX idx_bookings_created_at ON bookings(created_at);
CREATE INDEX idx_bookings_match_id ON bookings(match_id);

CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_type ON notifications(type);
CREATE INDEX idx_notifications_read_at ON notifications(read_at);
CREATE INDEX idx_notifications_created_at ON notifications(created_at);

CREATE INDEX idx_user_analytics_user_id ON user_analytics(user_id);
CREATE INDEX idx_user_analytics_date ON user_analytics(date);
CREATE INDEX idx_platform_analytics_date ON platform_analytics(date);

CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_table_name ON audit_logs(table_name);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);

-- Composite indexes for complex queries
CREATE INDEX idx_matches_status_score ON matches(status, ai_score DESC);
CREATE INDEX idx_bookings_user_status ON bookings(mentor_id, status);
CREATE INDEX idx_bookings_time_status ON bookings(start_time, status);
CREATE INDEX idx_profiles_mentor_location ON profiles(mentor_is_premium, location_city, location_state) WHERE mentor_is_premium = TRUE;

-- Functions and triggers for updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_reputation_scores_updated_at BEFORE UPDATE ON reputation_scores FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_matches_updated_at BEFORE UPDATE ON matches FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_availability_updated_at BEFORE UPDATE ON availability FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_bookings_updated_at BEFORE UPDATE ON bookings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to calculate profile completion score
CREATE OR REPLACE FUNCTION calculate_profile_completion(profile_row profiles)
RETURNS INTEGER AS $$
DECLARE
    score INTEGER := 0;
BEGIN
    -- Basic info (40 points max)
    IF profile_row.first_name IS NOT NULL AND length(profile_row.first_name) > 0 THEN score := score + 5; END IF;
    IF profile_row.last_name IS NOT NULL AND length(profile_row.last_name) > 0 THEN score := score + 5; END IF;
    IF profile_row.bio IS NOT NULL AND length(profile_row.bio) > 50 THEN score := score + 10; END IF;
    IF profile_row.avatar_url IS NOT NULL THEN score := score + 5; END IF;
    IF profile_row.company IS NOT NULL AND length(profile_row.company) > 0 THEN score := score + 5; END IF;
    IF profile_row.job_title IS NOT NULL AND length(profile_row.job_title) > 0 THEN score := score + 5; END IF;
    IF profile_row.linkedin_url IS NOT NULL THEN score := score + 5; END IF;
    
    -- Location (15 points max)
    IF profile_row.location_city IS NOT NULL THEN score := score + 5; END IF;
    IF profile_row.location_state IS NOT NULL THEN score := score + 5; END IF;
    IF profile_row.timezone IS NOT NULL THEN score := score + 5; END IF;
    
    -- Skills and interests (30 points max)
    IF array_length(profile_row.skills, 1) >= 3 THEN score := score + 10; END IF;
    IF array_length(profile_row.interests, 1) >= 3 THEN score := score + 10; END IF;
    IF array_length(profile_row.industries, 1) >= 1 THEN score := score + 5; END IF;
    IF array_length(profile_row.learning_objectives, 1) >= 2 THEN score := score + 5; END IF;
    
    -- Role-specific (15 points max)
    IF profile_row.mentor_years_experience IS NOT NULL AND profile_row.mentor_years_experience > 0 THEN score := score + 8; END IF;
    IF profile_row.mentee_career_stage IS NOT NULL THEN score := score + 7; END IF;
    IF array_length(profile_row.mentee_goals, 1) >= 2 THEN score := score + 8; END IF;
    
    RETURN LEAST(score, 100); -- Cap at 100
END;
$$ LANGUAGE plpgsql;

-- Function to update reputation score
CREATE OR REPLACE FUNCTION update_reputation_score(
    target_user_id UUID,
    change_amount INTEGER,
    reason reputation_type,
    reference_id UUID DEFAULT NULL,
    notes TEXT DEFAULT NULL
)
RETURNS INTEGER AS $$
DECLARE
    current_rep reputation_scores%ROWTYPE;
    new_score INTEGER;
BEGIN
    -- Get current reputation
    SELECT * INTO current_rep FROM reputation_scores WHERE user_id = target_user_id;
    
    -- If no reputation record exists, create one
    IF NOT FOUND THEN
        INSERT INTO reputation_scores (user_id, current_score)
        VALUES (target_user_id, 100 + change_amount)
        RETURNING current_score INTO new_score;
        
        -- Insert history record
        INSERT INTO reputation_history (user_id, score_change, previous_score, new_score, reason, reference_id, notes)
        VALUES (target_user_id, change_amount, 100, new_score, reason, reference_id, notes);
    ELSE
        -- Calculate new score with bounds
        new_score := GREATEST(0, LEAST(1000, current_rep.current_score + change_amount));
        
        -- Update reputation
        UPDATE reputation_scores 
        SET current_score = new_score, updated_at = NOW()
        WHERE user_id = target_user_id;
        
        -- Insert history record
        INSERT INTO reputation_history (user_id, score_change, previous_score, new_score, reason, reference_id, notes)
        VALUES (target_user_id, change_amount, current_rep.current_score, new_score, reason, reference_id, notes);
    END IF;
    
    RETURN new_score;
END;
$$ LANGUAGE plpgsql;

-- Enable Row Level Security on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE reputation_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE reputation_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
