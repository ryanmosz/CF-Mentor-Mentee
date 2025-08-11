// Booking Analytics and Metrics Calculation
import { MockMeeting, MockBooking } from '@/lib/mocks/meetings'
import { mockUsers } from '@/lib/mocks/users'

export interface BookingMetrics {
  totalBookings: number
  completedMeetings: number
  cancelledBookings: number
  pendingBookings: number
  completionRate: number
  cancellationRate: number
  averageRating: number
  averageMentorRating: number
  averageMenteeRating: number
  totalRatings: number
  averageConfirmationTime: number // in hours
  averageReschedulingTime: number // in hours
  byStatus: Record<string, number>
  byMeetingType: Record<string, number>
  byDayOfWeek: Record<string, number>
  byHourOfDay: Record<string, number>
  topMentors: Array<{ id: string; name: string; bookings: number; rating: number }>
  topMentees: Array<{ id: string; name: string; bookings: number; rating: number }>
}

export interface UtilizationReport {
  totalAvailableHours: number
  totalBookedHours: number
  utilizationRate: number
  peakHours: Array<{ hour: number; bookings: number }>
  peakDays: Array<{ day: string; bookings: number }>
  averageSessionDuration: number // in minutes
}

export interface BookingTrend {
  period: string
  bookings: number
  completions: number
  cancellations: number
  averageRating: number
}

/**
 * Calculate comprehensive booking metrics
 */
