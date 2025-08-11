# Capital Factory Platform - Database Schema Documentation

## Overview

The Capital Factory mentoring platform uses PostgreSQL with Supabase for authentication and real-time features. The schema is designed for scalability, security, and comprehensive AI-powered matching.

## Core Architecture

### Authentication Integration
- Extends `auth.users` table from Supabase Auth
- Custom `users` table provides role-based access control
- Row Level Security (RLS) policies ensure data protection

### Key Design Principles
1. **Separation of Concerns**: Auth, profiles, and business logic separated
2. **AI-First Design**: Schema optimized for machine learning features
3. **Audit Trail**: Comprehensive logging for compliance and debugging
4. **Performance**: Strategic indexing for high-volume queries
5. **Scalability**: Designed to handle thousands of users and matches

## Table Structure

### Core User Management

#### `users`
Primary user table extending Supabase auth.users
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY REFERENCES auth.users(id),
    email TEXT UNIQUE NOT NULL,
    role user_role NOT NULL DEFAULT 'mentee',
    status user_status NOT NULL DEFAULT 'pending',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    last_active_at TIMESTAMPTZ,
    onboarded_at TIMESTAMPTZ
);
```

**Key Features:**
- Role-based access control (mentor, mentee, staff, admin)
- Status tracking for user lifecycle management
- Activity monitoring for engagement analytics

#### `profiles`
Rich profile data for AI matching and user display
```sql
CREATE TABLE profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id),
    -- Basic info
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    bio TEXT,
    avatar_url TEXT,
    -- Professional info
    company TEXT,
    job_title TEXT,
    experience_years INTEGER,
    -- Location and preferences
    location_city TEXT,
    timezone TEXT DEFAULT 'America/Chicago',
    -- AI matching arrays
    skills TEXT[],
    interests TEXT[],
    industries TEXT[],
    learning_objectives TEXT[],
    -- Role-specific fields
    mentor_years_experience INTEGER,
    mentor_max_mentees INTEGER DEFAULT 5,
    mentor_rate_per_hour DECIMAL(10,2),
    mentor_is_premium BOOLEAN DEFAULT FALSE,
    mentee_career_stage TEXT,
    mentee_goals TEXT[],
    mentee_budget_max DECIMAL(10,2),
    -- Metadata
    profile_completion_score INTEGER DEFAULT 0,
    is_verified BOOLEAN DEFAULT FALSE
);
```

**Key Features:**
- Dual mentor/mentee field structure
- AI-optimized arrays for matching algorithms
- Profile completion scoring for quality control
- Premium mentor features with minimum reputation requirements

### Tag System

#### `tags`
Normalized tag system with AI confidence scoring
```sql
CREATE TABLE tags (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT UNIQUE NOT NULL,
    category TEXT NOT NULL, -- 'skill', 'interest', 'industry', 'goal'
    description TEXT,
    ai_confidence_score DECIMAL(3,2) DEFAULT 1.0,
    usage_count INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE
);
```

#### `profile_tags`
Many-to-many relationship with proficiency levels
```sql
CREATE TABLE profile_tags (
    profile_id UUID REFERENCES profiles(id),
    tag_id UUID REFERENCES tags(id),
    proficiency_level INTEGER CHECK (proficiency_level >= 1 AND proficiency_level <= 5),
    ai_confidence DECIMAL(3,2) DEFAULT 1.0,
    user_verified BOOLEAN DEFAULT FALSE,
    UNIQUE(profile_id, tag_id)
);
```

**Key Features:**
- Categorized tags for different types of attributes
- AI confidence scoring for machine-generated tags
- User verification for self-reported skills
- Proficiency levels for nuanced matching

### Reputation System

#### `reputation_scores`
Real-time reputation tracking
```sql
CREATE TABLE reputation_scores (
    user_id UUID REFERENCES users(id),
    current_score INTEGER DEFAULT 100,
    total_interactions INTEGER DEFAULT 0,
    completed_bookings INTEGER DEFAULT 0,
    cancelled_bookings INTEGER DEFAULT 0,
    no_show_count INTEGER DEFAULT 0,
    average_rating DECIMAL(3,2) DEFAULT 0.00,
    streak_current INTEGER DEFAULT 0,
    streak_longest INTEGER DEFAULT 0
);
```

#### `reputation_history`
Complete audit trail of reputation changes
```sql
CREATE TABLE reputation_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    score_change INTEGER NOT NULL,
    previous_score INTEGER NOT NULL,
    new_score INTEGER NOT NULL,
    reason reputation_type NOT NULL,
    reference_id UUID, -- booking_id, match_id, etc.
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

