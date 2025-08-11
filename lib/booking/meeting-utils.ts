// Meeting and Calendar Utilities
import { faker } from '@faker-js/faker'

export interface CalendarEvent {
  id: string
  title: string
  description?: string
  startTime: Date
  endTime: Date
  location?: string
  attendees: Array<{
    email: string
    name: string
    role: 'organizer' | 'attendee'
    status: 'pending' | 'accepted' | 'declined'
  }>
  meetingUrl?: string
  timezone: string
  recurrence?: {
    frequency: 'daily' | 'weekly' | 'monthly'
    interval: number
    endDate?: Date
  }
}

export interface MeetingReminder {
  id: string
  bookingId: string
  type: 'email' | 'sms' | 'push'
  scheduledTime: Date
  recipient: string
  status: 'pending' | 'sent' | 'failed'
  template: string
  content: {
    subject: string
    body: string
    actionUrl?: string
  }
}

/**
 * Generate meeting URL (Google Meet, Zoom, etc.)
 */
export function generateMeetingUrl(provider: 'google' | 'zoom' | 'teams' = 'google'): string {
  switch (provider) {
    case 'google':
      return `https://meet.google.com/${faker.string.alphanumeric(10)}-${faker.string.alphanumeric(4)}-${faker.string.alphanumeric(3)}`
    case 'zoom':
      return `https://zoom.us/j/${faker.string.numeric(10)}?pwd=${faker.string.alphanumeric(8)}`
    case 'teams':
      return `https://teams.microsoft.com/l/meetup-join/${faker.string.alphanumeric(20)}`
    default:
      return generateMeetingUrl('google')
  }
}

/**
 * Create calendar event from booking
 */
export function createCalendarEvent(
  bookingId: string,
  title: string,
  startTime: Date,
  endTime: Date,
  mentorEmail: string,
  mentorName: string,
  menteeEmail: string,
  menteeName: string,
  meetingUrl?: string,
  description?: string
): CalendarEvent {
  return {
    id: `cal-${bookingId}`,
    title,
    description: description || `Mentoring session between ${mentorName} and ${menteeName}`,
    startTime,
    endTime,
    location: meetingUrl || 'Virtual Meeting',
    attendees: [
      {
        email: mentorEmail,
        name: mentorName,
        role: 'organizer',
        status: 'accepted'
      },
      {
        email: menteeEmail,
        name: menteeName,
        role: 'attendee',
        status: 'pending'
      }
    ],
    meetingUrl,
    timezone: 'America/Chicago', // Default timezone
  }
}

/**
 * Generate calendar invite content (iCal format)
 */
export function generateCalendarInvite(event: CalendarEvent): string {
  const formatDate = (date: Date): string => {
    return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
  }

  const ical = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Capital Factory//Mentoring Platform//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:REQUEST',
    'BEGIN:VEVENT',
    `UID:${event.id}@capitalfactory.com`,
    `DTSTART:${formatDate(event.startTime)}`,
    `DTEND:${formatDate(event.endTime)}`,
    `DTSTAMP:${formatDate(new Date())}`,
    `ORGANIZER;CN=${event.attendees.find(a => a.role === 'organizer')?.name}:mailto:${event.attendees.find(a => a.role === 'organizer')?.email}`,
    ...event.attendees.filter(a => a.role === 'attendee').map(attendee => 
      `ATTENDEE;CN=${attendee.name};RSVP=TRUE:mailto:${attendee.email}`
    ),
    `SUMMARY:${event.title}`,
    `DESCRIPTION:${event.description || ''}${event.meetingUrl ? `\\n\\nJoin Meeting: ${event.meetingUrl}` : ''}`,
    event.location ? `LOCATION:${event.location}` : '',
    'STATUS:CONFIRMED',
    'SEQUENCE:0',
    'END:VEVENT',
    'END:VCALENDAR'
  ].filter(line => line !== '').join('\r\n')

  return ical
}

/**
 * Schedule meeting reminders
 */
export function scheduleMeetingReminders(
  bookingId: string,
  startTime: Date,
  mentorEmail: string,
  menteeEmail: string,
  mentorName: string,
  menteeName: string,
  meetingUrl?: string
): MeetingReminder[] {
  const reminders: MeetingReminder[] = []
  const reminderTimes = [
    { hours: 24, label: '24 hours' },
    { hours: 2, label: '2 hours' },
    { hours: 0.25, label: '15 minutes' }
  ]

  reminderTimes.forEach(({ hours, label }) => {
    const reminderTime = new Date(startTime.getTime() - (hours * 60 * 60 * 1000))
    
    // Skip if reminder time is in the past
    if (reminderTime <= new Date()) return

    // Create reminder for mentor
    reminders.push({
      id: `reminder-${bookingId}-mentor-${hours}h`,
      bookingId,
      type: 'email',
      scheduledTime: reminderTime,
      recipient: mentorEmail,
      status: 'pending',
      template: 'mentor_reminder',
      content: {
        subject: `Upcoming mentoring session in ${label}`,
        body: `Hi ${mentorName},\n\nYou have a mentoring session with ${menteeName} starting in ${label}.\n\nTime: ${startTime.toLocaleString()}\n${meetingUrl ? `Meeting Link: ${meetingUrl}` : ''}\n\nBest regards,\nCapital Factory Team`,
        actionUrl: meetingUrl
      }
    })

    // Create reminder for mentee
    reminders.push({
      id: `reminder-${bookingId}-mentee-${hours}h`,
      bookingId,
      type: 'email',
      scheduledTime: reminderTime,
      recipient: menteeEmail,
      status: 'pending',
      template: 'mentee_reminder',
      content: {
        subject: `Upcoming mentoring session in ${label}`,
        body: `Hi ${menteeName},\n\nYou have a mentoring session with ${mentorName} starting in ${label}.\n\nTime: ${startTime.toLocaleString()}\n${meetingUrl ? `Meeting Link: ${meetingUrl}` : ''}\n\nBest regards,\nCapital Factory Team`,
        actionUrl: meetingUrl
      }
    })
  })

  return reminders
}

