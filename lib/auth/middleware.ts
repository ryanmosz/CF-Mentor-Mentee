import { NextRequest, NextResponse } from 'next/server'
import { validateAuth, User } from './helpers'
import { hasPermission, canAccessResource, Permission, ResourceAccess } from './rbac'
import { logSecurityEvent, AuditAction } from './audit'

export interface ProtectedRouteConfig {
  requiredPermission?: Permission
  requiredRole?: 'admin' | 'mentor' | 'mentee'
  resourceAccess?: Omit<ResourceAccess, 'userId'>
  allowSelf?: boolean // Allow users to access their own resources
}

/**
 * Enhanced middleware function with RBAC support
 */
export async function withAuth(
  request: NextRequest,
  config?: ProtectedRouteConfig
): Promise<{ user: User; response?: NextResponse }> {
  const authResult = await validateAuth(request)
  
  if (!authResult.user) {
    return {
      user: authResult.user!,
      response: NextResponse.json(
        {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: authResult.error || 'Authentication required',
          },
        },
        { status: 401 }
      ),
    }
  }

  const user = authResult.user

  // If no specific config, just return authenticated user
  if (!config) {
    return { user }
  }

  // Check role requirement
  if (config.requiredRole && user.role !== config.requiredRole && user.role !== 'admin') {
    await logSecurityEvent(
      user,
      AuditAction.UNAUTHORIZED_ACCESS,
      {
        route: request.nextUrl.pathname,
        requiredRole: config.requiredRole,
        userRole: user.role,
        reason: 'Insufficient role privileges',
      },
      getClientIP(request),
      request.headers.get('user-agent') || undefined,
      request.headers.get('x-request-id') || undefined
    )

    return {
      user,
      response: NextResponse.json(
        {
          success: false,
          error: {
            code: 'FORBIDDEN',
            message: 'Insufficient privileges',
          },
        },
        { status: 403 }
      ),
    }
  }

  // Check permission requirement
  if (config.requiredPermission && !hasPermission(user, config.requiredPermission)) {
    await logSecurityEvent(
      user,
      AuditAction.UNAUTHORIZED_ACCESS,
      {
        route: request.nextUrl.pathname,
        requiredPermission: config.requiredPermission,
        userRole: user.role,
        reason: 'Missing required permission',
      },
      getClientIP(request),
      request.headers.get('user-agent') || undefined,
      request.headers.get('x-request-id') || undefined
    )

    return {
      user,
      response: NextResponse.json(
        {
          success: false,
          error: {
            code: 'FORBIDDEN',
            message: 'Insufficient permissions',
          },
        },
        { status: 403 }
      ),
    }
  }

  // Check resource access
  if (config.resourceAccess) {
    const resourceId = extractResourceId(request, config.resourceAccess.resource)
    
    // Allow self-access if configured and resource belongs to user
    if (config.allowSelf && resourceId === user.id) {
      return { user }
    }

    const resourceAccess: ResourceAccess = {
      ...config.resourceAccess,
      userId: user.id,
      resourceId,
    }

    if (!canAccessResource(user, resourceAccess)) {
      await logSecurityEvent(
        user,
        AuditAction.UNAUTHORIZED_ACCESS,
        {
          route: request.nextUrl.pathname,
          resource: config.resourceAccess.resource,
          resourceId,
          action: config.resourceAccess.action,
          userRole: user.role,
          reason: 'Resource access denied',
        },
        getClientIP(request),
        request.headers.get('user-agent') || undefined,
        request.headers.get('x-request-id') || undefined
      )

      return {
        user,
        response: NextResponse.json(
          {
            success: false,
            error: {
              code: 'FORBIDDEN',
              message: 'Access to this resource is denied',
            },
          },
          { status: 403 }
        ),
      }
    }
  }

  return { user }
}

/**
 * Admin-only route protection
 */
export async function requireAdmin(request: NextRequest): Promise<{ user: User; response?: NextResponse }> {
  return withAuth(request, { requiredRole: 'admin' })
}

/**
 * Mentor-only route protection
 */
export async function requireMentor(request: NextRequest): Promise<{ user: User; response?: NextResponse }> {
  return withAuth(request, { requiredRole: 'mentor' })
}

/**
 * Mentee-only route protection
 */
export async function requireMentee(request: NextRequest): Promise<{ user: User; response?: NextResponse }> {
  return withAuth(request, { requiredRole: 'mentee' })
}

