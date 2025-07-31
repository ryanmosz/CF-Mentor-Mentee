# AMP Development Prompt: Capital Factory Mentor-Mentee Matching Platform

## Project Overview

You are tasked with implementing an MVP for Capital Factory's AI-powered mentor-mentee matching platform. This system will replace Union.vc with superior matching capabilities, streamlined scheduling, and reputation-based access control. The MVP must be fully functional with mock data and ready for demonstration.

## Planning Documents Overview

### 1. `req-doc.md` - Product Requirements Document

**Purpose**: The source of truth for all features and requirements
**Key Points**:

- 500+ users (200 mentors, 280 mentees, 20 staff)
- AI-powered matching using tag overlap, stage relevance, reputation
- Calendar integration with availability management
- Reputation system (0-10 scale) based on passive feedback
- Target: >75% mentor utilization
- Must integrate with Airtable for user authentication

### 2. `development-decisions-streamlined.md` - Architecture Decisions

**Purpose**: All technical decisions made for rapid MVP development
**Key Decisions**:

- **Frontend**: Next.js 14 on Vercel
- **Backend**: Supabase (PostgreSQL, Auth, Realtime, Storage)
- **AI**: OpenAI API for embeddings and matching
- **UI**: Shadcn/ui with Tailwind CSS
- **Type Safety**: TypeScript everywhere
- **Testing**: Jest + Playwright (70% coverage target)

### 3. `tasks-mvp-development.md` - Complete Task List

**Purpose**: Your primary guide - 53 detailed subtasks across 9 stages
**Structure**:

- Each task has complexity rating (1-10)
- Specific file paths listed
- Dependencies clearly ordered
- Follow tasks sequentially within each stage

## Development Instructions for AMP

### Primary Directive

Follow `tasks-mvp-development.md` systematically. Each task is designed to be independently completable and testable.

### Multi-Agent Strategy

Spin up parallel agents for:

1. **Frontend Agent**: UI components, pages, layouts
2. **Backend Agent**: Database schema, API routes, Supabase functions
3. **Mock Data Agent**: Generators for all 13 external data sources
4. **Testing Agent**: Write tests as components are created
5. **Integration Agent**: Connect frontend to backend services

### Autonomous Development Guidelines

#### What You CAN Do Now:

1. **Stage 1**: Complete all environment setup except Supabase project creation
   - Initialize Next.js with TypeScript
   - Set up folder structure
   - Configure ESLint, Prettier
   - Create GitHub repository structure

2. **Stage 2**: Build entire mock infrastructure
   - Design database schema (create SQL files)
   - Build all mock data generators
   - Create data abstraction interfaces
   - Write seed scripts

3. **Frontend Development**:
   - Create all React components
   - Build all pages and layouts
   - Implement UI with Shadcn/ui
   - Add forms and validation

4. **Backend Logic**:
   - Write API routes
   - Create utility functions
   - Build matching algorithms
   - Implement business logic

5. **Testing**:
   - Write unit tests for all utilities
   - Create component tests
   - Build E2E test scenarios

#### What Requires Human Intervention:

Create a file `HUMAN_TASKS_REQUIRED.md` listing:

1. Supabase project creation and keys
2. OpenAI API key configuration
3. Vercel deployment connection
4. Environment variables setup
5. OAuth app configuration (if needed)

### Mock Data Requirements

All external data sources must be mocked. Reference the original planning docs for specifications:

- Airtable users (authentication list)
- LinkedIn profiles (professional data)
- Pitch.vc (startup information)
- Calendar services (availability)
- Email/SMS services (notifications)

### Code Quality Standards

1. **TypeScript**: Strict mode, no `any` types
2. **Components**: Functional components with proper types
3. **State**: Use React hooks and Zustand for complex state
4. **Styling**: Tailwind utility classes, consistent spacing
5. **Testing**: Test critical paths, mock all external dependencies

### File Organization

Follow the structure in `tasks-mvp-development.md`:

```
app/
  ├── (auth)/
  ├── profile/
  ├── matches/
  ├── schedule/
  ├── admin/
  └── api/
components/
  ├── profile/
  ├── matching/
  ├── calendar/
  └── admin/
lib/
  ├── supabase/
  ├── mocks/
  ├── ai/
  └── utils/
```

### Progress Tracking

1. Update `tasks-mvp-development.md` marking completed tasks with `[x]`
2. Create `PROGRESS_REPORT.md` with:
   - Completed stages/tasks
   - Current blockers
   - Next priorities
   - Any architectural decisions made

### Cursor Rules to Follow

1. One subtask at a time
2. Mark tasks complete immediately when done
3. Update file lists as you create them
4. Test as you build
5. Document any deviations from plan

### Priority Order for Autonomous Work

1. **First**: Environment setup (what can be done without keys)
2. **Second**: Mock data infrastructure (enables everything else)
3. **Third**: Database schema and types
4. **Fourth**: Authentication flow (minus Supabase setup)
5. **Fifth**: Core UI components and pages
6. **Sixth**: Business logic and algorithms

### Expected Deliverables

By the time the human returns, aim to have:

1. Complete project structure
2. All mock data generators functional
3. Database schema designed
4. Most React components built
5. API route shells created
6. Test infrastructure ready
7. Clear documentation of what needs human input

### Remember

- This is an MVP - choose simple, working solutions
- Mock everything external
- The system should feel production-ready despite using mock data
- Every feature from the PRD must be implemented
- Reputation scores are 0-10 (mock users get 5-9)

## Start Immediately

Begin with Stage 1, Task 1.1 and work systematically through the task list. Create parallel work streams where tasks don't have dependencies. Document everything in the appropriate files.

Good luck! The human is counting on significant progress when they wake up.
