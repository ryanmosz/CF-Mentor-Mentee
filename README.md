# Capital Factory Mentor Network

An AI-powered mentor-mentee matching platform built for the Capital Factory ecosystem. This platform connects experienced mentors with promising entrepreneurs through intelligent matching, seamless scheduling, and comprehensive profile management.

## 🚀 Features

- **AI-Powered Matching**: Intelligent algorithm that matches mentors and mentees based on expertise, goals, and compatibility
- **Smart Scheduling**: Integrated calendar management with automated booking and reminders
- **Rich Profiles**: Comprehensive profile system with LinkedIn integration and AI-powered tag suggestions
- **Reputation System**: Dynamic reputation scoring based on engagement and feedback
- **Admin Dashboard**: Complete analytics and user management tools
- **Mobile Responsive**: Fully responsive design for all devices

## 🛠 Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS with shadcn/ui components
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth with JWT
- **AI**: OpenAI embeddings for semantic matching
- **Testing**: Jest + Testing Library + Cypress
- **Deployment**: Vercel

## 📋 Prerequisites

- Node.js 18.17 or later
- npm or yarn
- Supabase account (for production)
- OpenAI API key (for AI features)

## 🏃‍♂️ Quick Start

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd capital-factory
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   ```bash
   cp .env.local.example .env.local
   # Edit .env.local with your configuration
   ```

4. **Start the development server**

   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## ⚙️ Environment Configuration

The platform supports both development (mock mode) and production (Supabase) configurations.

### Development Setup (Mock Mode)

Create `.env.local` with the following configuration:

```bash
# Development Mode - Uses mock data
MOCK_MODE=true

# Required placeholders (not used in mock mode)
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Auth Configuration
NEXTAUTH_SECRET=your-nextauth-secret
NEXTAUTH_URL=http://localhost:3000

# AI & External Services (optional in mock mode)
OPENAI_API_KEY=your-openai-api-key
AIRTABLE_API_KEY=your-airtable-api-key
```

### Production Setup (Supabase)

1. **Create Supabase Project**
   ```bash
   npx supabase start  # For local development
   # OR use cloud.supabase.com for production
   ```

2. **Run Database Migrations**
   ```bash
   npx supabase db push
   ```

3. **Update Environment Variables**
   ```bash
   # Production Mode
   MOCK_MODE=false
   
   # Supabase Configuration
   SUPABASE_URL=https://your-project-ref.supabase.co
   SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   
   # Required for Production
   OPENAI_API_KEY=your-openai-api-key
   AIRTABLE_API_KEY=your-airtable-api-key
   AIRTABLE_BASE_ID=your-airtable-base-id
   ```

### Database Schema

The platform uses a comprehensive PostgreSQL schema with:

- **Users**: Profile management with roles (admin/mentor/mentee)
- **Availability**: Time slot management with timezone support
- **Bookings**: Meeting scheduling with status tracking
- **Matches**: AI-powered mentor-mentee matching
- **Reputation**: Dynamic scoring system
- **Audit Logs**: Security and compliance tracking

### Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `MOCK_MODE` | Yes | Set to `true` for development, `false` for production |
| `SUPABASE_URL` | Production | Your Supabase project URL |
| `SUPABASE_ANON_KEY` | Production | Supabase anonymous public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Production | Supabase service role key (admin) |
| `NEXTAUTH_SECRET` | Yes | JWT signing secret |
| `NEXTAUTH_URL` | Yes | Application URL for auth callbacks |
| `OPENAI_API_KEY` | Optional | For AI-powered matching |
| `AIRTABLE_API_KEY` | Optional | For user validation |

## 📁 Project Structure

```
capital-factory/
├── app/                    # Next.js 14 App Router
│   ├── (auth)/            # Authentication pages
│   ├── api/               # API routes
│   ├── admin/             # Admin dashboard
│   ├── matches/           # Matching interface
│   ├── profile/           # Profile management
│   └── schedule/          # Calendar/scheduling
├── components/            # Reusable components
│   ├── ui/               # Basic UI components
│   ├── profile/          # Profile-specific components
│   ├── matching/         # Matching interface
│   ├── calendar/         # Calendar components
│   └── admin/            # Admin components
├── lib/                  # Utility libraries
│   ├── auth/            # Authentication helpers
│   ├── ai/              # AI/OpenAI integration
│   ├── matching/        # Matching algorithm
│   ├── mocks/           # Mock data generators
│   ├── schemas/         # Zod validation schemas
│   └── utils/           # General utilities
├── __tests__/           # Unit tests
├── cypress/             # E2E tests
└── scripts/             # Utility scripts
```

## 🧪 Development Scripts

```bash
# Development
npm run dev              # Start development server
npm run build           # Build for production
npm run start           # Start production server

# Code Quality
npm run lint            # Run ESLint
npm run lint:fix        # Fix ESLint issues
npm run type-check      # TypeScript type checking
npm run format          # Format code with Prettier
npm run format:check    # Check code formatting

# Testing
npm run test            # Run unit tests
npm run test:watch      # Run tests in watch mode
npm run test:coverage   # Run tests with coverage
npm run e2e             # Run E2E tests
npm run e2e:open        # Open Cypress UI

# Database
npm run seed            # Seed database with mock data
```

## 🧱 Architecture Overview

### Authentication Flow

1. User validation through Airtable integration
2. Supabase Auth for secure authentication
3. JWT tokens for session management
4. Role-based access control (Admin/Mentor/Mentee)

### Matching Algorithm

1. Profile analysis with OpenAI embeddings
2. Multi-factor scoring:
   - Tag overlap (40%)
   - Stage relevance (25%)
   - Reputation score (20%)
   - Availability (15%)
3. Caching layer for performance optimization

### Data Flow

1. Mock data generators for development
2. Supabase for production database
3. Real-time updates with subscriptions
4. File uploads to AWS S3

## 🔧 Configuration

### TypeScript Paths

The project uses custom path mapping for cleaner imports:

- `@/*` → Root directory
- `@/lib/*` → Library utilities
- `@/schemas/*` → Zod schemas
- `@/mocks/*` → Mock data

### ESLint & Prettier

Strict TypeScript and formatting rules are enforced:

- No unused variables
- Consistent code formatting
- Tailwind CSS class sorting
- Pre-commit hooks with lint-staged

## 🚢 Deployment

### Vercel (Recommended)

1. Connect your GitHub repository to Vercel
2. Configure environment variables in Vercel dashboard
3. Deploy automatically on git push

### Manual Deployment

```bash
npm run build
npm run start
```

## 🧪 Testing Strategy

### Unit Tests

- Component testing with React Testing Library
- Utility function testing with Jest
- Mock external services for isolated testing

### E2E Tests

- Critical user journeys with Cypress
- Authentication flows
- Matching and booking processes

### Performance Testing

- Lighthouse CI integration
- Bundle size monitoring
- Database query optimization

## 📈 Monitoring & Analytics

### Built-in Analytics

- User engagement tracking
- Match success rates
- Platform utilization metrics
- Response time monitoring

### External Integrations

- Vercel Analytics for performance
- Sentry for error tracking (optional)
- PostHog for user analytics (optional)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is proprietary software owned by Capital Factory.

## 📞 Support

For technical support or questions:

- Create an issue in the repository
- Contact the development team
- Check the documentation in `/docs`

---

Built with ❤️ for the Capital Factory community
