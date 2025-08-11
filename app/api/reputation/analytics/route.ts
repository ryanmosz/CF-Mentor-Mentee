// Reputation Analytics API - Platform-wide analytics and insights
import { NextRequest } from 'next/server'
import { reputationAnalytics } from '@/lib/reputation/analytics'
import { validateAuth } from '@/lib/auth/helpers'
import { hasPermission, Permission } from '@/lib/auth/rbac'
import { successResponse, errorResponse } from '@/lib/utils/responses'

// GET /api/reputation/analytics - Get platform reputation analytics
export async function GET(request: NextRequest) {
  try {
    const { user, error: authError } = await validateAuth(request)
    if (authError || !user) {
      return errorResponse(new Error('Unauthorized'), 'UNAUTHORIZED', 401)
    }

    if (!hasPermission(user, Permission.READ_ANALYTICS)) {
      return errorResponse(new Error('Admin access required'), 'FORBIDDEN', 403)
    }

    const url = new URL(request.url)
    const timeframe = url.searchParams.get('timeframe') || '30d'
    const userId = url.searchParams.get('userId')

    let analytics
    if (userId) {
      if (!hasPermission(user, Permission.READ_ALL_REPUTATION)) {
        return errorResponse(new Error('Insufficient permissions'), 'FORBIDDEN', 403)
      }
      analytics = reputationAnalytics.generateUserReport(userId)
    } else {
      analytics = reputationAnalytics.generatePlatformAnalytics()
    }

    return successResponse({
      analytics,
      timeframe,
      userId,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Reputation analytics error:', error)
    return errorResponse(error, 'INTERNAL_ERROR', 500)
  }
}
