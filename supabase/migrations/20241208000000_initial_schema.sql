-- Enable Row Level Security
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create custom types
CREATE TYPE user_role AS ENUM ('admin', 'mentor', 'mentee');
CREATE TYPE booking_status AS ENUM ('scheduled', 'completed', 'cancelled', 'no_show');
CREATE TYPE match_status AS ENUM ('pending', 'accepted', 'declined', 'expired', 'connected');

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    role user_role NOT NULL,
    profile_image TEXT,
    bio TEXT,
    company TEXT,
    title TEXT,
    industry TEXT,
    stage TEXT,
    location TEXT,
    timezone TEXT DEFAULT 'America/Chicago',
    linkedin_url TEXT,
    website_url TEXT,
    tags TEXT[] DEFAULT ARRAY[]::TEXT[],
    expertise_areas TEXT[] DEFAULT ARRAY[]::TEXT[],
    looking_for TEXT[] DEFAULT ARRAY[]::TEXT[],
    is_active BOOLEAN DEFAULT true,
    profile_complete BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Availability slots table
CREATE TABLE availability_slots (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    day_of_week INTEGER NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6),
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    timezone TEXT NOT NULL DEFAULT 'America/Chicago',
    is_recurring BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Bookings table
CREATE TABLE bookings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    mentor_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    mentee_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE NOT NULL,
    status booking_status DEFAULT 'scheduled',
    agenda TEXT,
    notes TEXT,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    feedback TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT booking_time_valid CHECK (end_time > start_time),
    CONSTRAINT no_self_booking CHECK (mentor_id != mentee_id)
);

-- Matches table
CREATE TABLE matches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    mentee_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    mentor_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    score DECIMAL(5,2) NOT NULL CHECK (score >= 0 AND score <= 100),
    factors JSONB NOT NULL,
    status match_status DEFAULT 'pending',
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT no_self_match CHECK (mentee_id != mentor_id),
    CONSTRAINT unique_match_pair UNIQUE (mentee_id, mentor_id)
);

-- Reputation scores table
CREATE TABLE reputation_scores (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE UNIQUE,
    overall_score DECIMAL(5,2) DEFAULT 50.0 CHECK (overall_score >= 0 AND overall_score <= 100),
    attendance_score DECIMAL(5,2) DEFAULT 50.0 CHECK (attendance_score >= 0 AND attendance_score <= 100),
    response_time_score DECIMAL(5,2) DEFAULT 50.0 CHECK (response_time_score >= 0 AND response_time_score <= 100),
    engagement_score DECIMAL(5,2) DEFAULT 50.0 CHECK (engagement_score >= 0 AND engagement_score <= 100),
    total_meetings INTEGER DEFAULT 0,
    completed_meetings INTEGER DEFAULT 0,
    cancelled_meetings INTEGER DEFAULT 0,
    no_show_meetings INTEGER DEFAULT 0,
    avg_response_time_hours DECIMAL(8,2) DEFAULT 24.0,
    last_calculated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Audit logs table
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action TEXT NOT NULL,
    resource_type TEXT NOT NULL,
    resource_id TEXT,
    details JSONB NOT NULL DEFAULT '{}'::jsonb,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_active ON users(is_active);
CREATE INDEX idx_availability_user_day ON availability_slots(user_id, day_of_week);
CREATE INDEX idx_bookings_mentor ON bookings(mentor_id);
CREATE INDEX idx_bookings_mentee ON bookings(mentee_id);
CREATE INDEX idx_bookings_time ON bookings(start_time, end_time);
CREATE INDEX idx_matches_mentee ON matches(mentee_id);
CREATE INDEX idx_matches_mentor ON matches(mentor_id);
CREATE INDEX idx_matches_status ON matches(status);
CREATE INDEX idx_reputation_user ON reputation_scores(user_id);
CREATE INDEX idx_audit_user ON audit_logs(user_id);
CREATE INDEX idx_audit_resource ON audit_logs(resource_type, resource_id);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Add triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_availability_updated_at BEFORE UPDATE ON availability_slots
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bookings_updated_at BEFORE UPDATE ON bookings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_matches_updated_at BEFORE UPDATE ON matches
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reputation_updated_at BEFORE UPDATE ON reputation_scores
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS) Policies
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE availability_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE reputation_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can view their own profile" ON users
    FOR SELECT USING (auth.uid()::text = id::text);