/**
 * Generate follow-up message templates
 */
export function generateFollowUpTemplates(
  mentorName: string,
  menteeName: string,
  sessionDate: Date,
  topicsDiscussed?: string[],
  actionItems?: string[]
): {
  mentorTemplate: string
  menteeTemplate: string
} {
  const sessionDateStr = sessionDate.toLocaleDateString()
  
  const mentorTemplate = `Hi ${menteeName},

Thank you for our mentoring session on ${sessionDateStr}. I enjoyed our conversation and hope you found it valuable.

${topicsDiscussed && topicsDiscussed.length > 0 ? 
  `We discussed:\n${topicsDiscussed.map(topic => `• ${topic}`).join('\n')}\n\n` : 
  ''
}${actionItems && actionItems.length > 0 ? 
  `Action items for you:\n${actionItems.map(item => `• ${item}`).join('\n')}\n\n` : 
  ''
}Feel free to reach out if you have any questions or would like to schedule another session.

Best regards,
${mentorName}`

  const menteeTemplate = `Hi ${mentorName},

Thank you for taking the time to mentor me on ${sessionDateStr}. Your insights and guidance were incredibly valuable.

${topicsDiscussed && topicsDiscussed.length > 0 ? 
  `Key takeaways from our discussion:\n${topicsDiscussed.map(topic => `• ${topic}`).join('\n')}\n\n` : 
  ''
}I'll work on the action items we discussed and would love to schedule a follow-up session to share my progress.

Thank you again for your time and expertise.

Best regards,
${menteeName}`

  return {
    mentorTemplate,
    menteeTemplate
  }
}

/**
 * Calculate meeting preparation time
 */
export function calculatePreparationTime(
  meetingType: string,
  duration: number, // in minutes
  isFirstMeeting: boolean = false
): number {
  // Base preparation time based on meeting type
  let baseTime = 0

  switch (meetingType) {
    case 'one-on-one':
      baseTime = 15
      break
    case 'group':
      baseTime = 30
      break
    case 'workshop':
      baseTime = 60
      break
    case 'office-hours':
      baseTime = 10
      break
    default:
      baseTime = 15
  }

  // Adjust for duration
  if (duration > 60) {
    baseTime += 15
  }

  // Extra time for first meetings
  if (isFirstMeeting) {
    baseTime += 10
  }

  return baseTime
}

/**
 * Generate meeting agenda suggestions
 */
export function generateAgendaSuggestions(
  mentorExpertise: string[],
  menteeGoals: string[],
  sessionType: string = 'one-on-one',
  duration: number = 60
): string[] {
  const suggestions: string[] = []

  // Common agenda items
  suggestions.push('Introductions and goals alignment')
  
  // Based on expertise and goals overlap
  const commonAreas = mentorExpertise.filter(skill => 
    menteeGoals.some(goal => goal.toLowerCase().includes(skill.toLowerCase()))
  )

  commonAreas.forEach(area => {
    suggestions.push(`Deep dive into ${area}`)
    suggestions.push(`Practical examples and case studies in ${area}`)
  })

  // Session-specific items
  if (sessionType === 'workshop') {
    suggestions.push('Hands-on exercises and activities')
    suggestions.push('Group discussion and Q&A')
  } else {
    suggestions.push('Current challenges and roadblocks')
    suggestions.push('Action items and next steps')
  }

  // Duration-based additions
  if (duration >= 90) {
    suggestions.push('Extended Q&A session')
    suggestions.push('Resource sharing and recommendations')
  }

  suggestions.push('Feedback and session wrap-up')

  return suggestions
}

/**
 * Validate meeting URL
 */
export function validateMeetingUrl(url: string): { valid: boolean; provider?: string; error?: string } {
  if (!url) {
    return { valid: false, error: 'Meeting URL is required' }
  }

  const urlPattern = /^https?:\/\/.+/
  if (!urlPattern.test(url)) {
    return { valid: false, error: 'Invalid URL format' }
  }

  // Check for known providers
  if (url.includes('meet.google.com')) {
    return { valid: true, provider: 'google' }
  } else if (url.includes('zoom.us')) {
    return { valid: true, provider: 'zoom' }
  } else if (url.includes('teams.microsoft.com')) {
    return { valid: true, provider: 'teams' }
  } else if (url.includes('webex.com')) {
    return { valid: true, provider: 'webex' }
  }

  // Generic validation for other providers
  return { valid: true, provider: 'other' }
}

/**
 * Calculate time zone differences
 */
export function calculateTimeZoneDifference(
  tz1: string,
  tz2: string,
  meetingTime: Date
): {
  hoursDifference: number
  tz1Time: string
  tz2Time: string
} {
  const tz1Time = meetingTime.toLocaleString('en-US', { timeZone: tz1 })
  const tz2Time = meetingTime.toLocaleString('en-US', { timeZone: tz2 })
  
  const tz1Date = new Date(tz1Time)
  const tz2Date = new Date(tz2Time)
  
  const hoursDifference = (tz1Date.getTime() - tz2Date.getTime()) / (1000 * 60 * 60)

  return {
    hoursDifference,
    tz1Time,
    tz2Time
  }
}