**Key Features:**
- Multi-factor reputation scoring
- Historical tracking for trend analysis
- Streak counting for engagement rewards
- Detailed audit trail for transparency

### AI Matching System

#### `matches`
AI-generated mentor-mentee matches with detailed scoring
```sql
CREATE TABLE matches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    mentor_id UUID REFERENCES users(id),
    mentee_id UUID REFERENCES users(id),
    ai_score DECIMAL(5,2) NOT NULL, -- 0.00 to 100.00
    match_explanation JSONB, -- AI reasoning
    skill_alignment_score DECIMAL(3,2),
    goal_alignment_score DECIMAL(3,2),
    availability_overlap_score DECIMAL(3,2),
    communication_compatibility_score DECIMAL(3,2),
    status match_status DEFAULT 'pending',
    expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '72 hours')
);
```

**Key Features:**
- Multi-dimensional scoring algorithm
- AI explanation storage in JSONB
- Automatic expiration for stale matches
- Detailed compatibility breakdown

### Booking System

#### `availability`
Flexible availability management supporting multiple patterns
```sql
CREATE TABLE availability (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    type availability_type NOT NULL, -- 'weekly_recurring', 'specific_date', 'date_range'
    -- Weekly recurring fields
    day_of_week INTEGER CHECK (day_of_week >= 0 AND day_of_week <= 6),
    start_time TIME,
    end_time TIME,
    -- Specific date fields
    start_datetime TIMESTAMPTZ,
    end_datetime TIMESTAMPTZ,
    -- Common fields
    timezone TEXT DEFAULT 'America/Chicago',
    max_bookings_per_slot INTEGER DEFAULT 1,
    buffer_time_minutes INTEGER DEFAULT 15
);
```

#### `bookings`
Comprehensive booking management with ratings and feedback
```sql
CREATE TABLE bookings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    mentor_id UUID REFERENCES users(id),
    mentee_id UUID REFERENCES users(id),
    match_id UUID REFERENCES matches(id),
    title TEXT NOT NULL,
    description TEXT,
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ NOT NULL,
    meeting_type TEXT DEFAULT 'video',
    meeting_url TEXT,
    status booking_status DEFAULT 'pending',
    -- Payment fields
    hourly_rate DECIMAL(10,2),
    total_cost DECIMAL(10,2),
    payment_status TEXT DEFAULT 'pending',
    -- Confirmation tracking
    mentor_confirmed_at TIMESTAMPTZ,
    mentee_confirmed_at TIMESTAMPTZ,
    -- Feedback system
    mentor_rating INTEGER CHECK (mentor_rating >= 1 AND mentor_rating <= 5),
    mentee_rating INTEGER CHECK (mentee_rating >= 1 AND mentee_rating <= 5),
    mentor_feedback TEXT,
    mentee_feedback TEXT
);
```

**Key Features:**
- Flexible availability patterns (recurring, specific dates, ranges)
- Automatic buffer time management
- Comprehensive booking lifecycle tracking
- Bidirectional rating and feedback system

### Analytics and Monitoring

#### `user_analytics`
Daily user activity tracking
```sql
CREATE TABLE user_analytics (
    user_id UUID REFERENCES users(id),
    date DATE NOT NULL,
    sessions_count INTEGER DEFAULT 0,
    time_spent_minutes INTEGER DEFAULT 0,
    bookings_created INTEGER DEFAULT 0,
    bookings_completed INTEGER DEFAULT 0,
    matches_received INTEGER DEFAULT 0,
    matches_accepted INTEGER DEFAULT 0,
    profile_views INTEGER DEFAULT 0,
    revenue_generated DECIMAL(10,2) DEFAULT 0.00
);
```

#### `platform_analytics`
Platform-wide metrics for business intelligence
```sql
CREATE TABLE platform_analytics (
    date DATE NOT NULL UNIQUE,
    total_users INTEGER DEFAULT 0,
    active_users INTEGER DEFAULT 0,
    new_signups INTEGER DEFAULT 0,
    total_matches INTEGER DEFAULT 0,
    successful_matches INTEGER DEFAULT 0,
    total_bookings INTEGER DEFAULT 0,
    completed_bookings INTEGER DEFAULT 0,
    total_revenue DECIMAL(10,2) DEFAULT 0.00,
    average_session_duration_minutes INTEGER DEFAULT 0
);
```

### Security and Compliance

