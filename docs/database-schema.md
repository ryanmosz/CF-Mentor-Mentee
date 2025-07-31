# Capital Factory Database Schema Documentation

## Overview

The Capital Factory platform uses Supabase PostgreSQL with comprehensive Row Level Security (RLS) policies to support a mentor-mentee matching system with AI-powered recommendations, reputation scoring, and secure data access patterns.

## Core Architecture

### Security Model

- **Row Level Security (RLS)** enabled on all tables
- **Role-based access control** (mentor/mentee/staff/admin)
- **Reputation-based access** for premium mentors
- **Audit logging** for sensitive operations
- **Real-time subscriptions** with proper authorization

### Performance Optimizations

- **Composite indexes** for complex matching queries
- **GIN indexes** for array-based searches (skills, interests)
- **Partial indexes** for premium mentor filtering
- **Efficient pagination** support

## Database Tables

### Core User Management

#### `users`

Extends Supabase auth.users with platform-specific data.

```sql
CREATE TABLE users (
    id UUID PRIMARY KEY REFERENCES auth.users(id),
    email TEXT UNIQUE NOT NULL,
    role user_role NOT NULL DEFAULT 'mentee',
    status user_status NOT NULL DEFAULT 'pending',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_active_at TIMESTAMPTZ,
    onboarded_at TIMESTAMPTZ,
    deactivated_at TIMESTAMPTZ
);
```

**Key Features:**

- One-to-one relationship with auth.users
- Role-based access (mentor/mentee/staff/admin)
- Status tracking for account lifecycle
- Automatic timestamp management

#### `profiles`

Rich user profile data for AI matching and user experience.

```sql
CREATE TABLE profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    -- Basic info
    display_name TEXT,
    bio TEXT,
    avatar_url TEXT,
    -- Contact & location
    phone_number TEXT,
    linkedin_url TEXT,
    location_city TEXT,
    location_state TEXT,
    timezone TEXT NOT NULL DEFAULT 'America/Chicago',
    -- Professional info
    company TEXT,
    job_title TEXT,
    experience_years INTEGER,
    -- Role-specific fields
    mentor_years_experience INTEGER,
    mentor_max_mentees INTEGER DEFAULT 5,
    mentor_rate_per_hour DECIMAL(10,2),
    mentor_is_premium BOOLEAN DEFAULT FALSE,
    mentor_min_reputation_required INTEGER DEFAULT 0,
    mentee_career_stage TEXT,
    mentee_goals TEXT[],
    mentee_budget_max DECIMAL(10,2),
    -- AI matching data
    skills TEXT[],
    interests TEXT[],
    industries TEXT[],
    learning_objectives TEXT[],
    communication_style TEXT,
    preferred_meeting_type TEXT[],
    languages TEXT[] DEFAULT ARRAY['English'],
    -- Verification & completion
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
```

**Key Features:**

- Comprehensive user data for matching
- Automatic profile completion scoring
- Role-specific fields (mentor vs mentee)
- Array fields for skills/interests with GIN indexes
- Timezone-aware scheduling support

### Tag System

#### `tags`

Centralized tag management with AI confidence scoring.

