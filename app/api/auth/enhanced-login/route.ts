import { NextRequest } from 'next/server'
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
} from '@/lib/utils/responses'
import { parseRequestBody } from '@/lib/utils/responses'
import { loginSchema } from '@/lib/auth/schemas'
import { 
  signInWithSupabase,
  logAuthEvent,
  AuditAction,
  rateLimit,
  createCorsResponse
} from '@/lib/auth'
import { z } from 'zod'

function getClientInfo(request: NextRequest) {
  return {
    ipAddress: request.headers.get('x-forwarded-for')?.split(',')[0] || 
               request.headers.get('x-real-ip') || 
               undefined,
    userAgent: request.headers.get('user-agent') || undefined,
    requestId: request.headers.get('x-request-id') || undefined,
  }
}

// Rate limiting for login attempts
const loginRateLimit = rateLimit({
  maxRequests: 5, // 5 attempts
  windowMs: 15 * 60 * 1000, // 15 minutes
  keyGenerator: (request) => {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0] || 
               request.headers.get('x-real-ip') || 
               'unknown'
    return `login:${ip}`
  }
})

export async function POST(request: NextRequest) {
  const clientInfo = getClientInfo(request)
  
  try {
    // Apply rate limiting
    const rateLimitResponse = await loginRateLimit(request)
    if (rateLimitResponse) {
      await logAuthEvent(
        null,
        AuditAction.LOGIN_FAILED,
        false,
        { 
          reason: 'Rate limit exceeded',
          ipAddress: clientInfo.ipAddress
        },
        clientInfo.ipAddress,
        clientInfo.userAgent,
        clientInfo.requestId,
        'Too many login attempts'
      )
      return rateLimitResponse
    }

    const body = await parseRequestBody(request, loginSchema)

    // Use the enhanced Supabase auth system (with mock fallback)
    const authResult = await signInWithSupabase(
      body.email,
      body.password,
      clientInfo.ipAddress,
      clientInfo.userAgent,
      clientInfo.requestId
    )

    if (!authResult.user) {
      return errorResponse(
        new Error(authResult.error || 'Authentication failed'),
        'AUTHENTICATION_FAILED',
        401
      )
    }

    // Success response with security headers
    const response = successResponse({
      success: true,
      user: {
        id: authResult.user.id,
        email: authResult.user.email,
        firstName: authResult.user.firstName,
        lastName: authResult.user.lastName,
        role: authResult.user.role,
      },
      token: authResult.token,
      refreshToken: authResult.refreshToken,
      message: 'Login successful',
      metadata: {
        loginTime: new Date().toISOString(),
        tokenExpiresIn: '7d',
      }
    })

    // Add security headers
    response.headers.set('X-Content-Type-Options', 'nosniff')
    response.headers.set('X-Frame-Options', 'DENY')
    response.headers.set('X-XSS-Protection', '1; mode=block')
    
    return response

  } catch (error) {
    // Log failed authentication attempt
    await logAuthEvent(
      null,
      AuditAction.LOGIN_FAILED,
      false,
      { 
        reason: 'System error',
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      clientInfo.ipAddress,
      clientInfo.userAgent,
      clientInfo.requestId,
      error instanceof Error ? error.message : 'Unknown error'
    )

    if (error instanceof z.ZodError) {
      return validationErrorResponse(error)
    }
    return errorResponse(error)
  }
}

// Handle CORS preflight
export async function OPTIONS(_request: NextRequest) {
  return createCorsResponse(null, 200)
}
