// Booking Management Helper Functions
import { mockMeetings, MockBooking } from '@/lib/mocks/meetings'
import { mockUsers as _mockUsers } from '@/lib/mocks/users'
import { User } from '@/lib/auth/helpers'

export interface BookingValidation {
  valid: boolean
  error?: string
}

export interface ModificationPermission {
  allowed: boolean
  reason?: string
}

export interface BookingCost {
  hourlyRate: number
  duration: number // in hours
  subtotal: number
  tax: number
  total: number
}

// 24-hour modification window (in milliseconds)
const MODIFICATION_WINDOW = 24 * 60 * 60 * 1000

/**
 * Validate booking time constraints
 */
export function validateBookingTime(startTime: Date, endTime: Date): BookingValidation {
  const now = new Date()
  
  // Check if start time is in the future
  if (startTime <= now) {
    return {
      valid: false,
      error: 'Start time must be in the future'
    }
  }
  
  // Check if end time is after start time
  if (endTime <= startTime) {
    return {
      valid: false,
      error: 'End time must be after start time'
    }
  }
  
  // Check minimum duration (15 minutes)
  const duration = endTime.getTime() - startTime.getTime()
  const minDuration = 15 * 60 * 1000 // 15 minutes
  if (duration < minDuration) {
    return {
      valid: false,
      error: 'Minimum booking duration is 15 minutes'
    }
  }
  
  // Check maximum duration (4 hours)
  const maxDuration = 4 * 60 * 60 * 1000 // 4 hours
  if (duration > maxDuration) {
    return {
      valid: false,
      error: 'Maximum booking duration is 4 hours'
    }
  }
  
  // Check if booking is too far in the future (6 months)
  const maxAdvanceTime = 6 * 30 * 24 * 60 * 60 * 1000 // 6 months
  if (startTime.getTime() - now.getTime() > maxAdvanceTime) {
    return {
      valid: false,
      error: 'Cannot book more than 6 months in advance'
    }
  }
  
  // Check business hours (9 AM - 6 PM)
  const startHour = startTime.getHours()
  const endHour = endTime.getHours()
  if (startHour < 9 || endHour > 18) {
    return {
      valid: false,
      error: 'Bookings must be within business hours (9 AM - 6 PM)'
    }
  }
  
  // Check weekdays only
  const dayOfWeek = startTime.getDay()
  if (dayOfWeek === 0 || dayOfWeek === 6) {
    return {
      valid: false,
      error: 'Bookings are only available Monday through Friday'
    }
  }
  
  return { valid: true }
}

/**
 * Check for booking conflicts
 */
export function checkAvailabilityConflicts(
  mentorId: string, 
  startTime: Date, 
  endTime: Date,
  excludeBookingId?: string
): MockBooking[] {
  const allBookings = mockMeetings.getAllBookings()
  const allMeetings = mockMeetings.getAllMeetings()
  
  // Check booking conflicts
  const bookingConflicts = allBookings.filter(booking => {
    if (booking.id === excludeBookingId) return false
    if (booking.mentorId !== mentorId) return false
    if (booking.status === 'cancelled') return false
    
    // Check for time overlap
    return (
      (startTime >= booking.startTime && startTime < booking.endTime) ||
      (endTime > booking.startTime && endTime <= booking.endTime) ||
      (startTime <= booking.startTime && endTime >= booking.endTime)
    )
  })
  
  // Check meeting conflicts
  const meetingConflicts = allMeetings.filter(meeting => {
    if (meeting.mentorId !== mentorId) return false
    if (meeting.status === 'cancelled') return false
    
    // Check for time overlap with scheduled meetings
    return (
      (startTime >= meeting.scheduledStartTime && startTime < meeting.scheduledEndTime) ||
      (endTime > meeting.scheduledStartTime && endTime <= meeting.scheduledEndTime) ||
      (startTime <= meeting.scheduledStartTime && endTime >= meeting.scheduledEndTime)
    )
  })
  
  // Convert meetings to booking format for consistency
  const meetingAsBookings: MockBooking[] = meetingConflicts.map(meeting => ({
    id: meeting.id,
    mentorId: meeting.mentorId,
    menteeId: meeting.menteeId,
    slotId: `meeting-slot-${meeting.id}`,
    startTime: meeting.scheduledStartTime,
    endTime: meeting.scheduledEndTime,
    status: 'confirmed',
    agenda: meeting.agenda,
    meetingUrl: meeting.meetingUrl,
    createdAt: meeting.createdAt,
    updatedAt: meeting.updatedAt,
  }))
  
  return [...bookingConflicts, ...meetingAsBookings]
}

/**
 * Check if user can modify a booking (24-hour window)
 */