CREATE POLICY "Users can update their own profile" ON users
    FOR UPDATE USING (auth.uid()::text = id::text);

-- Admin can view and manage all users
CREATE POLICY "Admins can manage all users" ON users
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE id::text = auth.uid()::text AND role = 'admin'
        )
    );

-- Mentors and mentees can view basic info of others
CREATE POLICY "Users can view other users' public info" ON users
    FOR SELECT USING (is_active = true);

-- Availability policies
CREATE POLICY "Users can manage their own availability" ON availability_slots
    FOR ALL USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can view others' availability" ON availability_slots
    FOR SELECT USING (true);

-- Bookings policies
CREATE POLICY "Users can view their own bookings" ON bookings
    FOR SELECT USING (
        auth.uid()::text = mentor_id::text OR 
        auth.uid()::text = mentee_id::text
    );

CREATE POLICY "Users can create bookings involving themselves" ON bookings
    FOR INSERT WITH CHECK (
        auth.uid()::text = mentor_id::text OR 
        auth.uid()::text = mentee_id::text
    );

CREATE POLICY "Users can update their own bookings" ON bookings
    FOR UPDATE USING (
        auth.uid()::text = mentor_id::text OR 
        auth.uid()::text = mentee_id::text
    );

-- Matches policies
CREATE POLICY "Users can view their own matches" ON matches
    FOR SELECT USING (
        auth.uid()::text = mentee_id::text OR 
        auth.uid()::text = mentor_id::text
    );

CREATE POLICY "Mentees can create matches" ON matches
    FOR INSERT WITH CHECK (auth.uid()::text = mentee_id::text);

CREATE POLICY "Users can update their matches" ON matches
    FOR UPDATE USING (
        auth.uid()::text = mentee_id::text OR 
        auth.uid()::text = mentor_id::text
    );

-- Reputation policies
CREATE POLICY "Users can view all reputation scores" ON reputation_scores
    FOR SELECT USING (true);

CREATE POLICY "Only system can update reputation scores" ON reputation_scores
    FOR ALL USING (false);

-- Audit logs policies
CREATE POLICY "Only admins can view audit logs" ON audit_logs
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE id::text = auth.uid()::text AND role = 'admin'
        )
    );

-- Insert seed data for development
INSERT INTO users (id, email, name, role, bio, company, title, industry, tags, expertise_areas, profile_complete) VALUES
(
    '550e8400-e29b-41d4-a716-446655440001',
    'sarah.chen@techstartup.com',
    'Sarah Chen',
    'mentor',
    'VP of Engineering with 12+ years building scalable systems',
    'TechStartup Inc',
    'VP of Engineering',
    'Technology',
    ARRAY['engineering', 'leadership', 'scaling', 'architecture'],
    ARRAY['Software Architecture', 'Team Leadership', 'Scaling Engineering'],
    true
),
(
    '550e8400-e29b-41d4-a716-446655440002',
    'mike.rodriguez@growth.com',
    'Mike Rodriguez',
    'mentor',
    'Growth expert who has scaled companies from 0 to 100M+ ARR',
    'GrowthCorp',
    'Head of Growth',
    'Marketing',
    ARRAY['growth', 'marketing', 'product', 'analytics'],
    ARRAY['Growth Strategy', 'Product Marketing', 'Analytics'],
    true
),
(
    '550e8400-e29b-41d4-a716-446655440003',
    'jennifer.kim@finance.com',
    'Jennifer Kim',
    'mentor',
    'CFO with expertise in fundraising and financial strategy',
    'FinanceExperts',
    'Chief Financial Officer',
    'Finance',
    ARRAY['finance', 'fundraising', 'strategy', 'operations'],
    ARRAY['Financial Strategy', 'Fundraising', 'Operations'],
    true
),
(
    '550e8400-e29b-41d4-a716-446655440004',
    'alex.thompson@edutech.com',
    'Alex Thompson',
    'mentee',
    'CEO of education technology startup looking to scale',
    'EduTech Solutions',
    'Chief Executive Officer',
    'Education',
    ARRAY['education', 'technology', 'leadership'],
    ARRAY['Product Development'],
    true
);

-- Initialize reputation scores for seed users
INSERT INTO reputation_scores (user_id, overall_score, attendance_score, response_time_score, engagement_score)
SELECT id, 75.0, 80.0, 70.0, 75.0 FROM users;
