// Booking Analytics and Reporting API
import { NextRequest } from 'next/server'
import { z } from 'zod'
import { validateAuth } from '@/lib/auth/helpers'
import { successResponse, errorResponse, validationErrorResponse } from '@/lib/utils/responses'
import { mockMeetings } from '@/lib/mocks/meetings'
import { mockUsers } from '@/lib/mocks/users'
import { calculateBookingMetrics, generateUtilizationReport, getBookingTrends } from '@/lib/booking/analytics'

// Validation schemas
const analyticsQuerySchema = z.object({
  timeframe: z.enum(['week', 'month', 'quarter', 'year']).default('month'),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  userId: z.string().optional(), // For individual user analytics
  role: z.enum(['mentor', 'mentee']).optional(),
  includeDetails: z.boolean().default(false),
  metrics: z.array(z.enum([
    'booking_count',
    'completion_rate', 
    'cancellation_rate',
    'average_rating',
    'revenue',
    'utilization',
    'response_time'
  ])).optional(),
})

export async function GET(request: NextRequest) {
  try {
    const authResult = await validateAuth(request)
    if (!authResult.user) {
      return errorResponse('Authentication required', 'AUTH_REQUIRED', 401)
    }

    // Only admin or users requesting their own analytics
    const { searchParams } = new URL(request.url)
    const queryUserId = searchParams.get('userId')
    
    if (queryUserId && authResult.user.role !== 'admin' && queryUserId !== authResult.user.id) {
      return errorResponse('Permission denied', 'PERMISSION_DENIED', 403)
    }

    const query = {
      timeframe: searchParams.get('timeframe') || 'month',
      startDate: searchParams.get('startDate') || undefined,
      endDate: searchParams.get('endDate') || undefined,
      userId: queryUserId || undefined,
      role: searchParams.get('role') || undefined,
      includeDetails: searchParams.get('includeDetails') === 'true',
      metrics: searchParams.get('metrics')?.split(',') || undefined,
    }

    const validatedQuery = analyticsQuerySchema.parse(query)

    // Set default date range based on timeframe
    const now = new Date()
    let startDate: Date
    let endDate: Date = now

    if (validatedQuery.startDate && validatedQuery.endDate) {
      startDate = new Date(validatedQuery.startDate)
      endDate = new Date(validatedQuery.endDate)
    } else {
      switch (validatedQuery.timeframe) {
        case 'week':
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
          break
        case 'month':
          startDate = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate())
          break
        case 'quarter':
          startDate = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate())
          break
        case 'year':
          startDate = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate())
          break
        default:
          startDate = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate())
      }
    }

    // Get all meetings and bookings
    const allMeetings = mockMeetings.getAllMeetings()
    const allBookings = mockMeetings.getAllBookings()

    // Filter by date range
    const filteredMeetings = allMeetings.filter(meeting => 
      meeting.createdAt >= startDate && meeting.createdAt <= endDate
    )
    const filteredBookings = allBookings.filter(booking => 
      booking.createdAt >= startDate && booking.createdAt <= endDate
    )

    // Filter by user if specified
    let userFilteredMeetings = filteredMeetings
    let userFilteredBookings = filteredBookings
    
    if (validatedQuery.userId) {
      userFilteredMeetings = filteredMeetings.filter(meeting =>
        meeting.mentorId === validatedQuery.userId || meeting.menteeId === validatedQuery.userId
      )
      userFilteredBookings = filteredBookings.filter(booking =>
        booking.mentorId === validatedQuery.userId || booking.menteeId === validatedQuery.userId
      )
    }

    // Filter by role if specified
    if (validatedQuery.role) {
      if (validatedQuery.role === 'mentor') {
        userFilteredMeetings = userFilteredMeetings.filter(meeting => {
          if (validatedQuery.userId) {
            return meeting.mentorId === validatedQuery.userId
          }
          const mentor = mockUsers.getUserById(meeting.mentorId)
          return mentor?.role === 'mentor'
        })
        userFilteredBookings = userFilteredBookings.filter(booking => {
          if (validatedQuery.userId) {
            return booking.mentorId === validatedQuery.userId
          }
          const mentor = mockUsers.getUserById(booking.mentorId)
          return mentor?.role === 'mentor'
        })
      } else {
        userFilteredMeetings = userFilteredMeetings.filter(meeting => {
          if (validatedQuery.userId) {
            return meeting.menteeId === validatedQuery.userId
          }
          const mentee = mockUsers.getUserById(meeting.menteeId)
          return mentee?.role === 'mentee'
        })
        userFilteredBookings = userFilteredBookings.filter(booking => {
          if (validatedQuery.userId) {
            return booking.menteeId === validatedQuery.userId
          }
          const mentee = mockUsers.getUserById(booking.menteeId)
          return mentee?.role === 'mentee'
        })
      }
    }

    // Calculate metrics
    const bookingMetrics = calculateBookingMetrics(userFilteredMeetings, userFilteredBookings)
    const utilizationReport = generateUtilizationReport(userFilteredMeetings, userFilteredBookings, startDate, endDate)
    const trendData = getBookingTrends(userFilteredMeetings, userFilteredBookings, validatedQuery.timeframe)

    // Build response based on requested metrics
    const requestedMetrics = validatedQuery.metrics || [
      'booking_count', 'completion_rate', 'cancellation_rate', 'average_rating', 'utilization'
    ]

    const analytics: Record<string, unknown> = {
      timeframe: {
        period: validatedQuery.timeframe,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
      },
      overview: {
        totalBookings: bookingMetrics.totalBookings,
        completedMeetings: bookingMetrics.completedMeetings,
        cancelledBookings: bookingMetrics.cancelledBookings,
        pendingBookings: bookingMetrics.pendingBookings,
      }
    }

    // Add requested metrics
    if (requestedMetrics.includes('booking_count')) {
      analytics.bookingCount = {
        total: bookingMetrics.totalBookings,
        completed: bookingMetrics.completedMeetings,
        cancelled: bookingMetrics.cancelledBookings,
        pending: bookingMetrics.pendingBookings,
      }
    }

    if (requestedMetrics.includes('completion_rate')) {
      analytics.completionRate = {
        rate: bookingMetrics.completionRate,
        completed: bookingMetrics.completedMeetings,
        total: bookingMetrics.totalBookings,
      }
    }

    if (requestedMetrics.includes('cancellation_rate')) {
      analytics.cancellationRate = {
        rate: bookingMetrics.cancellationRate,
        cancelled: bookingMetrics.cancelledBookings,
        total: bookingMetrics.totalBookings,
      }
    }

    if (requestedMetrics.includes('average_rating')) {
      analytics.averageRating = {
        overall: bookingMetrics.averageRating,
        mentorRating: bookingMetrics.averageMentorRating,
        menteeRating: bookingMetrics.averageMenteeRating,
        totalRatings: bookingMetrics.totalRatings,
      }
    }

    if (requestedMetrics.includes('utilization')) {
      analytics.utilization = utilizationReport
    }

    if (requestedMetrics.includes('response_time')) {
      analytics.responseTime = {
        averageConfirmationTime: bookingMetrics.averageConfirmationTime,
        averageReschedulingTime: bookingMetrics.averageReschedulingTime,
      }
    }

    // Add trend data
    analytics.trends = trendData

    // Add detailed breakdown if requested
    if (validatedQuery.includeDetails) {
      analytics.details = {
        byStatus: bookingMetrics.byStatus,
        byMeetingType: bookingMetrics.byMeetingType,
        byDayOfWeek: bookingMetrics.byDayOfWeek,
        byHourOfDay: bookingMetrics.byHourOfDay,
        topMentors: bookingMetrics.topMentors,
        topMentees: bookingMetrics.topMentees,
      }
    }

    // Add user-specific data if analyzing a specific user
    if (validatedQuery.userId) {
      const user = mockUsers.getUserById(validatedQuery.userId)
      analytics.user = user ? {
        id: user.id,
        name: `${user.firstName} ${user.lastName}`,
        role: user.role,
        joinedAt: user.joinedAt,
      } : null
    }

    return successResponse({ analytics })

  } catch (error) {
    console.error('Analytics error:', error)
    
    if (error instanceof z.ZodError) {
      return validationErrorResponse(error)
    }
    
    return errorResponse('Failed to generate analytics', 'ANALYTICS_ERROR', 500)
  }
}
