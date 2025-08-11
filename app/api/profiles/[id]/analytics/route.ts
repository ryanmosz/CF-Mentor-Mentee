// Profile Analytics API
import { NextRequest } from 'next/server'
import { 
  profileAnalyticsSchema,
  calculateProfileAnalytics,
  calculateEngagementScore,
  convertMockUserToProfile
} from '@/lib/profile'
import { mockUsers } from '@/lib/mocks/users'
import { mockProfiles } from '@/lib/mocks/profiles'
import { validateAuth } from '@/lib/auth/helpers'
import { successResponse, errorResponse } from '@/lib/utils/responses'

interface RouteParams {
  params: { id: string }
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    // Validate authentication
    const authResult = await validateAuth(request)
    if (!authResult.user) {
      return errorResponse('Authentication required', 'AUTH_REQUIRED', 401)
    }

    const profileId = params.id
    const { searchParams } = new URL(request.url)

    // Check permissions
    const isOwnProfile = authResult.user?.id === profileId
    const isAdmin = authResult.user?.role === 'admin'

    if (!isOwnProfile && !isAdmin) {
      return errorResponse('Insufficient permissions', 'PERMISSION_DENIED', 403)
    }

    // Get existing profile
    const existingUser = mockUsers.getUserById(profileId)
    if (!existingUser) {
      return errorResponse('Profile not found', 'PROFILE_NOT_FOUND', 404)
    }

    // Parse analytics parameters
    const analyticsQuery = {
      profileId,
      period: searchParams.get('period') || 'month',
      metrics: searchParams.get('metrics')?.split(',') || ['views', 'matches', 'connections']
    }

    // Validate parameters
    const validatedParams = profileAnalyticsSchema.parse(analyticsQuery)

    // Calculate analytics for different periods
    const periods = ['week', 'month', 'quarter', 'year']
    const analyticsData = periods.reduce((acc, period) => {
      acc[period] = calculateProfileAnalytics(profileId, period)
      return acc
    }, {} as Record<string, unknown>)

    // Get profile and calculate engagement score
    const profile = convertMockUserToProfile(existingUser)
    const currentPeriodAnalytics = analyticsData[validatedParams.period]
    const engagementScore = calculateEngagementScore(profile, currentPeriodAnalytics)

    // Get reputation data
    const reputationScore = mockProfiles.getReputationScore(profileId)

    // Calculate profile performance insights
    const insights = generateProfileInsights(profile, analyticsData, reputationScore)

    return successResponse({
      profileId,
      period: validatedParams.period,
      analytics: currentPeriodAnalytics,
      allPeriods: analyticsData,
      engagementScore,
      reputationScore,
      insights,
      summary: {
        profileCompleteness: profile.profileCompleteness,
        totalViews: (analyticsData.month as any)?.metrics?.find((m: any) => m.metric === 'views')?.value || 0,
        totalMatches: (analyticsData.month as any)?.metrics?.find((m: any) => m.metric === 'matches')?.value || 0,
        responseRate: reputationScore?.components.responseTimeHours || 24,
        overallTrend: reputationScore?.trend || 'stable'
      }
    })

  } catch (error) {
    console.error('Profile analytics error:', error)
    
    if (error instanceof Error && error.message.includes('validation')) {
      return errorResponse('Invalid analytics parameters', 'VALIDATION_ERROR', 400)
    }
    
    return errorResponse('Failed to fetch analytics', 'ANALYTICS_ERROR', 500)
  }
}

// Generate actionable insights based on profile and analytics data
function generateProfileInsights(profile: any, analytics: any, reputation: any): Array<{
  type: 'improvement' | 'achievement' | 'warning'
  title: string
  description: string
  actionable: boolean
  priority: 'high' | 'medium' | 'low'
}> {
  const insights: Array<{
    type: 'improvement' | 'achievement' | 'warning'
    title: string
    description: string
    actionable: boolean
    priority: 'high' | 'medium' | 'low'
  }> = []

  // Profile completeness insights
  if (profile.profileCompleteness < 80) {
    insights.push({
      type: 'improvement' as const,
      title: 'Complete Your Profile',
      description: `Your profile is ${profile.profileCompleteness}% complete. Adding missing information could increase visibility by up to 40%.`,
      actionable: true,
      priority: 'high' as const
    })
  }

  // Response time insights
  if (reputation?.components.responseTimeHours > 24) {
    insights.push({
      type: 'improvement' as const,
      title: 'Improve Response Time',
      description: `Your average response time is ${reputation.components.responseTimeHours} hours. Faster responses lead to better matches.`,
      actionable: true,
      priority: 'medium' as const
    })
  }

  // Engagement insights
  const monthlyViews = analytics.month.metrics.find((m: any) => m.metric === 'views')?.value || 0
  if (monthlyViews < 20) {
    insights.push({
      type: 'improvement' as const,
      title: 'Increase Profile Visibility',
      description: 'Your profile has received fewer views this month. Consider updating your bio or expertise areas.',
      actionable: true,
      priority: 'medium' as const
    })
  }

  // Achievement insights
  if (profile.profileCompleteness >= 90) {
    insights.push({
      type: 'achievement' as const,
      title: 'Profile Excellence',
      description: 'Your profile is highly complete and optimized for matching.',
      actionable: false,
      priority: 'low' as const
    })
  }

  // Reputation insights
  if (reputation?.overallScore >= 8.0) {
    insights.push({
      type: 'achievement' as const,
      title: 'Top Performer',
      description: `Your reputation score of ${reputation.overallScore} puts you in the top 20% of users.`,
      actionable: false,
      priority: 'low' as const
    })
  }

  // Trend warnings
  if (reputation?.trend === 'declining') {
    insights.push({
      type: 'warning' as const,
      title: 'Reputation Trend',
      description: 'Your reputation score has been declining. Focus on meeting attendance and response times.',
      actionable: true,
      priority: 'high' as const
    })
  }

  return insights.slice(0, 5) // Limit to top 5 insights
}
