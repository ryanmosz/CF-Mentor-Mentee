// Scheduling & Availability Management Library
import { mockCalendar, MockWorkingHours, MockCalendarEvent } from '../mocks/calendar'

export interface AvailabilitySlot {
  id: string
  userId: string
  startTime: Date
  endTime: Date
  duration: number // minutes
  isAvailable: boolean
  isRecurring: boolean
  recurrenceRule?: string
  timezone: string
  bufferTime?: number
  metadata?: {
    type: 'focus' | 'meeting' | 'break' | 'flexible'
    priority: 'high' | 'medium' | 'low'
    allowOverride?: boolean
  }
}

export interface BookingRequest {
  id?: string
  mentorId: string
  menteeId: string
  startTime: Date
  endTime: Date
  duration: number
  agenda?: string
  meetingType: string
  timezone: string
  requestedAt?: Date
  status?: 'pending' | 'confirmed' | 'cancelled' | 'completed'
}

export interface ConflictDetection {
  hasConflict: boolean
  conflicts: Array<{
    eventId: string
    eventTitle: string
    startTime: Date
    endTime: Date
    type: 'hard' | 'soft'
  }>
  suggestions?: Array<{
    startTime: Date
    endTime: Date
    score: number
  }>
}

export interface ScheduleOptimization {
  recommendedSlots: Array<{
    startTime: Date
    endTime: Date
    score: number
    reason: string
  }>
  analytics: {
    averageResponseTime: number
    preferredTimes: Array<{ hour: number, day: number, frequency: number }>
    busyPeriods: Array<{ start: Date, end: Date, density: number }>
  }
}

export class SchedulingEngine {
  private static readonly BOOKING_ADVANCE_HOURS = 24
  private static readonly BUFFER_TIME_MINUTES = 15
  private static readonly MAX_DAILY_MEETINGS = 8

  /**
   * Get available time slots for a user within a date range
   */
  static async getUserAvailability(
    userId: string,
    startDate: Date,
    endDate: Date,
    options: {
      duration?: number
      timezone?: string
      includeWeekends?: boolean
    } = {}
  ): Promise<AvailabilitySlot[]> {
    const { duration = 60, timezone = 'America/Chicago', includeWeekends = false } = options

    const workingHours = mockCalendar.getWorkingHours(userId)
    if (!workingHours) {
      throw new Error('USER_NOT_FOUND')
    }

    const availability: AvailabilitySlot[] = []
    const current = new Date(startDate)

    while (current <= endDate) {
      const dayOfWeek = current.getDay()
      
      // Skip weekends if not included
      if (!includeWeekends && (dayOfWeek === 0 || dayOfWeek === 6)) {
        current.setDate(current.getDate() + 1)
        continue
      }

      const daySchedule = workingHours.schedule.find(s => s.dayOfWeek === dayOfWeek)
      if (!daySchedule || !daySchedule.isWorkingDay) {
        current.setDate(current.getDate() + 1)
        continue
      }

      // Check for blackout periods
      const isBlackedOut = workingHours.blackoutPeriods.some(period => 
        current >= period.startDate && current <= period.endDate
      )

      if (isBlackedOut) {
        current.setDate(current.getDate() + 1)
        continue
      }

      const daySlots = this.generateDaySlots(
        current, 
        daySchedule, 
        workingHours, 
        duration,
        timezone
      )

      availability.push(...daySlots)
      current.setDate(current.getDate() + 1)
    }

    return this.filterConflictingSlots(userId, availability)
  }

  /**
   * Check for booking conflicts and suggest alternatives
   */
  static async detectConflicts(
    userId: string,
    startTime: Date,
    endTime: Date
  ): Promise<ConflictDetection> {
    const events = mockCalendar.getCalendarEvents(userId, startTime, endTime)
    const conflicts = []

    for (const event of events) {
      if (event.status === 'cancelled') continue

      const hasOverlap = this.hasTimeOverlap(
        startTime, endTime,
        event.startTime, event.endTime
      )

      if (hasOverlap) {
        conflicts.push({
          eventId: event.id,
          eventTitle: event.title,
          startTime: event.startTime,
          endTime: event.endTime,
          type: event.isAllDay ? 'hard' : 'soft' as 'hard' | 'soft'
        })
      }
    }

    const hasConflict = conflicts.length > 0
    let suggestions: Array<{ startTime: Date, endTime: Date, score: number }> = []

    if (hasConflict) {
      suggestions = await this.generateAlternativeSlots(userId, startTime, endTime)
    }

    return {
      hasConflict,
      conflicts,
      suggestions
    }
  }