/**
 * Require specific permission
 */
export async function requirePermission(
  request: NextRequest, 
  permission: Permission
): Promise<{ user: User; response?: NextResponse }> {
  return withAuth(request, { requiredPermission: permission })
}

/**
 * Protect resource access
 */
export async function protectResource(
  request: NextRequest,
  resource: string,
  action: string,
  options?: { allowSelf?: boolean }
): Promise<{ user: User; response?: NextResponse }> {
  return withAuth(request, {
    resourceAccess: { resource, action },
    allowSelf: options?.allowSelf ?? true,
  })
}

/**
 * Extract resource ID from request URL or body
 */
function extractResourceId(request: NextRequest, resource: string): string | undefined {
  const { pathname, searchParams } = request.nextUrl
  
  // Try to extract from URL path
  const pathSegments = pathname.split('/')
  const resourceIndex = pathSegments.indexOf(resource)
  
  if (resourceIndex !== -1 && resourceIndex < pathSegments.length - 1) {
    return pathSegments[resourceIndex + 1]
  }
  
  // Try to extract from query parameters
  const commonIdParams = ['id', 'userId', 'profileId', 'bookingId', 'matchId']
  for (const param of commonIdParams) {
    const value = searchParams.get(param)
    if (value) return value
  }
  
  // For POST/PUT requests, might need to extract from body
  // This would require reading the body, which should be done carefully
  return undefined
}

/**
 * Get client IP address from request
 */
function getClientIP(request: NextRequest): string | undefined {
  const xForwardedFor = request.headers.get('x-forwarded-for')
  const xRealIP = request.headers.get('x-real-ip')
  const cfConnectingIP = request.headers.get('cf-connecting-ip')
  
  if (xForwardedFor) {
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

/**
 * Create a response with proper CORS headers
 */
export function createCorsResponse(
  data: any,
  status: number = 200,
  headers?: Record<string, string>
): NextResponse {
  const response = NextResponse.json(data, { status })
  
  // Add CORS headers
  response.headers.set('Access-Control-Allow-Origin', '*')
  response.headers.set(
    'Access-Control-Allow-Methods',
    'GET, POST, PUT, DELETE, PATCH, OPTIONS'
  )
  response.headers.set(
    'Access-Control-Allow-Headers',
    'Content-Type, Authorization, X-API-Key'
  )
  
  // Add security headers
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('X-Frame-Options', 'DENY')
  response.headers.set('X-XSS-Protection', '1; mode=block')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  
  // Add custom headers
  if (headers) {
    Object.entries(headers).forEach(([key, value]) => {
      response.headers.set(key, value)
    })
  }
  
  return response
}

/**
 * Rate limiting middleware (basic implementation)
 */
const rateLimitStore = new Map<string, { count: number; resetTime: number }>()

export function rateLimit(options: {
  maxRequests: number
  windowMs: number
  keyGenerator?: (request: NextRequest) => string
}) {
  return async (request: NextRequest): Promise<NextResponse | null> => {
    const key = options.keyGenerator 
      ? options.keyGenerator(request)
      : getClientIP(request) || 'anonymous'
    
    const now = Date.now()
    const _windowStart = now - options.windowMs
    
    // Clean up old entries
    for (const [k, v] of rateLimitStore.entries()) {
      if (v.resetTime < now) {
        rateLimitStore.delete(k)
      }
    }
    
    const current = rateLimitStore.get(key) || { count: 0, resetTime: now + options.windowMs }
    
    if (current.count >= options.maxRequests && current.resetTime > now) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'RATE_LIMIT_EXCEEDED',
            message: 'Too many requests',
          },
        },
        { 
          status: 429,
          headers: {
            'Retry-After': Math.ceil((current.resetTime - now) / 1000).toString(),
          },
        }
      )
    }
    
    current.count += 1
    rateLimitStore.set(key, current)
    
    return null // No rate limit exceeded
  }
}

/**
 * API key validation middleware
 */
export async function validateApiKey(request: NextRequest): Promise<NextResponse | null> {
  const apiKey = request.headers.get('x-api-key')
  const validApiKeys = process.env.VALID_API_KEYS?.split(',') || []
  
  if (validApiKeys.length > 0 && (!apiKey || !validApiKeys.includes(apiKey))) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INVALID_API_KEY',
          message: 'Invalid or missing API key',
        },
      },
      { status: 401 }
    )
  }
  
  return null
}