export function calculateBookingMetrics(
  meetings: MockMeeting[],
  bookings: MockBooking[]
): BookingMetrics {
  const totalBookings = bookings.length
  const completedMeetings = meetings.filter(m => m.status === 'completed').length
  const cancelledBookings = bookings.filter(b => b.status === 'cancelled').length + 
                           meetings.filter(m => m.status === 'cancelled').length
  const pendingBookings = bookings.filter(b => b.status === 'pending').length

  // Rates
  const completionRate = totalBookings > 0 ? (completedMeetings / totalBookings) * 100 : 0
  const cancellationRate = totalBookings > 0 ? (cancelledBookings / totalBookings) * 100 : 0

  // Rating calculations
  const completedWithFeedback = meetings.filter(m => m.status === 'completed' && m.feedback)
  let totalMentorRating = 0
  let totalMenteeRating = 0
  let mentorRatingCount = 0
  let menteeRatingCount = 0

  completedWithFeedback.forEach(meeting => {
    if (meeting.feedback?.mentorRating) {
      totalMentorRating += meeting.feedback.mentorRating
      mentorRatingCount++
    }
    if (meeting.feedback?.menteeRating) {
      totalMenteeRating += meeting.feedback.menteeRating
      menteeRatingCount++
    }
  })

  const averageMentorRating = mentorRatingCount > 0 ? totalMentorRating / mentorRatingCount : 0
  const averageMenteeRating = menteeRatingCount > 0 ? totalMenteeRating / menteeRatingCount : 0
  const averageRating = (averageMentorRating + averageMenteeRating) / 2
  const totalRatings = mentorRatingCount + menteeRatingCount

  // Time calculations
  const confirmedBookings = bookings.filter(b => b.status === 'confirmed')
  const averageConfirmationTime = confirmedBookings.length > 0 ?
    confirmedBookings.reduce((sum, booking) => {
      const confirmTime = booking.updatedAt.getTime() - booking.createdAt.getTime()
      return sum + (confirmTime / (1000 * 60 * 60)) // convert to hours
    }, 0) / confirmedBookings.length : 0

  // Rescheduled bookings (simplified - would track actual reschedule events in production)
  const averageReschedulingTime = 0 // Would calculate from audit logs

  // Status breakdown
  const byStatus: Record<string, number> = {}
  bookings.forEach(booking => {
    byStatus[booking.status] = (byStatus[booking.status] || 0) + 1
  })
  meetings.forEach(meeting => {
    byStatus[meeting.status] = (byStatus[meeting.status] || 0) + 1
  })

  // Meeting type breakdown
  const byMeetingType: Record<string, number> = {}
  meetings.forEach(meeting => {
    byMeetingType[meeting.meetingType] = (byMeetingType[meeting.meetingType] || 0) + 1
  })

  // Day of week breakdown
  const byDayOfWeek: Record<string, number> = {}
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  
  // Process bookings
  bookings.forEach(booking => {
    const dayName = dayNames[booking.startTime.getDay()]
    byDayOfWeek[dayName] = (byDayOfWeek[dayName] || 0) + 1
  })
  
  // Process meetings
  meetings.forEach(meeting => {
    const dayName = dayNames[meeting.scheduledStartTime.getDay()]
    byDayOfWeek[dayName] = (byDayOfWeek[dayName] || 0) + 1
  })

  // Hour of day breakdown
  const byHourOfDay: Record<string, number> = {}
  
  // Process bookings
  bookings.forEach(booking => {
    const hour = booking.startTime.getHours()
    byHourOfDay[hour.toString()] = (byHourOfDay[hour.toString()] || 0) + 1
  })
  
  // Process meetings
  meetings.forEach(meeting => {
    const hour = meeting.scheduledStartTime.getHours()
    byHourOfDay[hour.toString()] = (byHourOfDay[hour.toString()] || 0) + 1
  })

  // Top mentors and mentees
  const mentorStats: Record<string, { bookings: number; totalRating: number; ratingCount: number }> = {}
  const menteeStats: Record<string, { bookings: number; totalRating: number; ratingCount: number }> = {}

  // Count bookings and ratings
  bookings.forEach(booking => {
    // Mentor stats
    if (!mentorStats[booking.mentorId]) {
      mentorStats[booking.mentorId] = { bookings: 0, totalRating: 0, ratingCount: 0 }
    }
    mentorStats[booking.mentorId].bookings++

    // Mentee stats
    if (!menteeStats[booking.menteeId]) {
      menteeStats[booking.menteeId] = { bookings: 0, totalRating: 0, ratingCount: 0 }
    }
    menteeStats[booking.menteeId].bookings++
  })

  meetings.forEach(meeting => {
    // Add completed meeting ratings
    if (meeting.status === 'completed' && meeting.feedback) {
      if (meeting.feedback.mentorRating) {
        if (!mentorStats[meeting.mentorId]) {
          mentorStats[meeting.mentorId] = { bookings: 0, totalRating: 0, ratingCount: 0 }
        }
        mentorStats[meeting.mentorId].totalRating += meeting.feedback.mentorRating
        mentorStats[meeting.mentorId].ratingCount++
      }

      if (meeting.feedback.menteeRating) {
        if (!menteeStats[meeting.menteeId]) {
          menteeStats[meeting.menteeId] = { bookings: 0, totalRating: 0, ratingCount: 0 }
        }
        menteeStats[meeting.menteeId].totalRating += meeting.feedback.menteeRating
        menteeStats[meeting.menteeId].ratingCount++
      }
    }
  })

  // Create top lists
  const topMentors = Object.entries(mentorStats)
    .map(([id, stats]) => {
      const user = mockUsers.getUserById(id)
      return {
        id,
        name: user ? `${user.firstName} ${user.lastName}` : 'Unknown',
        bookings: stats.bookings,
        rating: stats.ratingCount > 0 ? stats.totalRating / stats.ratingCount : 0
      }
    })
    .sort((a, b) => b.bookings - a.bookings)
    .slice(0, 10)

  const topMentees = Object.entries(menteeStats)
    .map(([id, stats]) => {
      const user = mockUsers.getUserById(id)
      return {
        id,
        name: user ? `${user.firstName} ${user.lastName}` : 'Unknown',
        bookings: stats.bookings,
        rating: stats.ratingCount > 0 ? stats.totalRating / stats.ratingCount : 0
      }
    })
    .sort((a, b) => b.bookings - a.bookings)
    .slice(0, 10)

  return {
    totalBookings,
    completedMeetings,
    cancelledBookings,
    pendingBookings,
    completionRate,
    cancellationRate,
    averageRating,
    averageMentorRating,
    averageMenteeRating,
    totalRatings,
    averageConfirmationTime,
    averageReschedulingTime,
    byStatus,
    byMeetingType,
    byDayOfWeek,
    byHourOfDay,
    topMentors,
    topMentees,
  }
}

/**
 * Generate utilization report
 */