  /**
   * Create a new booking with conflict detection and timezone handling
   */
  static async createBooking(bookingRequest: BookingRequest): Promise<{
    success: boolean
    booking?: BookingRequest
    conflicts?: ConflictDetection
    error?: string
  }> {
    const { mentorId, menteeId, startTime, endTime } = bookingRequest

    // Validate 24-hour advance booking policy
    const now = new Date()
    const timeDiff = startTime.getTime() - now.getTime()
    const hoursDiff = timeDiff / (1000 * 60 * 60)

    if (hoursDiff < this.BOOKING_ADVANCE_HOURS) {
      return {
        success: false,
        error: `Bookings must be made at least ${this.BOOKING_ADVANCE_HOURS} hours in advance`
      }
    }

    // Check conflicts for both participants
    const mentorConflicts = await this.detectConflicts(mentorId, startTime, endTime)
    const menteeConflicts = await this.detectConflicts(menteeId, startTime, endTime)

    if (mentorConflicts.hasConflict || menteeConflicts.hasConflict) {
      return {
        success: false,
        conflicts: {
          hasConflict: true,
          conflicts: [...mentorConflicts.conflicts, ...menteeConflicts.conflicts],
          suggestions: mentorConflicts.suggestions
        }
      }
    }

    // Validate working hours for both users
    const mentorAvailable = mockCalendar.isUserAvailable(mentorId, startTime, endTime)
    const menteeAvailable = mockCalendar.isUserAvailable(menteeId, startTime, endTime)

    if (!mentorAvailable || !menteeAvailable) {
      return {
        success: false,
        error: 'Requested time is outside working hours for one or both participants'
      }
    }

    // Create the booking
    const booking: BookingRequest = {
      ...bookingRequest,
      id: `booking-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      requestedAt: now,
      status: 'confirmed'
    }

    return {
      success: true,
      booking
    }
  }

  /**
   * Cancel a booking with 24-hour policy enforcement
   */
  static async cancelBooking(
    bookingId: string,
    userId: string,
    startTime: Date
  ): Promise<{ success: boolean; error?: string }> {
    const now = new Date()
    const timeDiff = startTime.getTime() - now.getTime()
    const hoursDiff = timeDiff / (1000 * 60 * 60)

    if (hoursDiff < this.BOOKING_ADVANCE_HOURS) {
      return {
        success: false,
        error: `Bookings can only be cancelled at least ${this.BOOKING_ADVANCE_HOURS} hours in advance`
      }
    }

    // In production, this would update the database
    return { success: true }
  }

  /**
   * Optimize schedule and provide recommendations
   */
  static async optimizeSchedule(
    userId: string,
    preferences: {
      preferredDuration?: number
      maxMeetingsPerDay?: number
      preferredTimeRanges?: Array<{ start: string, end: string }>
      bufferTime?: number
    } = {}
  ): Promise<ScheduleOptimization> {
    const workingHours = mockCalendar.getWorkingHours(userId)
    const events = mockCalendar.getCalendarEvents(userId)
    
    if (!workingHours) {
      throw new Error('USER_NOT_FOUND')
    }

    // Analyze current schedule patterns
    const analytics = this.analyzeSchedulePatterns(events, workingHours)
    
    // Generate optimized recommendations
    const recommendedSlots = this.generateOptimizedSlots(
      userId, 
      workingHours, 
      events, 
      preferences
    )

    return {
      recommendedSlots,
      analytics
    }
  }

  /**
   * Convert time between timezones
   */
  static convertTimezone(
    date: Date,
    fromTimezone: string,
    toTimezone: string
  ): Date {
    // Simple timezone conversion for demo
    // In production, use libraries like date-fns-tz or luxon
    const utc = date.getTime() + (date.getTimezoneOffset() * 60000)
    
    // Basic offset mapping (in production, use proper timezone libraries)
    const timezoneOffsets: Record<string, number> = {
      'America/New_York': -5,
      'America/Chicago': -6,
      'America/Denver': -7,
      'America/Los_Angeles': -8,
      'UTC': 0,
      'Europe/London': 0,
      'Europe/Berlin': 1,
      'Asia/Tokyo': 9
    }

    const fromOffset = timezoneOffsets[fromTimezone] || -6
    const toOffset = timezoneOffsets[toTimezone] || -6
    const offsetDiff = (toOffset - fromOffset) * 3600000

    return new Date(utc + offsetDiff)
  }

  // Private helper methods

  private static generateDaySlots(
    date: Date,
    daySchedule: any,
    workingHours: MockWorkingHours,
    duration: number,
    timezone: string
  ): AvailabilitySlot[] {
    const slots: AvailabilitySlot[] = []
    const [startHour, startMinute] = daySchedule.startTime.split(':').map(Number)
    const [endHour, endMinute] = daySchedule.endTime.split(':').map(Number)

    const currentTime = new Date(date)
    currentTime.setHours(startHour, startMinute, 0, 0)
    
    const dayEnd = new Date(date)
    dayEnd.setHours(endHour, endMinute, 0, 0)

    while (currentTime < dayEnd) {
      const slotEnd = new Date(currentTime.getTime() + duration * 60 * 1000)
      
      if (slotEnd <= dayEnd) {
        slots.push({
          id: `slot-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          userId: workingHours.userId,
          startTime: new Date(currentTime),
          endTime: new Date(slotEnd),
          duration,
          isAvailable: true,
          isRecurring: false,
          timezone,
          bufferTime: workingHours.bufferTime
        })
      }

      currentTime.setMinutes(currentTime.getMinutes() + 30) // 30-minute increments
    }

    return slots
  }

  private static filterConflictingSlots(
    userId: string,
    slots: AvailabilitySlot[]
  ): AvailabilitySlot[] {
    return slots.filter(slot => 
      mockCalendar.isUserAvailable(userId, slot.startTime, slot.endTime)
    )
  }

  private static hasTimeOverlap(
    start1: Date, end1: Date,
    start2: Date, end2: Date
  ): boolean {
    return start1 < end2 && start2 < end1
  }

  private static async generateAlternativeSlots(
    userId: string,
    originalStart: Date,
    originalEnd: Date
  ): Promise<Array<{ startTime: Date, endTime: Date, score: number }>> {
    const duration = originalEnd.getTime() - originalStart.getTime()
    const alternatives: Array<{ startTime: Date, endTime: Date, score: number }> = []

    // Check next 7 days for alternatives
    for (let i = 0; i < 7; i++) {
      const checkDate = new Date(originalStart)
      checkDate.setDate(checkDate.getDate() + i)
      
      const daySlots = await this.getUserAvailability(
        userId,
        checkDate,
        checkDate,
        { duration: duration / (1000 * 60) }
      )

      daySlots.slice(0, 3).forEach((slot, index) => {
        alternatives.push({
          startTime: slot.startTime,
          endTime: slot.endTime,
          score: 100 - (i * 10) - (index * 5) // Closer dates and earlier slots get higher scores
        })
      })
    }

    return alternatives.sort((a, b) => b.score - a.score).slice(0, 5)
  }

  private static analyzeSchedulePatterns(
    events: MockCalendarEvent[],
    _workingHours: MockWorkingHours
  ) {
    const hourFrequency: Record<number, number> = {}
    const dayFrequency: Record<number, number> = {}
    const totalResponseTime = 0
    const responseCount = 0

    events.forEach(event => {
      const hour = event.startTime.getHours()
      const day = event.startTime.getDay()
      
      hourFrequency[hour] = (hourFrequency[hour] || 0) + 1
      dayFrequency[day] = (dayFrequency[day] || 0) + 1
    })

    const preferredTimes = Object.entries(hourFrequency)
      .map(([hour, frequency]) => ({ hour: parseInt(hour), day: 0, frequency }))
      .sort((a, b) => b.frequency - a.frequency)
      .slice(0, 5)

    return {
      averageResponseTime: responseCount > 0 ? totalResponseTime / responseCount : 0,
      preferredTimes,
      busyPeriods: [] // Would calculate from event density
    }
  }

  private static generateOptimizedSlots(
    userId: string,
    workingHours: MockWorkingHours,
    _events: MockCalendarEvent[],
    _preferences: unknown
  ) {
    // Generate recommendations based on patterns and preferences
    const now = new Date()
    const _nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
    
    const recommendations: Array<{ startTime: Date; endTime: Date; score: number; reason: string }> = []
    
    // Recommend preferred times based on working hours
    workingHours.preferredMeetingTimes.forEach(pref => {
      const nextOccurrence = new Date(now)
      nextOccurrence.setDate(nextOccurrence.getDate() + (pref.day - now.getDay() + 7) % 7)
      const [hour, minute] = pref.startTime.split(':').map(Number)
      nextOccurrence.setHours(hour, minute, 0, 0)
      
      recommendations.push({
        startTime: nextOccurrence,
        endTime: new Date(nextOccurrence.getTime() + 60 * 60 * 1000),
        score: 95,
        reason: 'Matches your preferred meeting times'
      })
    })

    return recommendations.sort((a, b) => b.score - a.score).slice(0, 5)
  }
}

// Export utilities
