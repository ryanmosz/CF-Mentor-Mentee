# Streamlined Development Decisions

## MVP Principle

For this MVP due in a couple of days, we'll make reasonable, standard choices for 90% of decisions. Only critical project direction decisions need explicit answers.

---

## CRITICAL DECISIONS - RESOLVED ✅

### 1. Backend Platform

**Decision**: Supabase
**Why**:

- Provides auth, database, real-time, and storage in one platform
- Uses PostgreSQL (matches our choice)
- Row Level Security perfect for reputation-based access control
- Generates TypeScript types automatically
- Faster MVP development than Firebase for relational data

### 2. Authentication

**Decision**: Supabase Auth with Airtable user validation
**Implementation**: Check Airtable on sign-up/sign-in to verify user exists

### 3. Real-time Updates

**Decision**: Supabase Realtime
**Why**: Built into the platform, no extra setup

### 4. AI Service

**Decision**: OpenAI API
**Why**: User has API key ready

### 5. Payment Processing

**Decision**: None needed
**Why**: Users already in the system, no payment required

---

## DECISIONS MADE (Based on MVP Principles)

### Stage 1: Environment Setup & Architecture

- **Git**: GitHub (most common)
- **Branching**: GitHub Flow (simple)
- **Containers**: Not needed (Supabase hosted)
- **OS Support**: Any (web-based)
- **CI/CD**: GitHub Actions → Vercel
- **Environments**: Local + Production (Supabase projects)
- **Project Structure**: Monorepo (simpler for MVP)
- **Testing**: Jest + minimal E2E with Playwright
- **Docs**: Markdown in repo

### Stage 2: Data Layer & Mock Infrastructure

- **Database**: Supabase PostgreSQL
- **ORM**: Supabase client (no Prisma needed)
- **Schema**: Standard normalized design
- **Backups**: Handled by Supabase
- **Mock Data**: 500 users via seed scripts
- **Validation**: Zod schemas
- **Error Handling**: Try/catch with generic user messages
- **API Design**: Supabase client + Next.js API routes for custom logic

### Stage 3: Authentication & User Management

- **Auth**: Supabase Auth (handles JWTs internally)
- **Passwords**: Supabase handles encryption
- **Sessions**: Supabase manages
- **RBAC**: Supabase RLS policies + custom claims
- **Security**: Supabase handles most security
- **Audit Logs**: Supabase auth logs + custom table

### Stage 4: Profile System & Data Ingestion

- **File Uploads**: 10MB limit, images only
- **Profile Completeness**: Simple percentage of filled fields
- **Tag Confidence**: 0.7 threshold for auto-tags
- **Search**: Basic Elasticsearch setup
- **UI Components**: Shadcn/ui (fast, good defaults)
- **Enrichment**: Run hourly for active users

### Stage 5: Calendar Integration & Scheduling

- **Booking Window**: 30 days advance max
- **Notice Period**: 2 hours minimum
- **Sync Frequency**: Every 5 minutes
- **Timezones**: Store in UTC, display in user's zone
- **Reminders**: 24hr and 1hr before meeting
- **Cancellation**: Allowed up to 2 hours before

### Stage 6: AI Matching Engine

- **Architecture**: Next.js API routes + Supabase Edge Functions
- **Caching**: Supabase table with TTL column
- **Weights**: Equal weight to all factors initially
- **Updates**: On-demand + nightly batch refresh
- **OpenAI**: Embeddings for profile similarity

### Stage 7: Reputation System

- **Initial Score**: 7.0 for all new users
- **Updates**: Postgres triggers for real-time updates
- **Components**: Meeting attendance (40%), response time (30%), completion (30%)
- **Display**: Simple 0-10 with 1 decimal
- **Storage**: Dedicated reputation table with history

### Stage 8: Admin Dashboard & Analytics

- **Framework**: Next.js pages with Supabase queries
- **Updates**: Real-time via Supabase subscriptions
- **KPIs**: Match those currently in Airtable
- **Exports**: CSV via Supabase functions
- **Monitoring**: Vercel Analytics + Supabase logs

### Stage 9: Integration & Polish

- **Design**: Clean, minimal, mobile-responsive
- **Performance**: Lazy loading, basic caching
- **Testing**: 70% coverage target
- **Accessibility**: WCAG 2.1 AA
- **Docs**: README + basic user guide

---

## DEFAULT MVP APPROACHES

### Error Handling

- User-friendly generic messages
- Log details server-side
- Standard HTTP status codes

### API Design

- RESTful endpoints
- JSON responses
- Standard pagination
- Bearer token auth

### Data Retention

- 90 days for logs
- Indefinite for user data
- 30 days for sessions

### Performance

- Cache everything reasonable
- Optimize on bottlenecks only
- Target: "feels fast"

### Security

- HTTPS everywhere
- Standard headers (Helmet.js)
- Input sanitization
- Rate limiting (100 req/min)

### UI/UX

- Responsive by default
- System font stack
- Minimal animations
- Clear CTAs

### Testing

- Critical paths only
- Mock external services
- No perfection required

### Documentation

- Code comments where unclear
- Basic README
- API endpoints list

---

## FINAL ARCHITECTURE SUMMARY

### Core Stack (All Decided ✅)

- **Frontend**: Next.js 14 (App Router) on Vercel
- **Backend**: Supabase (PostgreSQL, Auth, Realtime, Storage)
- **AI**: OpenAI API for matching
- **UI**: Shadcn/ui components
- **Styling**: Tailwind CSS
- **Type Safety**: TypeScript everywhere
- **Validation**: Zod schemas

### Key Integrations

- **Airtable**: Read user list for auth validation
- **Mock LinkedIn/Pitch.vc**: Internal mock services
- **Mock Calendar**: Simulated Google/Outlook patterns
- **Email**: Supabase email service for MVP

### No More Decisions Needed!

All architectural decisions are made. We can start building immediately with:

1. Supabase for everything backend
2. Vercel for frontend hosting
3. OpenAI for AI matching
4. Built-in features wherever possible

**Guiding Principle**: "Ship fast with Supabase's built-in features"