export function generateUtilizationReport(
  meetings: MockMeeting[],
  bookings: MockBooking[],
  startDate: Date,
  endDate: Date
): UtilizationReport {
  // Calculate total available hours (business hours: 9 AM - 6 PM, weekdays only)
  const businessHoursPerDay = 9 // 9 AM to 6 PM
  const workDaysInPeriod = getWorkDaysInPeriod(startDate, endDate)
  const totalAvailableHours = workDaysInPeriod * businessHoursPerDay

  // Calculate total booked hours
  let totalBookedMinutes = 0
  
  meetings.forEach(meeting => {
    if (meeting.status !== 'cancelled') {
      const duration = meeting.scheduledEndTime.getTime() - meeting.scheduledStartTime.getTime()
      totalBookedMinutes += duration / (1000 * 60)
    }
  })

  bookings.forEach(booking => {
    if (booking.status !== 'cancelled') {
      const duration = booking.endTime.getTime() - booking.startTime.getTime()
      totalBookedMinutes += duration / (1000 * 60)
    }
  })

  const totalBookedHours = totalBookedMinutes / 60
  const utilizationRate = totalAvailableHours > 0 ? (totalBookedHours / totalAvailableHours) * 100 : 0

  // Peak hour analysis
  const hourCounts: Record<number, number> = {}
  
  meetings.forEach(meeting => {
    if (meeting.status !== 'cancelled') {
      const hour = meeting.scheduledStartTime.getHours()
      hourCounts[hour] = (hourCounts[hour] || 0) + 1
    }
  })
  
  bookings.forEach(booking => {
    if (booking.status !== 'cancelled') {
      const hour = booking.startTime.getHours()
      hourCounts[hour] = (hourCounts[hour] || 0) + 1
    }
  })

  const peakHours = Object.entries(hourCounts)
    .map(([hour, bookings]) => ({ hour: parseInt(hour), bookings }))
    .sort((a, b) => b.bookings - a.bookings)
    .slice(0, 5)

  // Peak day analysis
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const dayCounts: Record<string, number> = {}
  
  meetings.forEach(meeting => {
    if (meeting.status !== 'cancelled') {
      const dayName = dayNames[meeting.scheduledStartTime.getDay()]
      dayCounts[dayName] = (dayCounts[dayName] || 0) + 1
    }
  })
  
  bookings.forEach(booking => {
    if (booking.status !== 'cancelled') {
      const dayName = dayNames[booking.startTime.getDay()]
      dayCounts[dayName] = (dayCounts[dayName] || 0) + 1
    }
  })

  const peakDays = Object.entries(dayCounts)
    .map(([day, bookings]) => ({ day, bookings }))
    .sort((a, b) => b.bookings - a.bookings)

  // Average session duration
  const averageSessionDuration = totalBookedMinutes / (meetings.length + bookings.length)

  return {
    totalAvailableHours,
    totalBookedHours,
    utilizationRate,
    peakHours,
    peakDays,
    averageSessionDuration,
  }
}

/**
 * Get booking trends over time
 */
