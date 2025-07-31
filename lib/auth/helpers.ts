import { NextRequest } from 'next/server'

export interface User {
  id: string
  email: string
  role: 'mentor' | 'mentee' | 'admin'
  firstName: string
  lastName: string
}

export interface AuthResult {
  user: User | null
  error?: string
}

export async function validateAuth(request: NextRequest): Promise<AuthResult> {
  // For development with mock data, allow all requests
  if (process.env.USE_MOCK_DATA === 'true') {
    return {
      user: {
        id: 'mock-user-id',
        email: 'mock@example.com',
        role: 'mentee',
        firstName: 'Mock',
        lastName: 'User',
      },
    }
  }

  // Extract auth token from header
  const authHeader = request.headers.get('authorization')
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return {
      user: null,
      error: 'No authorization token provided',
    }
  }

  const _token = authHeader.substring(7)

  try {
    // In production, this would validate JWT with Supabase
    // For now, return mock data or handle token validation

    // TODO: Implement actual JWT validation with Supabase
    return {
      user: null,
      error: 'Authentication not yet implemented - use mock data',
    }
  } catch (error) {
    return {
      user: null,
      error: 'Invalid token',
    }
  }
}

export function generateMockToken(): string {
  return `mock-token-${Date.now()}`
}

export interface AirtableUser {
  id: string
  email: string
  firstName: string
  lastName: string
  role: 'mentor' | 'mentee' | 'admin'
  company?: string
  status: 'active' | 'inactive' | 'pending'
  profileCompleteness: number
}

export async function validateAirtableUser(
  email: string
): Promise<AirtableUser | null> {
  // For development with mock data
  if (process.env.USE_MOCK_DATA === 'true') {
    const mockUsers: AirtableUser[] = [
      {
        id: 'user-1',
        email: 'sarah.chen@techstartup.com',
        firstName: 'Sarah',
        lastName: 'Chen',
        role: 'mentor',
        company: 'TechStartup Inc',
        status: 'active',
        profileCompleteness: 90,
      },
      {
        id: 'user-2',
        email: 'alex.thompson@example.com',
        firstName: 'Alex',
        lastName: 'Thompson',
        role: 'mentee',
        company: 'Innovation Labs',
        status: 'active',
        profileCompleteness: 75,
      },
    ]

    return mockUsers.find((user) => user.email === email) || null
  }

  // TODO: Implement actual Airtable API validation
  try {
    // This would make an API call to Airtable to validate the user
    // For now, return null to indicate user not found
    return null
  } catch (error) {
    console.error('Airtable validation error:', error)
    return null
  }
}
