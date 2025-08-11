# Capital Factory Platform - Testing Guide

This guide covers the comprehensive testing strategy for the Capital Factory mentoring platform, including setup, execution, and CI/CD integration.

## Table of Contents

1. [Testing Architecture](#testing-architecture)
2. [Test Types and Coverage](#test-types-and-coverage)
3. [Setup and Configuration](#setup-and-configuration)
4. [Running Tests](#running-tests)
5. [Integration Testing](#integration-testing)
6. [Performance Testing](#performance-testing)
7. [End-to-End Testing](#end-to-end-testing)
8. [CI/CD Integration](#cicd-integration)
9. [Test Data Management](#test-data-management)
10. [Troubleshooting](#troubleshooting)

## Testing Architecture

The testing strategy follows a comprehensive pyramid approach:

```
    E2E Tests (Cypress)
        ↑
    Integration Tests (Jest)
        ↑
    Unit Tests (Jest)
        ↑
    API Tests (Supertest)
```

### Test Stack

- **Unit Testing**: Jest with React Testing Library
- **Integration Testing**: Jest with custom API helpers
- **E2E Testing**: Cypress for full user workflows
- **Performance Testing**: Custom performance tracking utilities
- **API Testing**: Jest with fetch-based API helpers

## Test Types and Coverage

### 1. Integration Tests (`__tests__/integration/`)

#### Authentication Flow (`auth-flow.test.ts`)
- User registration and login workflows
- Role-based access control (RBAC)
- Enhanced authentication features (rate limiting, session validation)
- Error handling and security headers

#### User Onboarding (`user-onboarding.test.ts`)
- Complete onboarding workflow from registration to profile completion
- Profile completion tracking and suggestions
- Tag management and AI suggestions
- Availability setup and validation
- Profile analytics and insights

#### Matching Flow (`matching-flow.test.ts`)
- AI-powered matching engine functionality
- Match interaction workflows (interest, connection, rejection)
- Quality scoring and reasoning
- Geographic and preference matching
- Caching and performance optimization

#### Booking Lifecycle (`booking-lifecycle.test.ts`)
- Complete booking workflow from creation to completion
- Conflict detection and availability checking
- Modification and cancellation handling
- Feedback submission and reputation updates

#### Admin Operations (`admin-operations.test.ts`)
- User management and bulk operations
- Platform analytics and reporting
- Audit logging and compliance
- System health monitoring
- Access control and security

#### Performance Testing (`performance.test.ts`)
- API response time benchmarks
- Concurrent request handling
- Database performance under load
- Caching effectiveness
- Memory usage and resource optimization

### 2. End-to-End Tests (`cypress/e2e/`)

#### User Workflows (`user-workflows.cy.ts`)
- Complete user registration and onboarding flows
- Mentor-mentee matching and connection processes
- Booking creation and management
- Feedback and rating submission
- Profile and availability management
- Dashboard interactions and analytics
- Error handling and edge cases
- Responsive design validation

## Setup and Configuration

### Prerequisites

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
```

### Environment Configuration

```bash
# Test Database (if needed)
SUPABASE_URL=your_test_supabase_url
SUPABASE_ANON_KEY=your_test_anon_key

# Mock Services
OPENAI_API_KEY=mock_key_for_testing
AIRTABLE_API_KEY=mock_key_for_testing

# Test Configuration
NODE_ENV=test
NEXTAUTH_SECRET=test_secret_key
```

### Jest Configuration

The testing setup uses Next.js Jest configuration with custom settings:

```javascript
// jest.config.js
const nextJest = require('next/jest')

const createJestConfig = nextJest({
  dir: './',
})

const customJestConfig = {
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  testEnvironment: 'jsdom',
  moduleNameMapping: {
    '^@/(.*)$': '<rootDir>/$1',
  },
  collectCoverageFrom: [
    'app/**/*.{js,jsx,ts,tsx}',
    'components/**/*.{js,jsx,ts,tsx}',
    'lib/**/*.{js,jsx,ts,tsx}',
  ],
}

module.exports = createJestConfig(customJestConfig)
```

## Running Tests

### Quick Commands

```bash
# Run all tests
npm run test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run integration tests only
npm run test -- --testPathPattern=integration

# Run specific test file
npm run test -- auth-flow.test.ts

# Run E2E tests
npm run e2e

# Run E2E tests in interactive mode
npm run e2e:open
```

### Development Server for E2E Tests

```bash
# Start development server
npm run dev

# In another terminal, run E2E tests
npm run e2e
```

## Integration Testing

### Test Structure

Integration tests are organized by workflow and use a helper class for API interactions:

```typescript
import { APITestHelper, TEST_USERS } from './setup';

describe('Workflow Name Integration', () => {
  let api: APITestHelper;

  beforeAll(() => {
    api = new APITestHelper();
  });

  it('should complete workflow successfully', async () => {
    const response = await api.makeRequest('/api/endpoint', {
      method: 'POST',
      body: { data: 'test' },
      token: TEST_USERS.MENTEE.token,
    });
    
    expect(response.status).toBe(200);
    expect(response.data.success).toBe(true);
  });
});
```

### Test Users and Data

Pre-configured test users are available:

```typescript
// Mentors
TEST_USERS.SARAH    // VP Engineering
TEST_USERS.MIKE     // Head of Growth
TEST_USERS.JENNIFER // CFO

// Mentees
TEST_USERS.ALEX     // CEO, EduTech
TEST_USERS.MARIA    // Founder, RetailTech
TEST_USERS.DAVID    // CTO, HealthTech

// Admin
TEST_USERS.ADMIN    // Admin user
```

### API Testing Patterns

```typescript
// Authentication testing
const response = await api.login(email, password);
expect(response.status).toBe(200);
expect(response.data.data.token).toBeDefined();

// Protected endpoint testing
const protectedResponse = await api.getProfile(userId, token);
expect(protectedResponse.status).toBe(200);

// Error handling testing
const errorResponse = await api.makeRequest('/api/endpoint', {
  body: { invalid: 'data' },
});
expect(errorResponse.status).toBe(400);
expect(errorResponse.data.error.code).toBe('VALIDATION_ERROR');
```

## Performance Testing

### Performance Tracking

The performance testing system tracks multiple metrics:

```typescript
import { PerformanceTracker } from './setup';

const tracker = new PerformanceTracker();

await tracker.track('operation_name', async () => {
  return api.someOperation();
});

// Get metrics
const averageTime = tracker.getAverageDuration('operation_name');
const successRate = tracker.getSuccessRate('operation_name');
```

### Performance Benchmarks

| Operation | Max Response Time | Success Rate |
|-----------|------------------|--------------|
| Authentication | 500ms | 100% |
| Profile Retrieval | 300ms | 100% |
| Matching Engine | 2000ms | 100% |
| Booking Creation | 800ms | 100% |
| Admin Analytics | 2000ms | 100% |

### Load Testing

```typescript
// Concurrent request testing
const requests = Array(20).fill(null).map(() =>
  api.makeRequest('/api/endpoint', { token })
);

const results = await Promise.all(requests);
const successRate = results.filter(r => r.status === 200).length / results.length;
expect(successRate).toBeGreaterThan(0.95); // 95% success rate
```

## End-to-End Testing

### Cypress Configuration

```typescript
// cypress.config.ts
export default defineConfig({
  e2e: {
    baseUrl: 'http://localhost:3000',
    viewportWidth: 1280,
    viewportHeight: 720,
    video: false,
    screenshotOnRunFailure: true,
  },
});
```

### Test Data Attributes

Use data-testid attributes for reliable element selection:

```jsx
// Component
<button data-testid="submit-button">Submit</button>

// Test
cy.get('[data-testid="submit-button"]').click();
```

### Common E2E Patterns

```typescript
// Login flow
cy.visit('/login');
cy.get('[data-testid="email-input"]').type('test@example.com');
cy.get('[data-testid="password-input"]').type('password123');
cy.get('[data-testid="login-submit"]').click();
cy.url().should('include', '/dashboard');

// Form submission
cy.get('[data-testid="form"]').within(() => {
  cy.get('[data-testid="input-field"]').type('value');
  cy.get('[data-testid="submit"]').click();
});

// API mocking
cy.intercept('GET', '/api/profiles', { fixture: 'profiles.json' });
```

## CI/CD Integration

### GitHub Actions Workflow

Create `.github/workflows/test.yml`:

```yaml
name: Tests

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  unit-integration-tests:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run type checking
        run: npm run type-check
      
      - name: Run linting
        run: npm run lint
      
      - name: Run unit and integration tests
        run: npm run test:coverage
        env:
          NODE_ENV: test
      
      - name: Upload coverage reports
        uses: codecov/codecov-action@v3

  e2e-tests:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Build application
        run: npm run build
      
      - name: Start server
        run: npm start &
        
      - name: Wait for server
        run: npx wait-on http://localhost:3000
      
      - name: Run Cypress tests
        uses: cypress-io/github-action@v5
        with:
          browser: chrome
          record: true
        env:
          CYPRESS_RECORD_KEY: ${{ secrets.CYPRESS_RECORD_KEY }}

  performance-tests:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Start server
        run: npm run dev &
        
      - name: Wait for server
        run: npx wait-on http://localhost:3000
      
      - name: Run performance tests
        run: npm run test -- --testPathPattern=performance
        
      - name: Generate performance report
        run: node scripts/generate-performance-report.js
```

### Pre-commit Hooks

```bash
# .husky/pre-commit
#!/usr/bin/env sh
. "$(dirname -- "$0")/_/husky.sh"

npm run lint
npm run type-check
npm run test -- --passWithNoTests --findRelatedTests $(git diff --cached --name-only --diff-filter=ACM | grep -E '\.(ts|tsx|js|jsx)$' | tr '\n' ' ')
```

### Quality Gates

Set up quality gates in your CI/CD:

- **Test Coverage**: Minimum 80% coverage
- **Performance**: API endpoints under response time limits
- **E2E Tests**: All critical user journeys pass
- **Security**: No high-severity vulnerabilities

## Test Data Management

### Mock Data Strategy

Use consistent mock data across test environments:

```typescript
// Mock users
export const MOCK_USERS = {
  mentor: {
    id: 'mentor-id-1',
    email: 'mentor@test.com',
    role: 'mentor',
    // ... other properties
  },
  mentee: {
    id: 'mentee-id-1', 
    email: 'mentee@test.com',
    role: 'mentee',
    // ... other properties
  },
};

// Test data generators
export const generateTestProfile = (overrides = {}) => ({
  name: 'Test User',
  email: 'test@example.com',
  bio: 'Test bio for integration testing',
  tags: ['testing', 'integration'],
  ...overrides,
});
```

### Database Seeding

For integration tests with real databases:

```typescript
// Setup test database
beforeAll(async () => {
  await seedTestDatabase();
});

afterAll(async () => {
  await cleanupTestDatabase();
});
```

## Troubleshooting

### Common Issues

#### 1. Test Timeouts

```typescript
// Increase timeout for slow operations
jest.setTimeout(30000); // 30 seconds

// Or per test
it('slow operation', async () => {
  // test code
}, 30000);
```

#### 2. API Connection Issues

```typescript
// Check if development server is running
const healthCheck = await fetch('http://localhost:3000/api/health');
expect(healthCheck.status).toBe(200);
```

#### 3. Cypress Test Failures

```bash
# Debug mode
npm run e2e:open

# Run specific test
npx cypress run --spec "cypress/e2e/user-workflows.cy.ts"

# Clear cache
npx cypress cache clear
```

#### 4. Memory Issues in Performance Tests

```typescript
// Force garbage collection
if (global.gc) {
  global.gc();
}

// Monitor memory usage
const memoryUsage = process.memoryUsage();
console.log('Memory usage:', memoryUsage);
```

### Debug Configuration

```typescript
// Debug Jest tests
node --inspect-brk node_modules/.bin/jest --runInBand

// Debug Cypress tests
DEBUG=cypress:* npm run e2e
```

### Performance Monitoring

```typescript
// Add performance monitoring to CI
const performanceReport = {
  averageResponseTime: tracker.getAverageDuration(),
  successRate: tracker.getSuccessRate(),
  memoryUsage: process.memoryUsage(),
};

console.log('Performance Report:', performanceReport);
```

## Best Practices

### Test Organization

1. **Group Related Tests**: Organize tests by feature/workflow
2. **Use Descriptive Names**: Test names should clearly describe the scenario
3. **Setup and Teardown**: Clean up after tests to ensure isolation
4. **Mock External Services**: Use mocks for external API calls
5. **Test Edge Cases**: Include error conditions and boundary cases

### Performance Testing

1. **Set Realistic Benchmarks**: Based on user expectations and business requirements
2. **Test Under Load**: Simulate realistic concurrent usage
3. **Monitor Trends**: Track performance over time
4. **Profile Bottlenecks**: Identify and address performance issues

### E2E Testing

1. **Test Critical Paths**: Focus on core user journeys
2. **Use Page Objects**: Organize UI interactions into reusable objects
3. **Handle Async Operations**: Wait for elements and operations properly
4. **Test Different Browsers**: Ensure cross-browser compatibility

This testing guide ensures comprehensive coverage of all system functionality while maintaining development velocity and code quality.
