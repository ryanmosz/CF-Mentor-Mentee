// Reputation Access Control API
import { NextRequest } from 'next/server'
import { reputationAccessControl } from '@/lib/reputation/access-control'
import { validateAuth } from '@/lib/auth/helpers'
import { hasPermission, Permission } from '@/lib/auth/rbac'
import { successResponse, errorResponse } from '@/lib/utils/responses'

// GET /api/reputation/access - Check user's reputation-based access
export async function GET(request: NextRequest) {
  try {
    const { user, error: authError } = await validateAuth(request)
    if (authError || !user) {
      return errorResponse(new Error('Unauthorized'), 'UNAUTHORIZED', 401)
    }

    const url = new URL(request.url)
    const userId = url.searchParams.get('userId') || user.id

    // Check if user can view other users' access info
    if (userId !== user.id && !hasPermission(user, Permission.READ_ALL_REPUTATION)) {
      return errorResponse(new Error('Cannot view other users access info'), 'FORBIDDEN', 403)
    }

    const access = reputationAccessControl.getUserAccessLevel(userId)

    return successResponse({
      userId,
      access,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Reputation access check error:', error)
    return errorResponse(error, 'INTERNAL_ERROR', 500)
  }
}
