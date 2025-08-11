// Timezone Conversion Utilities
import { mockUsers } from '../mocks/users'

export interface TimezoneInfo {
  timezone: string
  offset: number // UTC offset in hours
  abbreviation: string
  isDST: boolean
}

export interface ConvertedTime {
  originalTime: Date
  originalTimezone: string
  convertedTime: Date
  targetTimezone: string
  formattedTime: string
  localTime: string
}

export class TimezoneConverter {
  // Common timezone mappings with UTC offsets
  private static readonly TIMEZONE_OFFSETS: Record<string, { offset: number, abbreviation: string, dstOffset?: number }> = {
    'UTC': { offset: 0, abbreviation: 'UTC' },
    'America/New_York': { offset: -5, abbreviation: 'EST', dstOffset: -4 },
    'America/Chicago': { offset: -6, abbreviation: 'CST', dstOffset: -5 },
    'America/Denver': { offset: -7, abbreviation: 'MST', dstOffset: -6 },
    'America/Los_Angeles': { offset: -8, abbreviation: 'PST', dstOffset: -7 },
    'America/Phoenix': { offset: -7, abbreviation: 'MST' }, // No DST
    'Europe/London': { offset: 0, abbreviation: 'GMT', dstOffset: 1 },
    'Europe/Berlin': { offset: 1, abbreviation: 'CET', dstOffset: 2 },
    'Europe/Paris': { offset: 1, abbreviation: 'CET', dstOffset: 2 },
    'Asia/Tokyo': { offset: 9, abbreviation: 'JST' },
    'Asia/Shanghai': { offset: 8, abbreviation: 'CST' },
    'Asia/Kolkata': { offset: 5.5, abbreviation: 'IST' },
    'Australia/Sydney': { offset: 10, abbreviation: 'AEST', dstOffset: 11 },
    'Pacific/Auckland': { offset: 12, abbreviation: 'NZST', dstOffset: 13 }
  }

  /**
   * Convert time from one timezone to another
   */
  static convertTime(
    date: Date,
    fromTimezone: string,
    toTimezone: string
  ): ConvertedTime {
    const fromInfo = this.getTimezoneInfo(fromTimezone, date)
    const toInfo = this.getTimezoneInfo(toTimezone, date)

    // Calculate the time difference
    const offsetDiff = (toInfo.offset - fromInfo.offset) * 3600000 // Convert to milliseconds

    // Convert the time
    const convertedTime = new Date(date.getTime() + offsetDiff)

    // Format times for display
    const formattedTime = this.formatTimeWithTimezone(convertedTime, toTimezone)
    const localTime = this.formatTimeWithTimezone(date, fromTimezone)

    return {
      originalTime: date,
      originalTimezone: fromTimezone,
      convertedTime,
      targetTimezone: toTimezone,
      formattedTime,
      localTime
    }
  }

  /**
   * Convert a meeting time to all participants' timezones
   */
  static convertForParticipants(
    meetingTime: Date,
    organizerTimezone: string,
    participantIds: string[]
  ): Array<{
    participantId: string
    participantName: string
    participantTimezone: string
    localTime: ConvertedTime
  }> {
    const conversions = []

    for (const participantId of participantIds) {
      const participant = mockUsers.getUserById(participantId)
      if (!participant) continue

      const localTime = this.convertTime(
        meetingTime,
        organizerTimezone,
        participant.timezone
      )

      conversions.push({
        participantId,
        participantName: `${participant.firstName} ${participant.lastName}`,
        participantTimezone: participant.timezone,
        localTime
      })
    }

    return conversions
  }

  /**
   * Find optimal meeting time across multiple timezones
   */
  static findOptimalMeetingTime(
    participantTimezones: string[],
    _preferredDuration: number = 60,
    workingHourStart: number = 9,
    workingHourEnd: number = 17
  ): Array<{
    time: Date
    score: number
    participantTimes: Array<{
      timezone: string
      localTime: Date
      isWorkingHours: boolean
      hour: number
    }>
  }> {
    const suggestions = []
    const baseDate = new Date()
    baseDate.setDate(baseDate.getDate() + 1) // Start from tomorrow

    // Check next 7 days
    for (let day = 0; day < 7; day++) {
      // Check each hour of the day
      for (let hour = 0; hour < 24; hour++) {
        const proposedTime = new Date(baseDate)
        proposedTime.setDate(proposedTime.getDate() + day)
        proposedTime.setHours(hour, 0, 0, 0)

        let score = 0
        let workingHoursCount = 0
        const participantTimes = []

        // Check how this time works for each participant
        for (const timezone of participantTimezones) {
          const localTime = this.convertTime(proposedTime, 'UTC', timezone)
          const localHour = localTime.convertedTime.getHours()
          const isWorkingHours = localHour >= workingHourStart && localHour <= workingHourEnd

          if (isWorkingHours) {
            workingHoursCount++
            score += 20
          }

          // Prefer certain hours
          if (localHour >= 10 && localHour <= 14) {
            score += 10 // Prefer mid-day
          } else if (localHour >= 8 && localHour <= 9 || localHour >= 15 && localHour <= 16) {
            score += 5 // OK hours
          }

          // Avoid very early or late hours
          if (localHour < 7 || localHour > 19) {
            score -= 20
          }

          participantTimes.push({
            timezone,
            localTime: localTime.convertedTime,
            isWorkingHours,
            hour: localHour
          })
        }

        // Only suggest times where at least 80% of participants are in working hours
        if (workingHoursCount >= Math.ceil(participantTimezones.length * 0.8)) {
          suggestions.push({
            time: proposedTime,
            score,
            participantTimes
          })
        }
      }
    }

    return suggestions
      .sort((a, b) => b.score - a.score)
      .slice(0, 10) // Return top 10 suggestions
  }

