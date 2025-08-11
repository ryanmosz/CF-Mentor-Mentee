// Mock Authentication Tokens
import { User } from '../auth/helpers'

export interface MockAuthToken {
  token: string
  userId: string
  user: User
  expiresAt: Date
}

// Predefined mock tokens for testing (as specified in AGENT.md)
export const MOCK_TOKENS: Record<string, MockAuthToken> = {
  'mentor-token-sarah': {
    token: 'mentor-token-sarah',
    userId: '550e8400-e29b-41d4-a716-446655440001',
    user: {
      id: '550e8400-e29b-41d4-a716-446655440001',
      email: 'sarah.chen@techstartup.com',
      role: 'mentor',
      firstName: 'Sarah',
      lastName: 'Chen'
    },
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
  },
  
  'mentor-token-mike': {
    token: 'mentor-token-mike',
    userId: '550e8400-e29b-41d4-a716-446655440002',
    user: {
      id: '550e8400-e29b-41d4-a716-446655440002',
      email: 'mike.rodriguez@growthcorp.com',
      role: 'mentor',
      firstName: 'Mike',
      lastName: 'Rodriguez'
    },
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
  },
  
  'mentor-token-jennifer': {
    token: 'mentor-token-jennifer',
    userId: '550e8400-e29b-41d4-a716-446655440003',
    user: {
      id: '550e8400-e29b-41d4-a716-446655440003',
      email: 'jennifer.kim@financecorp.com',
      role: 'mentor',
      firstName: 'Jennifer',
      lastName: 'Kim'
    },
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
  },
  
  'mentee-token-alex': {
    token: 'mentee-token-alex',
    userId: '550e8400-e29b-41d4-a716-446655440004',
    user: {
      id: '550e8400-e29b-41d4-a716-446655440004',
      email: 'alex.thompson@edutech.com',
      role: 'mentee',
      firstName: 'Alex',
      lastName: 'Thompson'
    },
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
  },
  
  'mentee-token-maria': {
    token: 'mentee-token-maria',
    userId: '550e8400-e29b-41d4-a716-446655440005',
    user: {
      id: '550e8400-e29b-41d4-a716-446655440005',
      email: 'maria.gonzalez@retailtech.com',
      role: 'mentee',
      firstName: 'Maria',
      lastName: 'Gonzalez'
    },
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
  },
  
  'mentee-token-david': {
    token: 'mentee-token-david',
    userId: '550e8400-e29b-41d4-a716-446655440006',
    user: {
      id: '550e8400-e29b-41d4-a716-446655440006',
      email: 'david.park@healthtech.com',
      role: 'mentee',
      firstName: 'David',
      lastName: 'Park'
    },
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
  },
  
  'admin-token': {
    token: 'admin-token',
    userId: '550e8400-e29b-41d4-a716-446655440000',
    user: {
      id: '550e8400-e29b-41d4-a716-446655440000',
      email: 'admin@capitalfactory.com',
      role: 'admin',
      firstName: 'Admin',
      lastName: 'User'
    },
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
  }
}

export function validateMockToken(token: string): MockAuthToken | null {
  const mockToken = MOCK_TOKENS[token]
  if (!mockToken) return null
  
  if (mockToken.expiresAt < new Date()) return null
  
  return mockToken
}

export function generateMockToken(userId: string): string {
  const timestamp = Date.now()
  return `mock-token-${userId}-${timestamp}`
}

export function getUserByToken(token: string): User | null {
  const mockToken = validateMockToken(token)
  return mockToken?.user || null
}
