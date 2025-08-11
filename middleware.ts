import { NextRequest, NextResponse } from 'next/server'
import { validateAuth } from './lib/auth/helpers'
import { logSecurityEvent, AuditAction } from './lib/auth/audit'

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Skip middleware for public routes
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/static') ||
    pathname === '/favicon.ico' ||
    pathname === '/robots.txt' ||
    pathname.startsWith('/auth/') ||
    pathname === '/api/health'
  ) {
    return NextResponse.next()
  }

  // Skip middleware for non-API routes (frontend)
  if (!pathname.startsWith('/api/')) {
    return NextResponse.next()
  }

  // Handle CORS for API routes
  if (request.method === 'OPTIONS') {
    return new NextResponse(null, {
      status: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods':
          'GET, POST, PUT, DELETE, PATCH, OPTIONS',
        'Access-Control-Allow-Headers':
          'Content-Type, Authorization, X-API-Key',
      },
    })
  }

  // Public API routes that don't require authentication
  const publicRoutes = ['/api/auth/validate', '/api/health']

  if (publicRoutes.includes(pathname)) {
    return NextResponse.next()
  }

  // Check authentication for protected API routes
  const authResult = await validateAuth(request)

  if (!authResult.user) {
    // Log unauthorized access attempt
    if (authResult.error !== 'No authorization token provided') {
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
          route: pathname,
          error: authResult.error,
          ipAddress: request.headers.get('x-forwarded-for')?.split(',')[0] || 
                    request.headers.get('x-real-ip') || 
                    'unknown',
        }
      )
    }

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: authResult.error || 'Authentication required',
        },
      },
      { status: 401 }
    )
  }

  // Add user info to request headers for downstream handlers
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-user-id', authResult.user.id)
  requestHeaders.set('x-user-role', authResult.user.role)
  requestHeaders.set('x-user-email', authResult.user.email)

  // Create new request with user info
  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  })

  // Add CORS headers to API responses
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

  // Add request ID for tracking
  const requestId = `req_${Date.now()}_${Math.random().toString(36).substring(2)}`
  response.headers.set('X-Request-ID', requestId)

  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|public/).*)',
  ],
}