export function getBookingTrends(
  meetings: MockMeeting[],
  bookings: MockBooking[],
  timeframe: 'week' | 'month' | 'quarter' | 'year'
): BookingTrend[] {
  const trends: BookingTrend[] = []
  const now = new Date()

  // Determine the number of periods and interval
  let periods: number
  let getInterval: (date: Date, index: number) => Date

  switch (timeframe) {
    case 'week':
      periods = 12 // Last 12 weeks
      getInterval = (date, index) => {
        const result = new Date(date)
        result.setDate(result.getDate() - (index * 7))
        return result
      }
      break
    case 'month':
      periods = 12 // Last 12 months
      getInterval = (date, index) => {
        const result = new Date(date)
        result.setMonth(result.getMonth() - index)
        return result
      }
      break
    case 'quarter':
      periods = 8 // Last 8 quarters
      getInterval = (date, index) => {
        const result = new Date(date)
        result.setMonth(result.getMonth() - (index * 3))
        return result
      }
      break
    case 'year':
      periods = 5 // Last 5 years
      getInterval = (date, index) => {
        const result = new Date(date)
        result.setFullYear(result.getFullYear() - index)
        return result
      }
      break
  }

  for (let i = 0; i < periods; i++) {
    const periodEnd = getInterval(now, i)
    const periodStart = getInterval(now, i + 1)

    // Filter data for this period
    const periodMeetings = meetings.filter(meeting =>
      meeting.createdAt >= periodStart && meeting.createdAt < periodEnd
    )
    const periodBookings = bookings.filter(booking =>
      booking.createdAt >= periodStart && booking.createdAt < periodEnd
    )

    // Calculate metrics for this period
    const totalBookings = periodBookings.length
    const completions = periodMeetings.filter(m => m.status === 'completed').length
    const cancellations = periodBookings.filter(b => b.status === 'cancelled').length +
                         periodMeetings.filter(m => m.status === 'cancelled').length

    // Calculate average rating for this period
    const meetingsWithFeedback = periodMeetings.filter(m => m.feedback)
    let totalRating = 0
    let ratingCount = 0

    meetingsWithFeedback.forEach(meeting => {
      if (meeting.feedback?.mentorRating) {
        totalRating += meeting.feedback.mentorRating
        ratingCount++
      }
      if (meeting.feedback?.menteeRating) {
        totalRating += meeting.feedback.menteeRating
        ratingCount++
      }
    })

    const averageRating = ratingCount > 0 ? totalRating / ratingCount : 0

    trends.unshift({
      period: formatPeriod(periodStart, timeframe),
      bookings: totalBookings,
      completions,
      cancellations,
      averageRating,
    })
  }

  return trends
}

/**
 * Get work days in period (excluding weekends)
 */
function getWorkDaysInPeriod(startDate: Date, endDate: Date): number {
  let workDays = 0
  const currentDate = new Date(startDate)

  while (currentDate <= endDate) {
    const dayOfWeek = currentDate.getDay()
    if (dayOfWeek !== 0 && dayOfWeek !== 6) { // Not Sunday or Saturday
      workDays++
    }
    currentDate.setDate(currentDate.getDate() + 1)
  }

  return workDays
}

/**
 * Format period label
 */
function formatPeriod(date: Date, timeframe: string): string {
  switch (timeframe) {
    case 'week':
      return `Week of ${date.toLocaleDateString()}`
    case 'month':
      return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' })
    case 'quarter':
      const quarter = Math.floor(date.getMonth() / 3) + 1
      return `Q${quarter} ${date.getFullYear()}`
    case 'year':
      return date.getFullYear().toString()
    default:
      return date.toLocaleDateString()
  }
}

/**
 * Calculate mentor performance metrics
 */
export function calculateMentorPerformance(
  mentorId: string,
  meetings: MockMeeting[],
  bookings: MockBooking[]
): {
  totalSessions: number
  completionRate: number
  averageRating: number
  responseTime: number
  noShowRate: number
  reschedulingRate: number
} {
  const mentorMeetings = meetings.filter(m => m.mentorId === mentorId)
  const mentorBookings = bookings.filter(b => b.mentorId === mentorId)

  const totalSessions = mentorMeetings.length + mentorBookings.length
  const completedSessions = mentorMeetings.filter(m => m.status === 'completed').length
  const completionRate = totalSessions > 0 ? (completedSessions / totalSessions) * 100 : 0

  // Calculate average rating
  const ratingsFromMeetings = mentorMeetings
    .filter(m => m.feedback?.mentorRating)
    .map(m => m.feedback!.mentorRating!)
  
  const averageRating = ratingsFromMeetings.length > 0 ?
    ratingsFromMeetings.reduce((sum, rating) => sum + rating, 0) / ratingsFromMeetings.length : 0

  // Response time (simplified - would calculate from confirmation timestamps)
  const responseTime = 2.5 // hours (mock data)

  // No-show rate
  const noShows = mentorMeetings.filter(m => m.status === 'no-show').length
  const noShowRate = totalSessions > 0 ? (noShows / totalSessions) * 100 : 0

  // Rescheduling rate (simplified)
  const reschedulingRate = 5 // percent (mock data)

  return {
    totalSessions,
    completionRate,
    averageRating,
    responseTime,
    noShowRate,
    reschedulingRate,
  }
}