```sql
CREATE TABLE tags (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT UNIQUE NOT NULL,
    category TEXT NOT NULL, -- 'skill', 'interest', 'industry', 'goal'
    description TEXT,
    ai_confidence_score DECIMAL(3,2) DEFAULT 1.0,
    usage_count INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

#### `profile_tags`

Many-to-many relationship between profiles and tags.

```sql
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
```

**Key Features:**

- Hierarchical tag categorization
- AI confidence scoring for tag accuracy
- User verification of AI-suggested tags
- Proficiency levels for skills

### Reputation System

#### `reputation_scores`

Current reputation metrics for each user.

```sql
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
```

#### `reputation_history`

Audit trail of all reputation changes.

```sql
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
```

**Key Features:**

- Complete audit trail of reputation changes
- Multiple reputation metrics (ratings, completion rate, streaks)
- Bounded scoring (0-1000 range)
- Passive feedback system integration

### AI Matching System

#### `matches`

AI-generated mentor-mentee matches with detailed scoring.

```sql
CREATE TABLE matches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    mentor_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    mentee_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    ai_score DECIMAL(5,2) NOT NULL, -- 0.00 to 100.00
    match_explanation JSONB, -- AI explanation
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
```

**Key Features:**

- Comprehensive AI scoring with sub-metrics
- JSONB explanation field for detailed AI reasoning
- Automatic expiration of pending matches
- Status tracking through match lifecycle

### Scheduling System

#### `availability`

Flexible availability management supporting recurring and one-time slots.

```sql
CREATE TABLE availability (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type availability_type NOT NULL, -- 'weekly_recurring', 'specific_date', 'date_range'
    -- For weekly recurring
    day_of_week INTEGER CHECK (day_of_week >= 0 AND day_of_week <= 6),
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
```

#### `bookings`

Complete booking lifecycle management.

```sql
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
    meeting_type TEXT NOT NULL DEFAULT 'video',
    meeting_url TEXT,
    meeting_location TEXT,
    status booking_status NOT NULL DEFAULT 'pending',
    type booking_type NOT NULL DEFAULT 'one_time',
    -- Recurring booking support
    parent_booking_id UUID REFERENCES bookings(id),
    recurrence_pattern TEXT, -- JSON string
    recurrence_end_date DATE,
    -- Payment integration
    hourly_rate DECIMAL(10,2),
    total_cost DECIMAL(10,2),
    payment_status TEXT DEFAULT 'pending',
    payment_id TEXT,
    -- Status tracking
    mentor_confirmed_at TIMESTAMPTZ,
    mentee_confirmed_at TIMESTAMPTZ,
    reminder_sent_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    cancelled_at TIMESTAMPTZ,
    cancellation_reason TEXT,
    cancelled_by UUID REFERENCES users(id),
    -- Feedback system
    mentor_rating INTEGER CHECK (mentor_rating >= 1 AND mentor_rating <= 5),
    mentee_rating INTEGER CHECK (mentee_rating >= 1 AND mentee_rating <= 5),
    mentor_feedback TEXT,
    mentee_feedback TEXT,
    mentor_feedback_at TIMESTAMPTZ,
    mentee_feedback_at TIMESTAMPTZ,
    admin_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

**Key Features:**

- Timezone-aware scheduling
- Recurring booking support
- Integrated payment tracking
- Comprehensive status lifecycle
- Built-in feedback and rating system

### Communication System

#### `notifications`

Real-time notification management.

```sql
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
```

**Key Features:**

- Multi-channel delivery (in-app, email, SMS)
- Structured data payloads for rich notifications
- Read receipt tracking

### Analytics & Monitoring

#### `user_analytics`

Per-user activity and performance metrics.

```sql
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
```

#### `platform_analytics`

Platform-wide KPIs and metrics.

```sql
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
```

#### `audit_logs`

Security and compliance audit trail.

```sql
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
```

## Row Level Security Policies

### Key Security Features

1. **Role-Based Access Control**
   - Users can only access data appropriate to their role
   - Admin and staff have elevated permissions
   - Mentees can view mentor profiles, mentors can view mentee profiles

2. **Reputation-Based Premium Access**
   - Premium mentors can set minimum reputation requirements
   - Access automatically enforced at database level

3. **Data Isolation**
   - Users can only see their own sensitive data
   - Analytics data properly segmented by role

4. **Audit Trail**
   - All sensitive operations logged
   - Immutable audit records for compliance

## Database Functions

### `calculate_profile_completion(profile_row)`

Automatically calculates profile completion percentage based on filled fields.

### `update_reputation_score(user_id, change, reason, reference_id, notes)`

Safely updates user reputation with full audit trail.

## Performance Considerations

### Critical Indexes

```sql
-- Matching queries
CREATE INDEX idx_matches_status_score ON matches(status, ai_score DESC);
CREATE INDEX idx_profiles_mentor_location ON profiles(mentor_is_premium, location_city, location_state);

-- Booking queries
CREATE INDEX idx_bookings_time_status ON bookings(start_time, status);
CREATE INDEX idx_availability_day_time ON availability(day_of_week, start_time, end_time);

-- Array searches
CREATE INDEX idx_profiles_skills ON profiles USING GIN(skills);
CREATE INDEX idx_profiles_interests ON profiles USING GIN(interests);
```

### Query Optimization

1. **Matching Algorithm**: Uses composite indexes for efficient multi-criteria filtering
2. **Availability Lookups**: Optimized for timezone-aware scheduling queries
3. **Real-time Updates**: Efficient subscription patterns for live data

## Migration Strategy

1. **001_initial_schema.sql**: Complete table structure with indexes
2. **002_rls_policies.sql**: Security policies and helper functions
3. **Future migrations**: Incremental schema updates with proper versioning

## TypeScript Integration

- Complete type definitions in `lib/database.types.ts`
- Helper types for common query patterns
- Structured data types for JSONB fields
- Real-time subscription type safety

## Security Best Practices

1. **Never expose service role key** in client code
2. **Use RLS policies** instead of application-level security
3. **Audit all sensitive operations** through triggers
4. **Implement rate limiting** in middleware
5. **Validate all user inputs** at application level
6. **Use prepared statements** to prevent SQL injection

## Monitoring & Maintenance

1. **Regular VACUUM and ANALYZE** for performance
2. **Monitor slow queries** via pg_stat_statements
3. **Track RLS policy performance** for optimization
4. **Backup strategy** with point-in-time recovery
5. **Monitor connection pooling** for scalability
