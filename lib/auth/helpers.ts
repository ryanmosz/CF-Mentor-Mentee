import { NextRequest } from 'next/server'
import { getUserByToken } from '../mocks/auth-tokens'
import { validateJWT, getUserFromJWT } from './jwt'
import { getUserById, isSupabaseConfigured } from './supabase'
import { logAuthEvent, logSecurityEvent, AuditAction } from './audit'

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
  const authHeader = request.headers.get('authorization')
  const ipAddress = getClientIP(request)
  const userAgent = request.headers.get('user-agent') || undefined
  const requestId = request.headers.get('x-request-id') || undefined

  // Check for authorization header
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    // For development with mock data, allow some routes without explicit auth
    if (process.env.NODE_ENV === 'development' || process.env.USE_MOCK_DATA === 'true') {
      const mockUser = {
        id: 'mock-user-id',
        email: 'mock@example.com',
        role: 'mentee' as const,
        firstName: 'Mock',
        lastName: 'User',
      }

      await logAuthEvent(
        mockUser,
        AuditAction.LOGIN,
        true,
        { method: 'mock-fallback', route: request.nextUrl.pathname },
        ipAddress,
        userAgent,
        requestId
      )

      return { user: mockUser }
    }

    await logSecurityEvent(
      {
        id: 'anonymous',
        email: 'anonymous',
        role: 'mentee',
        firstName: 'Anonymous',
        lastName: 'User',
      },
      AuditAction.UNAUTHORIZED_ACCESS,
      {
        route: request.nextUrl.pathname,
        reason: 'No authorization header',
      },
      ipAddress,
      userAgent,
      requestId
    )

    return {
      user: null,
      error: 'No authorization token provided',
    }
  }

  const token = authHeader.substring(7)

  // For development with mock data, check mock tokens first
  if (process.env.NODE_ENV === 'development' || process.env.USE_MOCK_DATA === 'true') {
    const mockUser = getUserByToken(token)
    if (mockUser) {
      await logAuthEvent(
        mockUser,
        AuditAction.LOGIN,
        true,
        { method: 'mock-token', route: request.nextUrl.pathname },
        ipAddress,
        userAgent,
        requestId
      )
      return { user: mockUser }
    }

    // If not a mock token, try JWT validation
    const jwtValidation = validateJWT(token)
    if (jwtValidation.valid && jwtValidation.payload) {
      const user = getUserFromJWT(jwtValidation.payload)
      
      await logAuthEvent(
        user,
        AuditAction.LOGIN,
        true,
        { method: 'jwt', route: request.nextUrl.pathname },
        ipAddress,
        userAgent,
        requestId
      )
      
      return { user }
    }

    await logAuthEvent(
      null,
      AuditAction.LOGIN_FAILED,
      false,
      { method: 'mock/jwt', route: request.nextUrl.pathname, reason: 'Invalid token' },
      ipAddress,
      userAgent,
      requestId,
      'Invalid mock token or JWT'
    )

    return {
      user: null,
      error: 'Invalid mock token or JWT',
    }
  }

  // Production JWT validation
  try {
    const jwtValidation = validateJWT(token)
    
    if (!jwtValidation.valid) {
      await logAuthEvent(
        null,
        AuditAction.LOGIN_FAILED,
        false,
        { method: 'jwt', route: request.nextUrl.pathname, reason: jwtValidation.error },
        ipAddress,
        userAgent,
        requestId,
        jwtValidation.error
      )

      return {
        user: null,
        error: jwtValidation.error || 'Invalid token',
      }
    }

    if (!jwtValidation.payload) {
      return {
        user: null,
        error: 'Invalid token payload',
      }
    }

    const user = getUserFromJWT(jwtValidation.payload)

    // Optionally verify user still exists in Supabase
    if (isSupabaseConfigured()) {
      const dbUser = await getUserById(user.id)
      if (!dbUser) {
        await logSecurityEvent(
          user,
          AuditAction.SUSPICIOUS_ACTIVITY,
          {
            reason: 'JWT valid but user not found in database',
            route: request.nextUrl.pathname,
          },
          ipAddress,
          userAgent,
          requestId
        )

        return {
          user: null,
          error: 'User not found',
        }
      }
    }

    await logAuthEvent(
      user,
      AuditAction.LOGIN,
      true,
      { method: 'jwt', route: request.nextUrl.pathname },
      ipAddress,
      userAgent,
      requestId
    )

    return { user }
  } catch (error) {
    await logAuthEvent(
      null,
      AuditAction.LOGIN_FAILED,
      false,
      { method: 'jwt', route: request.nextUrl.pathname, reason: 'System error' },
      ipAddress,
      userAgent,
      requestId,
      error instanceof Error ? error.message : 'Unknown error'
    )

    return {
      user: null,
      error: 'Authentication failed',
    }
  }
}

/**
 * Extract client IP address from request
 */
function getClientIP(request: NextRequest): string | undefined {
  // Check various headers that might contain the real IP
  const xForwardedFor = request.headers.get('x-forwarded-for')
  const xRealIP = request.headers.get('x-real-ip')
  const cfConnectingIP = request.headers.get('cf-connecting-ip')
  
  if (xForwardedFor) {
    // X-Forwarded-For can contain multiple IPs, take the first one
    return xForwardedFor.split(',')[0].trim()
  }
  
  if (xRealIP) {
    return xRealIP
  }
  
  if (cfConnectingIP) {
    return cfConnectingIP
  }
  
  return undefined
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

// Authentication wrapper for API routes
export async function authenticateRequest(request: NextRequest): Promise<{ success: boolean; user?: User; error?: string }> {
  const authResult = await validateAuth(request)
  
  if (authResult.user) {
    return { success: true, user: authResult.user }
  }
  
  return { success: false, error: authResult.error || 'Authentication failed' }
}

// Extract user ID from request
export function extractUserId(request: NextRequest): string | null {
  const authHeader = request.headers.get('authorization')
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null
  }
  
  const token = authHeader.substring(7)
  const user = getUserByToken(token)
  
  return user?.id || null
}

export async function validateAirtableUser(
  email: string
): Promise<AirtableUser | null> {
  // For development with mock data, use comprehensive mock user database
  if (process.env.NODE_ENV === 'development' || process.env.USE_MOCK_DATA === 'true') {
    const { mockUsers } = await import('../mocks/users')
    const user = mockUsers.getUserByEmail(email)
    
    if (user) {
      return {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        company: user.company,
        status: user.status,
        profileCompleteness: user.profileCompleteness,
      }
    }
    
    return null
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
