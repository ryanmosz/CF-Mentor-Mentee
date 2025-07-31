# Mock Data Mapping Document: External Data Sources & Replacements

## Overview

This document comprehensively maps all external data sources mentioned in the PRD that we don't have access to, along with detailed specifications for the mock data that will replace them during development.

---

## 1. Airtable (Capital Factory Proprietary Database)

### Real Data Would Provide:

- Master user list with authentication credentials
- User profiles (mentors and mentees)
- Company information
- Tag taxonomies and ontologies
- Session history and feedback
- Role assignments and permissions
- KPI and reporting data

### Mock Data Implementation:

#### User Authentication List

```typescript
interface AirtableUser {
  id: string
  email: string
  password_hash: string // bcrypt hash of "password123"
  role: 'mentor' | 'mentee' | 'admin' | 'coordinator'
  status: 'active' | 'inactive' | 'pending'
  created_at: Date
  last_login: Date
}

// Mock: Generate 500 users
// - 200 mentors
// - 280 mentees
// - 15 admins
// - 5 coordinators
```

#### Tag Taxonomies

```typescript
const MOCK_TAXONOMIES = {
  industries: [
    'Advertising',
    'Aerospace',
    'Agriculture & Food Supply',
    'Artificial Intelligence',
    'Automotive',
    'Business Services',
    'Cannabis',
    'Cleantech & Renewable Energy',
    'Computing & Developer Tools',
    'Consumer Goods',
    'Cybersecurity',
    'E-commerce',
    'Education',
    'Entertainment & Media',
    'Financial Services',
    'Gaming',
    'Healthcare',
    'Insurance',
    'Legal Tech',
    'Logistics',
    'Manufacturing',
    'Real Estate',
    'Retail',
    'SaaS',
    'Social Impact',
    'Sports Tech',
    'Travel & Hospitality',
  ],

  technologies: [
    '3D Printing',
    'Advanced Materials',
    'Artificial Intelligence',
    'Big Data & Analytics',
    'Biotechnology',
    'Blockchain',
    'Cloud Software & Infrastructure',
    'Computer Vision',
    'Cryptocurrency',
    'Cybersecurity',
    'DevOps',
    'Edge Computing',
    'IoT',
    'Machine Learning',
    'Natural Language Processing',
    'Quantum Computing',
    'Robotics',
    'Virtual Reality',
    'Augmented Reality',
  ],

  stages: [
    'Pre-seed',
    'Seed',
    'Series A',
    'Series B',
    'Series C+',
    'Growth',
    'IPO',
  ],

  expertise_areas: [
    'Fundraising',
    'Product Development',
    'Marketing & Growth',
    'Sales Strategy',
    'Team Building',
    'Technical Architecture',
    'Business Model',
    'Financial Planning',
    'Legal & Compliance',
    'International Expansion',
    'M&A',
    'Board Management',
  ],
}
```

---

## 2. LinkedIn API

### Real Data Would Provide:

- Professional experience history
- Skills and endorsements
- Education background
- Network connections
- Profile summary
- Recommendations

### Mock Data Implementation:

```typescript
interface MockLinkedInProfile {
  id: string
  public_url: string
  full_name: string
  headline: string
  summary: string
  location: {
    city: string
    state: string
    country: string
  }
  experience: Array<{
    title: string
    company: string
    duration: string
    start_date: Date
    end_date: Date | null
    description: string
    is_current: boolean
  }>
  education: Array<{
    school: string
    degree: string
    field: string
    graduation_year: number
  }>
  skills: Array<{
    name: string
    endorsements: number
  }>
  connections: number
  profile_image_url: string
}

// Mock Generation Strategy:
// - Use Faker.js for names and companies
// - Generate 2-5 experience entries per person
// - Correlate skills with job titles
// - Connection count: 100-5000 (weighted towards 200-800)
// - Use pravatar.cc for profile images
```

---

## 3. Pitch.vc

### Real Data Would Provide:

- Startup profiles
- Funding history
- Team composition
- Traction metrics
- Investor connections

### Mock Data Implementation:

```typescript
interface MockPitchProfile {
  company_id: string
  company_name: string
  pitch_deck_url: string
  founded_date: Date
  description: string
  funding_rounds: Array<{
    round_type: 'pre-seed' | 'seed' | 'series-a' | 'series-b' | 'series-c'
    amount: number
    date: Date
    lead_investor: string
    valuation: number
  }>
  team: Array<{
    name: string
    role: string
    linkedin_url: string
  }>
  metrics: {
    monthly_revenue: number
    customer_count: number
    growth_rate: number
    burn_rate: number
  }
  industries: string[]
  technologies: string[]
}

// Mock Generation:
// - Generate realistic funding progression
// - Team size: 2-15 people (based on stage)
// - Metrics correlated with funding stage
// - Use tech startup name generators
```

---

## 4. Company Websites

### Real Data Would Provide:

- Company description
- Product/service information
- Team information
- Press releases
- Contact information

### Mock Data Implementation:

```typescript
interface MockCompanyWebsite {
  url: string
  company_name: string
  tagline: string
  about: string
  products: Array<{
    name: string
    description: string
    pricing_model: 'freemium' | 'subscription' | 'enterprise' | 'usage-based'
  }>
  press_releases: Array<{
    title: string
    date: Date
    summary: string
  }>
  social_media: {
    twitter?: string
    linkedin?: string
    facebook?: string
  }
  founded_year: number
  employee_count: string // "11-50", "51-200", etc.
}

// Mock Generation:
// - Generate 200 unique company profiles
// - Match with Pitch.vc data where applicable
// - Use GPT-style generation for descriptions
```

---

## 5. Pitch Decks & Documents

### Real Data Would Provide:

- PDF/PPT pitch decks
- Financial models
- Product demos
- Business plans

### Mock Data Implementation:

```typescript
interface MockDocument {
  id: string
  filename: string
  type: 'pitch_deck' | 'financial_model' | 'product_demo' | 'business_plan'
  size_bytes: number
  uploaded_date: Date
  pages: number
  key_points: string[] // AI-extracted summaries
  preview_images: string[] // Mock slide thumbnails
}

// Mock Strategy:
// - Generate metadata only (not actual files)
// - Create realistic filenames
// - Generate 3-5 key points per document
// - Use placeholder images for previews
```

---

## 6. Google Calendar API

### Real Data Would Provide:

- User availability
- Existing events
- Busy/free times
- Calendar preferences

### Mock Data Implementation:

```typescript
interface MockCalendarData {
  user_id: string
  timezone: string
  working_hours: {
    start: string // "09:00"
    end: string // "17:00"
    days: number[] // [1,2,3,4,5] = Mon-Fri
  }
  events: Array<{
    id: string
    title: string
    start: Date
    end: Date
    is_all_day: boolean
    is_recurring: boolean
    recurrence_rule?: string
  }>
  availability_preferences: {
    buffer_time: number // minutes between meetings
    preferred_meeting_times: Array<{
      day: number
      start: string
      end: string
    }>
  }
}

// Mock Generation:
// - Generate realistic work schedules
// - Add 10-30 events per week
// - Include recurring meetings
// - Respect timezone differences
```

---

## 7. Outlook Calendar API

### Real Data Would Provide:

- Similar to Google Calendar

### Mock Data Implementation:

```typescript
// Use same structure as Google Calendar
// 30% of users will have Outlook instead of Google
// Different availability patterns for diversity
```

---

## 8. Google Meet API

### Real Data Would Provide:

- Meeting link generation
- Recording capabilities
- Participant tracking
- Meeting metadata

### Mock Data Implementation:

```typescript
interface MockMeetingLink {
  meeting_id: string
  meeting_url: string // "https://meet.google.com/xxx-yyyy-zzz"
  passcode?: string
  dial_in_number?: string
  features: {
    recording_enabled: boolean
    waiting_room: boolean
    max_participants: number
  }
  created_at: Date
  expires_at: Date
}

// Mock Generation:
// - Generate realistic meet.google.com URLs
// - Create unique meeting IDs
// - Set expiration 1 year from creation
```

---

## 9. Email Service Provider

### Real Data Would Provide:

- Email delivery
- Open/click tracking
- Bounce handling
- Template management

### Mock Data Implementation:

```typescript
interface MockEmailService {
  send(email: {
    to: string
    subject: string
    html: string
    text: string
  }): Promise<{
    message_id: string
    status: 'sent' | 'queued' | 'failed'
    timestamp: Date
  }>

  // Mock tracking data
  tracking: {
    opened: boolean
    open_timestamp?: Date
    clicks: Array<{
      url: string
      timestamp: Date
    }>
  }
}

// Mock Behavior:
// - Log emails to console/file
// - Generate realistic message IDs
// - Simulate 95% delivery rate
// - 40% open rate, 15% click rate
```

---

## 10. SMS Service Provider (Optional)

### Real Data Would Provide:

- SMS delivery
- Delivery confirmations
- Reply handling

### Mock Data Implementation:

```typescript
interface MockSMSService {
  send(sms: { to: string; message: string }): Promise<{
    message_id: string
    status: 'delivered' | 'failed' | 'pending'
    carrier: string
  }>
}

// Mock Behavior:
// - Log SMS to console
// - 98% delivery rate
// - Random carrier assignment
```

---

## 11. Historical Meeting Data

### Real Data Would Provide:

- Past meeting records
- Attendance rates
- Meeting durations
- Feedback scores

### Mock Data Implementation:

```typescript
interface MockMeetingHistory {
  meeting_id: string
  mentor_id: string
  mentee_id: string
  scheduled_time: Date
  actual_start?: Date
  actual_end?: Date
  status: 'completed' | 'no-show' | 'cancelled'
  cancellation_reason?: string
  feedback?: {
    rating: number // 1-5
    comments: string
    would_recommend: boolean
  }
  topics_discussed: string[]
  follow_up_scheduled: boolean
}

// Mock Generation:
// - Generate 12 months of history
// - 85% completion rate
// - 10% cancellations, 5% no-shows
// - Average rating 4.2/5
// - Feedback completion rate 75%
```

---

## 12. Reputation/Feedback Data

### Real Data Would Provide:

- Meeting attendance history
- Response times
- Feedback scores
- Peer endorsements

### Mock Data Implementation:

```typescript
interface MockReputationData {
  user_id: string
  reputation_score: number // 5.0-9.0 for mock
  components: {
    attendance_rate: number // 0.7-1.0
    average_rating: number // 3.5-5.0
    response_time_hours: number // 1-48
    meetings_completed: number
    profile_completeness: number // 0.6-1.0
    peer_endorsements: number
  }
  trend: 'improving' | 'stable' | 'declining'
  percentile: number // 1-100
  last_calculated: Date
}

// Mock Generation Rules:
// - Mentors: 6.5-9.0 scores
// - Mentees: 5.0-8.5 scores
// - Correlate with activity level
// - Update daily with small variations
```

---

## 13. Mentor Utilization Data

### Real Data Would Provide:

- Slot availability vs bookings
- Cancellation patterns
- Peak demand times
- Mentor burnout indicators

### Mock Data Implementation:

```typescript
interface MockUtilizationData {
  mentor_id: string
  period: 'weekly' | 'monthly'
  metrics: {
    slots_offered: number
    slots_booked: number
    slots_completed: number
    utilization_rate: number // 0.0-1.0
    average_booking_lead_time: number // hours
    peak_booking_days: number[] // 0-6 (Sun-Sat)
    peak_booking_hours: number[] // 0-23
  }
  burnout_indicators: {
    declining_availability: boolean
    increasing_cancellations: boolean
    decreasing_ratings: boolean
    risk_score: number // 0-100
  }
}

// Mock Generation:
// - Target 75% utilization
// - Tuesday-Thursday peak days
// - 10am-2pm peak hours
// - 10% show burnout indicators
```

---

## Special Considerations

### Data Consistency

- All mock data must be internally consistent
- User IDs must match across different data sources
- Temporal data must follow logical progressions
- Statistical distributions should match real-world patterns

### Performance Simulation

- Add 50-150ms delays to simulate API calls
- Occasionally return errors (1-2% rate)
- Implement rate limiting behavior
- Cache responses appropriately

### Data Refresh

- Mock data should change over time
- Calendar availability updates daily
- Reputation scores fluctuate slightly
- New meetings appear in history

### Seed Data Script

```typescript
// Generate consistent seed data
const SEED = 'capital-factory-2024'
const faker = new Faker({ seed: hashString(SEED) })

// This ensures the same mock data is generated
// every time for consistent testing
```