export function canModifyBooking(booking: MockBooking, user: User): ModificationPermission {
  const now = new Date()
  
  // Admin can always modify
  if (user.role === 'admin') {
    return { allowed: true }
  }
  
  // Only participants can modify
  if (booking.mentorId !== user.id && booking.menteeId !== user.id) {
    return {
      allowed: false,
      reason: 'Only booking participants can modify this booking'
    }
  }
  
  // Cannot modify cancelled bookings
  if (booking.status === 'cancelled') {
    return {
      allowed: false,
      reason: 'Cannot modify cancelled booking'
    }
  }
  
  // Check 24-hour modification window
  const timeUntilBooking = booking.startTime.getTime() - now.getTime()
  if (timeUntilBooking < MODIFICATION_WINDOW) {
    return {
      allowed: false,
      reason: 'Cannot modify booking within 24 hours of start time'
    }
  }
  
  return { allowed: true }
}

/**
 * Calculate booking cost
 */
export function calculateBookingCost(mentor: any, startTime: Date, endTime: Date): BookingCost | null {
  // For now, return null as we don't have pricing in mock data
  // In production, this would calculate based on mentor's hourly rate
  
  const duration = (endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60) // hours
  const hourlyRate = 100 // Default rate, would come from mentor profile
  const subtotal = duration * hourlyRate
  const tax = subtotal * 0.08 // 8% tax
  const total = subtotal + tax
  
  return {
    hourlyRate,
    duration,
    subtotal,
    tax,
    total
  }
}

/**
 * Get available time slots for a mentor
 */
export function getAvailableTimeSlots(
  mentorId: string, 
  date: Date, 
  durationMinutes: number = 60
): Date[] {
  const availableSlots: Date[] = []
  const dayStart = new Date(date)
  dayStart.setHours(9, 0, 0, 0) // 9 AM
  
  const dayEnd = new Date(date)
  dayEnd.setHours(18, 0, 0, 0) // 6 PM
  
  // Generate 30-minute intervals
  const intervalMinutes = 30
  let currentTime = new Date(dayStart)
  
  while (currentTime < dayEnd) {
    const slotEnd = new Date(currentTime.getTime() + durationMinutes * 60 * 1000)
    
    // Check if this slot would end before day end
    if (slotEnd <= dayEnd) {
      // Check for conflicts
      const conflicts = checkAvailabilityConflicts(mentorId, currentTime, slotEnd)
      
      if (conflicts.length === 0) {
        availableSlots.push(new Date(currentTime))
      }
    }
    
    // Move to next interval
    currentTime = new Date(currentTime.getTime() + intervalMinutes * 60 * 1000)
  }
  
  return availableSlots
}

/**
 * Check if mentor is available during a time period
 */
export function isMentorAvailable(
  mentorId: string, 
  startTime: Date, 
  endTime: Date
): boolean {
  const conflicts = checkAvailabilityConflicts(mentorId, startTime, endTime)
  return conflicts.length === 0
}

/**
 * Get booking status transitions
 */
export function getValidStatusTransitions(currentStatus: string): string[] {
  switch (currentStatus) {
    case 'pending':
      return ['confirmed', 'cancelled']
    case 'confirmed':
      return ['cancelled', 'completed', 'in-progress']
    case 'in-progress':
      return ['completed', 'cancelled']
    case 'completed':
      return [] // No transitions from completed
    case 'cancelled':
      return [] // No transitions from cancelled
    default:
      return []
  }
}

/**
 * Validate booking status transition
 */
export function validateStatusTransition(
  currentStatus: string, 
  newStatus: string
): BookingValidation {
  const validTransitions = getValidStatusTransitions(currentStatus)
  
  if (!validTransitions.includes(newStatus)) {
    return {
      valid: false,
      error: `Cannot transition from ${currentStatus} to ${newStatus}`
    }
  }
  
  return { valid: true }
}

/**
 * Calculate estimated booking confirmation time
 */
export function getEstimatedConfirmationTime(_mentorId: string): number {
  // Based on mentor's historical response time
  // For now, return a default of 2 hours
  return 2 * 60 * 60 * 1000 // 2 hours in milliseconds
}

/**
 * Check if booking needs reminder
 */
export function needsReminder(booking: MockBooking): boolean {
  const now = new Date()
  const timeUntilBooking = booking.startTime.getTime() - now.getTime()
  
  // Send reminder 24 hours before
  const reminderWindow = 24 * 60 * 60 * 1000
  
  return timeUntilBooking <= reminderWindow && timeUntilBooking > 0 && booking.status === 'confirmed'
}

/**
 * Generate booking reference number
 */
export function generateBookingReference(): string {
  const timestamp = Date.now().toString(36)
  const random = Math.random().toString(36).substring(2, 8)
  return `BK-${timestamp}-${random}`.toUpperCase()
}