  /**
   * Get timezone information for a specific timezone and date
   */
  static getTimezoneInfo(timezone: string, date: Date = new Date()): TimezoneInfo {
    const tzData = this.TIMEZONE_OFFSETS[timezone]
    if (!tzData) {
      throw new Error(`Unsupported timezone: ${timezone}`)
    }

    // Simple DST detection (in production, use a proper timezone library)
    const isDST = this.isDaylightSavingTime(date, timezone)
    const offset = isDST && tzData.dstOffset !== undefined ? tzData.dstOffset : tzData.offset

    return {
      timezone,
      offset,
      abbreviation: tzData.abbreviation + (isDST ? 'T' : ''),
      isDST
    }
  }

  /**
   * Format time with timezone information
   */
  static formatTimeWithTimezone(date: Date, timezone: string): string {
    const tzInfo = this.getTimezoneInfo(timezone, date)
    const hours = date.getHours().toString().padStart(2, '0')
    const minutes = date.getMinutes().toString().padStart(2, '0')
    
    return `${hours}:${minutes} ${tzInfo.abbreviation}`
  }

  /**
   * Create a timezone-aware schedule display
   */
  static createScheduleDisplay(
    events: Array<{ startTime: Date; endTime: Date; title: string }>,
    userTimezone: string,
    displayTimezone?: string
  ): Array<{
    title: string
    originalTime: string
    displayTime: string
    duration: string
    timezoneNote?: string
  }> {
    const targetTimezone = displayTimezone || userTimezone
    
    return events.map(event => {
      const startConverted = this.convertTime(event.startTime, userTimezone, targetTimezone)
      const endConverted = this.convertTime(event.endTime, userTimezone, targetTimezone)
      
      const duration = Math.round((event.endTime.getTime() - event.startTime.getTime()) / (1000 * 60))
      const durationText = `${Math.floor(duration / 60)}h ${duration % 60}m`

      return {
        title: event.title,
        originalTime: `${this.formatTimeWithTimezone(event.startTime, userTimezone)} - ${this.formatTimeWithTimezone(event.endTime, userTimezone)}`,
        displayTime: `${startConverted.formattedTime} - ${endConverted.formattedTime}`,
        duration: durationText,
        timezoneNote: targetTimezone !== userTimezone ? 
          `Times shown in ${targetTimezone}` : undefined
      }
    })
  }

  /**
   * Validate if a time slot works across multiple timezones
   */
  static validateMultiTimezoneSlot(
    startTime: Date,
    endTime: Date,
    participantTimezones: string[],
    constraints: {
      minWorkingHourParticipants?: number
      maxLateHourParticipants?: number
      workingHourStart?: number
      workingHourEnd?: number
    } = {}
  ): {
    isValid: boolean
    issues: string[]
    warnings: string[]
    participantAnalysis: Array<{
      timezone: string
      localStartTime: Date
      localEndTime: Date
      isWorkingHours: boolean
      isLateHours: boolean
    }>
  } {
    const {
      minWorkingHourParticipants = Math.ceil(participantTimezones.length * 0.8),
      maxLateHourParticipants = Math.floor(participantTimezones.length * 0.2),
      workingHourStart = 8,
      workingHourEnd = 18
    } = constraints

    const issues = []
    const warnings = []
    const participantAnalysis = []
    
    let workingHourCount = 0
    let lateHourCount = 0

    for (const timezone of participantTimezones) {
      const localStart = this.convertTime(startTime, 'UTC', timezone)
      const localEnd = this.convertTime(endTime, 'UTC', timezone)
      
      const startHour = localStart.convertedTime.getHours()
      const endHour = localEnd.convertedTime.getHours()
      
      const isWorkingHours = startHour >= workingHourStart && endHour <= workingHourEnd
      const isLateHours = startHour < 6 || startHour > 22 || endHour < 6 || endHour > 22

      if (isWorkingHours) workingHourCount++
      if (isLateHours) lateHourCount++

      participantAnalysis.push({
        timezone,
        localStartTime: localStart.convertedTime,
        localEndTime: localEnd.convertedTime,
        isWorkingHours,
        isLateHours
      })
    }

    // Validation checks
    if (workingHourCount < minWorkingHourParticipants) {
      issues.push(`Only ${workingHourCount} of ${participantTimezones.length} participants are in working hours (minimum: ${minWorkingHourParticipants})`)
    }

    if (lateHourCount > maxLateHourParticipants) {
      issues.push(`${lateHourCount} participants would be in late hours (maximum: ${maxLateHourParticipants})`)
    }

    // Generate warnings
    if (workingHourCount < participantTimezones.length) {
      warnings.push(`${participantTimezones.length - workingHourCount} participants are outside normal working hours`)
    }

    return {
      isValid: issues.length === 0,
      issues,
      warnings,
      participantAnalysis
    }
  }

  // Private helper methods

  private static isDaylightSavingTime(date: Date, timezone: string): boolean {
    // Simple DST detection for common timezones
    // In production, use a proper timezone library like luxon or date-fns-tz
    const month = date.getMonth()
    const _day = date.getDate()

    switch (timezone) {
      case 'America/New_York':
      case 'America/Chicago':
      case 'America/Denver':
      case 'America/Los_Angeles':
        // US DST: Second Sunday in March to first Sunday in November
        return month > 2 && month < 10 // Simplified approximation
      
      case 'Europe/London':
      case 'Europe/Berlin':
      case 'Europe/Paris':
        // EU DST: Last Sunday in March to last Sunday in October
        return month > 2 && month < 9 // Simplified approximation
      
      default:
        return false
    }
  }
}

export default TimezoneConverter
