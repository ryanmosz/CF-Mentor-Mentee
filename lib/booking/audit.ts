// Booking Audit and Logging System
import { User } from '@/lib/auth/helpers'

export enum BookingAction {
  CREATED = 'booking_created',
  CONFIRMED = 'booking_confirmed', 
  CANCELLED = 'booking_cancelled',
  RESCHEDULED = 'booking_rescheduled',
  UPDATED = 'booking_updated',
  COMPLETED = 'booking_completed',
  STARTED = 'booking_started',
  FEEDBACK_SUBMITTED = 'feedback_submitted',
  REMINDER_SENT = 'reminder_sent',
  NO_SHOW = 'booking_no_show',
}

export interface BookingAuditEvent {
  id: string
  bookingId: string
  userId: string
  action: BookingAction
  timestamp: Date
  metadata: Record<string, unknown>
  ipAddress?: string
  userAgent?: string
  sessionId?: string
}

// In-memory storage for demo (would be database in production)
const auditEvents: BookingAuditEvent[] = []

/**
 * Log a booking-related event
 */
export async function logBookingEvent(
  user: User,
  action: BookingAction,
  bookingId: string,
  metadata: Record<string, unknown> = {},
  ipAddress?: string,
  userAgent?: string,
  sessionId?: string
): Promise<void> {
  const event: BookingAuditEvent = {
    id: `audit-${Date.now()}-${Math.random().toString(36).substring(2)}`,
    bookingId,
    userId: user.id,
    action,
    timestamp: new Date(),
    metadata: {
      ...metadata,
      userRole: user.role,
      userEmail: user.email,
      userName: `${user.firstName} ${user.lastName}`,
    },
    ipAddress,
    userAgent,
    sessionId,
  }

  auditEvents.push(event)

  // In production, this would also:
  // 1. Save to database
  // 2. Send to monitoring/alerting systems
  // 3. Trigger webhooks if needed
  // 4. Update analytics

  console.log(`[BOOKING AUDIT] ${action}: ${bookingId} by ${user.email}`, {
    timestamp: event.timestamp.toISOString(),
    metadata: event.metadata,
  })
}

/**
 * Get audit events for a specific booking
 */
export function getBookingAuditEvents(bookingId: string): BookingAuditEvent[] {
  return auditEvents
    .filter(event => event.bookingId === bookingId)
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
}

/**
 * Get audit events for a specific user
 */
export function getUserBookingAuditEvents(userId: string): BookingAuditEvent[] {
  return auditEvents
    .filter(event => event.userId === userId)
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
}

/**
 * Get all audit events (admin only)
 */
export function getAllBookingAuditEvents(
  limit: number = 100,
  offset: number = 0
): BookingAuditEvent[] {
  return auditEvents
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
    .slice(offset, offset + limit)
}

/**
 * Get audit events by action type
 */
export function getAuditEventsByAction(
  action: BookingAction,
  limit: number = 100
): BookingAuditEvent[] {
  return auditEvents
    .filter(event => event.action === action)
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
    .slice(0, limit)
}

/**
 * Get audit summary for a time period
 */
export function getAuditSummary(
  startDate: Date,
  endDate: Date
): Record<BookingAction, number> {
  const eventsInPeriod = auditEvents.filter(
    event => event.timestamp >= startDate && event.timestamp <= endDate
  )

  const summary = {} as Record<BookingAction, number>
  
  // Initialize all actions with 0
  Object.values(BookingAction).forEach(action => {
    summary[action] = 0
  })

  // Count events by action
  eventsInPeriod.forEach(event => {
    summary[event.action] = (summary[event.action] || 0) + 1
  })

  return summary
}

/**
 * Log booking creation
 */
export async function logBookingCreation(
  user: User,
  bookingId: string,
  mentorId: string,
  menteeId: string,
  startTime: Date,
  endTime: Date,
  cost?: number
): Promise<void> {
  await logBookingEvent(user, BookingAction.CREATED, bookingId, {
    mentorId,
    menteeId,
    startTime: startTime.toISOString(),
    endTime: endTime.toISOString(),
    duration: Math.round((endTime.getTime() - startTime.getTime()) / (1000 * 60)), // minutes
    cost,
  })
}

/**
 * Log booking confirmation
 */
