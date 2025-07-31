# Capital Factory Platform - Agent Development Guide

## Quick Commands

### Development

- `npm run dev` - Start development server on http://localhost:3000
- `npm run build` - Build production bundle
- `npm run start` - Start production server
- `npm run type-check` - Run TypeScript type checking
- `npm run lint` - Run ESLint

### Testing API Endpoints

```bash
# Health check
curl http://localhost:3000/api/health

# Auth validation
curl -X POST http://localhost:3000/api/auth/validate \
  -H "Content-Type: application/json" \
  -d '{"email":"sarah.chen@techstartup.com"}'

# Get profiles (requires auth)
curl http://localhost:3000/api/profiles \
  -H "Authorization: Bearer mentor-token-sarah"

# Create matches (requires auth)
curl -X POST http://localhost:3000/api/matches \
  -H "Authorization: Bearer mentee-token-alex" \
  -H "Content-Type: application/json" \
  -d '{"userId":"550e8400-e29b-41d4-a716-446655440004","limit":5}'
```

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Validation**: Zod schemas
- **Authentication**: Custom JWT-like system (mock)
- **Database**: Mock data (production ready for Supabase)
- **AI**: OpenAI embeddings (mock implementation)

## Architecture

### API Routes Structure

```
/app/api/
├── auth/validate/         # User authentication & validation
├── profiles/              # User profile CRUD
├── matches/               # AI-powered matching system
├── availability/          # Availability management
├── bookings/              # Meeting booking system
├── reputation/            # Reputation scoring
└── admin/
    ├── users/            # User management
    └── analytics/        # Platform analytics
```

### Core Libraries

```
/lib/
├── auth/                 # Authentication & RBAC
├── ai/                   # OpenAI embeddings & ML
├── matching/             # Matching algorithms & caching
├── reputation/           # Reputation calculation
├── profile/              # Profile enrichment
├── utils/                # Validation, errors, responses
└── mocks/                # Mock data for development
```

## Key Features Implemented

### 🔐 Authentication & Authorization

- JWT-like token validation
- Role-based access control (Admin/Mentor/Mentee)
- Resource-level permissions
- Audit logging

### 👥 Profile Management

- CRUD operations with validation
- Profile completeness scoring
- LinkedIn data enrichment (mock)
- AI-powered tag suggestions

### 🤖 AI Matching System

- Multi-factor scoring algorithm:
  - Tag overlap (40%)
  - Stage relevance (25%)
  - Reputation (20%)
  - Availability (15%)
- OpenAI embeddings for semantic similarity
- Geographic preference weighting
- Caching for performance

### 📅 Scheduling System

- Availability pattern management
- Booking conflict detection
- Timezone conversion support
- 24-hour cancellation policy

### ⭐ Reputation System

- Meeting attendance tracking (40%)
- Response time measurement (30%)
- Profile engagement (30%)
- Real-time score updates
- Trend analysis

### 📊 Admin & Analytics

- User management dashboard
- Platform-wide analytics
- KPI tracking and reporting
- Bulk user operations

## Mock Authentication Tokens

For testing, use these predefined tokens:

```bash
# Mentors
mentor-token-sarah      # Sarah Chen (VP Engineering)
mentor-token-mike       # Mike Rodriguez (Head of Growth)
mentor-token-jennifer   # Jennifer Kim (CFO)

# Mentees
mentee-token-alex      # Alex Thompson (CEO, EduTech)
mentee-token-maria     # Maria Gonzalez (Founder, RetailTech)
mentee-token-david     # David Park (CTO, HealthTech)

# Admin
admin-token            # Admin user
```

## Database Schema (Production Ready)

The system is designed to work with Supabase/PostgreSQL. Key tables:

- `users` - User profiles and authentication
- `availability_slots` - User availability patterns
- `bookings` - Meeting bookings and history
- `matches` - AI-generated match suggestions
- `reputation_scores` - Real-time reputation tracking
- `audit_logs` - Security and compliance logging

## API Response Format

All API endpoints return consistent JSON responses:

```typescript
{
  success: boolean;
  data?: any;
  error?: {
    code: string;
    message: string;
    details?: Record<string, any>;
  };
  meta?: {
    pagination?: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
    timestamp: string;
    requestId?: string;
  };
}
```

## Development Notes

### Environment Variables

Copy `.env.example` to `.env.local` and configure:

- `OPENAI_API_KEY` - For AI matching (currently mocked)
- `SUPABASE_URL` & `SUPABASE_ANON_KEY` - Database connection
- `AIRTABLE_API_KEY` - For user validation
- `NEXTAUTH_SECRET` - JWT signing key

### Error Handling

- All endpoints use standardized error responses
- Input validation with Zod schemas
- Proper HTTP status codes
- Request ID tracking for debugging

### Performance Optimizations

- Match result caching (30 min TTL)
- Profile embedding caching (24 hr TTL)
- Pagination for large datasets
- Background cache warming for active users

### Security Features

- Role-based access control
- Input sanitization
- Rate limiting (per-user)
- Audit logging for sensitive operations
- 24-hour booking modification window

## Testing Examples

### 1. User Registration Flow

```bash
# Validate email in Airtable
curl -X POST http://localhost:3000/api/auth/validate \
  -H "Content-Type: application/json" \
  -d '{"email":"new.user@example.com"}'
```

### 2. Matching Flow

```bash
# Get AI-powered matches
curl -X POST http://localhost:3000/api/matches \
  -H "Authorization: Bearer mentee-token-alex" \
  -H "Content-Type: application/json" \
  -d '{"preferences":{"tags":["engineering","leadership"],"limit":3}}'

# Accept a match
curl -X PATCH "http://localhost:3000/api/matches?id=match-001" \
  -H "Authorization: Bearer mentee-token-alex" \
  -H "Content-Type: application/json" \
  -d '{"status":"connected"}'
```

### 3. Booking Flow

```bash
# Create booking
curl -X POST http://localhost:3000/api/bookings \
  -H "Authorization: Bearer mentee-token-alex" \
  -H "Content-Type: application/json" \
  -d '{
    "mentorId":"550e8400-e29b-41d4-a716-446655440001",
    "menteeId":"550e8400-e29b-41d4-a716-446655440004",
    "startTime":"2024-12-25T20:00:00Z",
    "endTime":"2024-12-25T21:00:00Z",
    "agenda":"Discuss scaling engineering teams"
  }'

# Get user bookings
curl http://localhost:3000/api/bookings \
  -H "Authorization: Bearer mentee-token-alex"
```

### 4. Admin Operations

```bash
# Get platform analytics
curl http://localhost:3000/api/admin/analytics?metric=overview \
  -H "Authorization: Bearer admin-token"

# Get user management data
curl http://localhost:3000/api/admin/users?role=mentor&status=active \
  -H "Authorization: Bearer admin-token"
```

## Production Deployment

1. **Environment Setup**: Configure all environment variables
2. **Database Migration**: Run SQL schema creation scripts
3. **External Services**:
   - Set up OpenAI API integration
   - Configure Supabase database
   - Set up Airtable integration
   - Configure email service (SendGrid/AWS SES)
4. **Monitoring**: Add application monitoring and error tracking
5. **Security**: Enable rate limiting, security headers, HTTPS

## Known Limitations (Mock Implementation)

- OpenAI embeddings are mathematically simulated
- LinkedIn data enrichment returns mock data
- Email notifications are console-logged
- Database operations use in-memory mock data
- No real payment/subscription handling

All mock implementations are designed to be easily replaced with real services by updating the respective modules.