#### `audit_logs`
Comprehensive audit trail for sensitive operations
```sql
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    action TEXT NOT NULL, -- INSERT, UPDATE, DELETE
    table_name TEXT NOT NULL,
    record_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### `notifications`
User notification management
```sql
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    type notification_type NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    data JSONB, -- Additional structured data
    read_at TIMESTAMPTZ,
    email_sent_at TIMESTAMPTZ,
    sms_sent_at TIMESTAMPTZ
);
```

## Row Level Security (RLS) Policies

### User Data Protection
- Users can only view/edit their own records
- Admin and staff have elevated access
- Cross-user visibility based on role and interactions

### Profile Visibility Rules
```sql
-- Mentees can view mentor profiles
-- Mentors can view mentee profiles (with reputation checks for premium mentors)
-- Users always have full access to their own profiles
```

### Match and Booking Security
```sql
-- Users can only see matches/bookings they're involved in
-- System-level functions can create matches
-- Admin can view all for support purposes
```

### Premium Mentor Protection
```sql
-- Premium mentors can set minimum reputation requirements
-- System enforces reputation checks before match creation
-- Protects high-value mentors from low-quality interactions
```

## Key Functions

### Profile Completion Scoring
```sql
CREATE FUNCTION calculate_profile_completion(profile_row profiles)
RETURNS INTEGER
```
Automatically calculates profile completion percentage based on:
- Basic info (40 points): name, bio, avatar, company, title, LinkedIn
- Location (15 points): city, state, timezone
- Skills and interests (30 points): skills, interests, industries, objectives
- Role-specific (15 points): mentor experience or mentee goals

### Reputation Management
```sql
CREATE FUNCTION update_reputation_score(
    target_user_id UUID,
    change_amount INTEGER,
    reason reputation_type,
    reference_id UUID,
    notes TEXT
) RETURNS INTEGER
```
Handles all reputation changes with:
- Automatic bounds checking (0-1000 range)
- Historical logging
- Score calculation with proper constraints

## Performance Optimizations

### Strategic Indexing
```sql
-- Composite indexes for complex queries
CREATE INDEX idx_matches_status_score ON matches(status, ai_score DESC);
CREATE INDEX idx_bookings_user_status ON bookings(mentor_id, status);
CREATE INDEX idx_profiles_mentor_location ON profiles(mentor_is_premium, location_city, location_state);

-- GIN indexes for array searches
CREATE INDEX idx_profiles_skills ON profiles USING GIN(skills);
CREATE INDEX idx_profiles_interests ON profiles USING GIN(interests);
```

### Query Optimization
- Array-based skill matching for efficient AI queries
- Composite indexes for common filter combinations
- Partial indexes for premium mentor queries
- Time-based indexes for availability and booking queries

## Data Relationships

```mermaid
erDiagram
    auth_users ||--|| users : extends
    users ||--|| profiles : has
    users ||--|| reputation_scores : tracks
    profiles ||--o{ profile_tags : categorizes
    tags ||--o{ profile_tags : defines
    users ||--o{ matches_mentor : creates
    users ||--o{ matches_mentee : receives
    users ||--o{ bookings_mentor : provides
    users ||--o{ bookings_mentee : books
    matches ||--o{ bookings : generates
    users ||--o{ availability : defines
    users ||--o{ notifications : receives
    users ||--o{ audit_logs : creates
```

## Migration Strategy

### Version Control
1. `001_initial_schema.sql` - Core table structure
2. `002_rls_policies.sql` - Security policies and triggers
3. `003_seed_data.sql` - Development seed data

### Deployment Process
1. Run migrations in sequence
2. Verify RLS policies with test queries
3. Load seed data for development
4. Test API endpoints against schema
5. Monitor performance and adjust indexes

## Monitoring and Maintenance

### Key Metrics to Track
- Profile completion rates by user segment
- Match success rates and AI score accuracy
- Booking completion rates and cancellation patterns
- Reputation score distribution and trends
- Query performance on high-volume tables

### Regular Maintenance
- Archive old audit logs (> 2 years)
- Reindex GIN arrays quarterly
- Update platform analytics daily
- Monitor RLS policy performance
- Backup critical data daily

## Security Considerations

### Data Privacy
- PII is encrypted at rest
- Sensitive fields (phone, email) have restricted access
- Audit logging for all profile changes
- GDPR compliance with data deletion capabilities

### Access Control
- Role-based permissions through RLS
- API key rotation for external services
- Rate limiting on expensive queries
- Input validation at database level

### Compliance
- SOC 2 Type II audit trail
- GDPR data subject request handling
- Financial data encryption (payment info)
- Breach notification logging