export async function logBookingConfirmation(
  user: User,
  bookingId: string,
  confirmationTime: Date
): Promise<void> {
  await logBookingEvent(user, BookingAction.CONFIRMED, bookingId, {
    confirmationTime: confirmationTime.toISOString(),
  })
}

/**
 * Log booking cancellation
 */
export async function logBookingCancellation(
  user: User,
  bookingId: string,
  reason: string,
  refundRequested: boolean = false
): Promise<void> {
  await logBookingEvent(user, BookingAction.CANCELLED, bookingId, {
    reason,
    refundRequested,
    cancelledBy: user.id,
  })
}

/**
 * Log booking rescheduling
 */
export async function logBookingReschedule(
  user: User,
  bookingId: string,
  oldStartTime: Date,
  oldEndTime: Date,
  newStartTime: Date,
  newEndTime: Date,
  reason?: string
): Promise<void> {
  await logBookingEvent(user, BookingAction.RESCHEDULED, bookingId, {
    oldStartTime: oldStartTime.toISOString(),
    oldEndTime: oldEndTime.toISOString(),
    newStartTime: newStartTime.toISOString(),
    newEndTime: newEndTime.toISOString(),
    reason,
  })
}

/**
 * Log feedback submission
 */
export async function logFeedbackSubmission(
  user: User,
  bookingId: string,
  rating: number,
  hasComments: boolean,
  wouldRecommend?: boolean
): Promise<void> {
  await logBookingEvent(user, BookingAction.FEEDBACK_SUBMITTED, bookingId, {
    rating,
    hasComments,
    wouldRecommend,
    role: user.role,
  })
}

/**
 * Log reminder sent
 */
export async function logReminderSent(
  bookingId: string,
  reminderType: 'email' | 'sms' | 'push',
  recipientId: string,
  hoursBeforeBooking: number
): Promise<void> {
  // Create a system user for reminder events
  const systemUser: User = {
    id: 'system',
    email: 'system@capitalfactory.com',
    role: 'admin',
    firstName: 'System',
    lastName: 'Bot',
  }

  await logBookingEvent(systemUser, BookingAction.REMINDER_SENT, bookingId, {
    reminderType,
    recipientId,
    hoursBeforeBooking,
  })
}

/**
 * Log no-show event
 */
export async function logNoShow(
  user: User,
  bookingId: string,
  noShowType: 'mentor' | 'mentee' | 'both',
  reportedBy: string
): Promise<void> {
  await logBookingEvent(user, BookingAction.NO_SHOW, bookingId, {
    noShowType,
    reportedBy,
  })
}

/**
 * Generate audit report
 */
export function generateAuditReport(
  startDate: Date,
  endDate: Date,
  userId?: string
): {
  summary: Record<BookingAction, number>
  events: BookingAuditEvent[]
  insights: {
    totalEvents: number
    mostCommonAction: BookingAction
    peakHour: number
    averageEventsPerDay: number
  }
} {
  let events = auditEvents.filter(
    event => event.timestamp >= startDate && event.timestamp <= endDate
  )

  if (userId) {
    events = events.filter(event => event.userId === userId)
  }

  const summary = getAuditSummary(startDate, endDate)
  
  // Calculate insights
  const totalEvents = events.length
  const mostCommonAction = Object.entries(summary).reduce((a, b) => 
    summary[a[0] as BookingAction] > summary[b[0] as BookingAction] ? a : b
  )[0] as BookingAction

  // Peak hour analysis
  const hourCounts: Record<number, number> = {}
  events.forEach(event => {
    const hour = event.timestamp.getHours()
    hourCounts[hour] = (hourCounts[hour] || 0) + 1
  })
  const peakHour = Object.entries(hourCounts).reduce((a, b) => 
    parseInt(a[1].toString()) > parseInt(b[1].toString()) ? a : b
  )?.[0] ? parseInt(Object.entries(hourCounts).reduce((a, b) => 
    parseInt(a[1].toString()) > parseInt(b[1].toString()) ? a : b
  )[0]) : 0

  // Average events per day
  const daysDiff = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))
  const averageEventsPerDay = totalEvents / daysDiff

  return {
    summary,
    events: events.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()),
    insights: {
      totalEvents,
      mostCommonAction,
      peakHour,
      averageEventsPerDay,
    },
  }
}
