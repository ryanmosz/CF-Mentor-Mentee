// Notification Integrations with Booking, Matching, and Reputation Systems
import { notificationService } from './service'
import { NotificationType, NotificationChannel, NotificationContext } from './types'
import { mockUsers } from '@/lib/mocks/users'
import { mockMeetings } from '@/lib/mocks/meetings'

/**
 * Booking System Integration
 */
export class BookingNotificationIntegration {
  /**
   * Send notification when a new booking is created
   */
  static async notifyBookingCreated(bookingId: string): Promise<void> {
    const booking = mockMeetings.getBookingById(bookingId)
    if (!booking) return

    const mentor = mockUsers.getUserById(booking.mentorId)
    const mentee = mockUsers.getUserById(booking.menteeId)
    if (!mentor || !mentee) return

    const context: NotificationContext = {
      user: {
        userId: mentor.id,
        email: mentor.email,
        timezone: mentor.timezone || 'America/Chicago',
        firstName: mentor.firstName,
        lastName: mentor.lastName,
      },
      booking: {
        id: booking.id,
        mentorName: `${mentor.firstName} ${mentor.lastName}`,
        menteeName: `${mentee.firstName} ${mentee.lastName}`,
        startTime: booking.startTime,
        endTime: booking.endTime,
        agenda: booking.agenda,
        meetingUrl: booking.meetingUrl,
      },
      // Template variables
      mentorName: `${mentor.firstName} ${mentor.lastName}`,
      menteeName: `${mentee.firstName} ${mentee.lastName}`,
      date: booking.startTime.toLocaleDateString(),
      startTime: booking.startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      endTime: booking.endTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      timezone: mentor.timezone || 'America/Chicago',
      duration: Math.round((booking.endTime.getTime() - booking.startTime.getTime()) / (1000 * 60)),
      agenda: booking.agenda || 'General mentoring session',
      menteeCompany: mentee.company || 'Not specified',
      menteeRole: mentee.role || 'Not specified',
      menteeEmail: mentee.email,
      confirmationUrl: `https://app.capitalfactory.com/bookings/${booking.id}/confirm`,
    }

    await notificationService.sendNotification(
      mentor.id,
      NotificationType.BOOKING_CREATED,
      context,
      {
        channels: [NotificationChannel.EMAIL, NotificationChannel.IN_APP],
        relatedEntityId: booking.id,
        relatedEntityType: 'booking',
      }
    )

    console.log(`[BOOKING INTEGRATION] Sent booking created notification for ${bookingId}`)
  }

  /**
   * Send notification when a booking is confirmed
   */
  static async notifyBookingConfirmed(bookingId: string): Promise<void> {
    const booking = mockMeetings.getBookingById(bookingId)
    if (!booking) return

    const mentor = mockUsers.getUserById(booking.mentorId)
    const mentee = mockUsers.getUserById(booking.menteeId)
    if (!mentor || !mentee) return

    // Notify mentee
    const menteeContext: NotificationContext = {
      user: {
        userId: mentee.id,
        email: mentee.email,
        timezone: mentee.timezone || 'America/Chicago',
        firstName: mentee.firstName,
        lastName: mentee.lastName,
      },
      booking: {
        id: booking.id,
        mentorName: `${mentor.firstName} ${mentor.lastName}`,
        menteeName: `${mentee.firstName} ${mentee.lastName}`,
        startTime: booking.startTime,
        endTime: booking.endTime,
        agenda: booking.agenda,
        meetingUrl: booking.meetingUrl,
      },
      // Template variables
      menteeName: `${mentee.firstName} ${mentee.lastName}`,
      mentorName: `${mentor.firstName} ${mentor.lastName}`,
      date: booking.startTime.toLocaleDateString(),
      startTime: booking.startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      endTime: booking.endTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      timezone: mentee.timezone || 'America/Chicago',
      duration: Math.round((booking.endTime.getTime() - booking.startTime.getTime()) / (1000 * 60)),
      meetingUrl: booking.meetingUrl || 'https://meet.google.com/generated-link',
      calendarUrl: `https://calendar.google.com/calendar/render?action=TEMPLATE&text=Mentoring+Session+with+${encodeURIComponent(mentor.firstName + ' ' + mentor.lastName)}`,
      agenda: booking.agenda || 'General mentoring session',
    }

    await notificationService.sendNotification(
      mentee.id,
      NotificationType.BOOKING_CONFIRMED,
      menteeContext,
      {
        channels: [NotificationChannel.EMAIL, NotificationChannel.SMS, NotificationChannel.IN_APP],
        relatedEntityId: booking.id,
        relatedEntityType: 'booking',
      }
    )

    console.log(`[BOOKING INTEGRATION] Sent booking confirmed notification for ${bookingId}`)
  }

  /**
   * Send booking reminder notifications
   */
  static async sendBookingReminders(bookingId: string, hoursBeforeStart: number = 24): Promise<void> {
    const booking = mockMeetings.getBookingById(bookingId)
    if (!booking) return

    const mentor = mockUsers.getUserById(booking.mentorId)
    const mentee = mockUsers.getUserById(booking.menteeId)
    if (!mentor || !mentee) return

    const timeUntil = hoursBeforeStart === 24 ? '24 hours' : 
                      hoursBeforeStart === 1 ? '1 hour' : 
                      hoursBeforeStart < 1 ? '15 minutes' : `${hoursBeforeStart} hours`

    // Remind mentor
    const mentorContext: NotificationContext = {
      user: {
        userId: mentor.id,
        email: mentor.email,
        timezone: mentor.timezone || 'America/Chicago',
        firstName: mentor.firstName,
        lastName: mentor.lastName,
      },
      userName: `${mentor.firstName} ${mentor.lastName}`,
      otherPartyName: `${mentee.firstName} ${mentee.lastName}`,
      timeUntil,
      date: booking.startTime.toLocaleDateString(),
      startTime: booking.startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      endTime: booking.endTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      timezone: mentor.timezone || 'America/Chicago',
      meetingUrl: booking.meetingUrl || 'https://meet.google.com/generated-link',
      agenda: booking.agenda || 'General mentoring session',
    }

    // Remind mentee
    const menteeContext: NotificationContext = {
      user: {
        userId: mentee.id,
        email: mentee.email,
        timezone: mentee.timezone || 'America/Chicago',
        firstName: mentee.firstName,
        lastName: mentee.lastName,
      },
      userName: `${mentee.firstName} ${mentee.lastName}`,
      otherPartyName: `${mentor.firstName} ${mentor.lastName}`,
      timeUntil,
      date: booking.startTime.toLocaleDateString(),
      startTime: booking.startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      endTime: booking.endTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      timezone: mentee.timezone || 'America/Chicago',
      meetingUrl: booking.meetingUrl || 'https://meet.google.com/generated-link',
      agenda: booking.agenda || 'General mentoring session',
    }

    const channels = hoursBeforeStart <= 1 ? 
      [NotificationChannel.SMS, NotificationChannel.PUSH] : 
      [NotificationChannel.EMAIL, NotificationChannel.IN_APP]

    await Promise.all([
      notificationService.sendNotification(
        mentor.id,
        NotificationType.BOOKING_REMINDER,
        mentorContext,
        { channels, relatedEntityId: booking.id, relatedEntityType: 'booking' }
      ),
      notificationService.sendNotification(
        mentee.id,
        NotificationType.BOOKING_REMINDER,
        menteeContext,
        { channels, relatedEntityId: booking.id, relatedEntityType: 'booking' }
      )
    ])

    console.log(`[BOOKING INTEGRATION] Sent ${timeUntil} reminders for booking ${bookingId}`)
  }

  /**
   * Send notification when booking is cancelled
   */
  static async notifyBookingCancelled(
    bookingId: string, 
    cancelledBy: string, 
    reason: string,
    isRescheduled: boolean = false,
    newBookingId?: string
  ): Promise<void> {
    const booking = mockMeetings.getBookingById(bookingId)
    if (!booking) return

    const mentor = mockUsers.getUserById(booking.mentorId)
    const mentee = mockUsers.getUserById(booking.menteeId)
    if (!mentor || !mentee) return

    // Notify the other party (not the one who cancelled)
    const recipientId = cancelledBy === booking.mentorId ? booking.menteeId : booking.mentorId
    const recipient = recipientId === booking.mentorId ? mentor : mentee
    const canceller = cancelledBy === booking.mentorId ? mentor : mentee

    let newBooking = null
    if (isRescheduled && newBookingId) {
      newBooking = mockMeetings.getBookingById(newBookingId)
    }

    const context: NotificationContext = {
      user: {
        userId: recipient.id,
        email: recipient.email,
        timezone: recipient.timezone || 'America/Chicago',
        firstName: recipient.firstName,
        lastName: recipient.lastName,
      },
      userName: `${recipient.firstName} ${recipient.lastName}`,
      otherPartyName: `${canceller.firstName} ${canceller.lastName}`,
      date: booking.startTime.toLocaleDateString(),
      startTime: booking.startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      endTime: booking.endTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      timezone: recipient.timezone || 'America/Chicago',
      cancellationReason: reason,
      isRescheduled,
      newDate: newBooking?.startTime.toLocaleDateString(),
      newStartTime: newBooking?.startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      newEndTime: newBooking?.endTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      newMeetingUrl: newBooking?.meetingUrl,
      bookingUrl: 'https://app.capitalfactory.com/bookings/new',
    }

    await notificationService.sendNotification(
      recipient.id,
      NotificationType.BOOKING_CANCELLED,
      context,
      {
        channels: [NotificationChannel.EMAIL, NotificationChannel.SMS, NotificationChannel.IN_APP],
        relatedEntityId: booking.id,
        relatedEntityType: 'booking',
      }
    )

    console.log(`[BOOKING INTEGRATION] Sent booking cancelled notification for ${bookingId}`)
  }

  /**
   * Send feedback request after completed session
   */
  static async sendFeedbackRequest(bookingId: string): Promise<void> {
    const booking = mockMeetings.getBookingById(bookingId)
    if (!booking) return

    const mentor = mockUsers.getUserById(booking.mentorId)
    const mentee = mockUsers.getUserById(booking.menteeId)
    if (!mentor || !mentee) return

    // Send feedback request to both parties
    const feedbackRequests = [
      {
        userId: mentor.id,
        recipient: mentor,
        otherParty: mentee,
      },
      {
        userId: mentee.id,
        recipient: mentee,
        otherParty: mentor,
      }
    ]

    for (const request of feedbackRequests) {
      const context: NotificationContext = {
        user: {
          userId: request.recipient.id,
          email: request.recipient.email,
          timezone: request.recipient.timezone || 'America/Chicago',
          firstName: request.recipient.firstName,
          lastName: request.recipient.lastName,
        },
        userName: `${request.recipient.firstName} ${request.recipient.lastName}`,
        otherPartyName: `${request.otherParty.firstName} ${request.otherParty.lastName}`,
        date: booking.startTime.toLocaleDateString(),
        feedbackUrl: `https://app.capitalfactory.com/bookings/${booking.id}/feedback`,
      }

      await notificationService.sendNotification(
        request.userId,
        NotificationType.FEEDBACK_REQUEST,
        context,
        {
          channels: [NotificationChannel.EMAIL, NotificationChannel.PUSH, NotificationChannel.IN_APP],
          delay: 60, // Wait 1 hour after session
          relatedEntityId: booking.id,
          relatedEntityType: 'booking',
        }
      )
    }

    console.log(`[BOOKING INTEGRATION] Sent feedback requests for booking ${bookingId}`)
  }
}

/**
 * Matching System Integration
 */
export class MatchingNotificationIntegration {
  /**
   * Notify user about new matches
   */
  static async notifyNewMatches(userId: string, matchIds: string[]): Promise<void> {
    const user = mockUsers.getUserById(userId)
    if (!user || matchIds.length === 0) return

    // For demo purposes, we'll create mock match data
    const matches = matchIds.map(matchId => {
      const otherUsers = mockUsers.getAllUsers().filter(u => u.id !== userId && u.role !== user.role)
      const match = otherUsers[Math.floor(Math.random() * otherUsers.length)]
      return {
        id: matchId,
        name: `${match.firstName} ${match.lastName}`,
        role: match.role,
        company: match.company,
        score: Math.floor(Math.random() * 30) + 70, // 70-99% compatibility
      }
    })

    const topMatch = matches.sort((a, b) => b.score - a.score)[0]

    const context: NotificationContext = {
      user: {
        userId: user.id,
        email: user.email,
        timezone: user.timezone || 'America/Chicago',
        firstName: user.firstName,
        lastName: user.lastName,
      },
      role: user.role === 'mentor' ? 'mentee' : 'mentor',
      matchName: topMatch.name,
      score: topMatch.score,
      matchCount: matches.length,
      viewMatchesUrl: 'https://app.capitalfactory.com/matches',
    }

    await notificationService.sendNotification(
      userId,
      NotificationType.NEW_MATCH_FOUND,
      context,
      {
        channels: [NotificationChannel.EMAIL, NotificationChannel.PUSH, NotificationChannel.IN_APP],
        relatedEntityId: topMatch.id,
        relatedEntityType: 'match',
      }
    )

    console.log(`[MATCHING INTEGRATION] Sent new match notifications for user ${userId}`)
  }

  /**
   * Notify when a match is accepted
   */
  static async notifyMatchAccepted(matchId: string, acceptedByUserId: string, otherUserId: string): Promise<void> {
    const acceptedBy = mockUsers.getUserById(acceptedByUserId)
    const otherUser = mockUsers.getUserById(otherUserId)
    if (!acceptedBy || !otherUser) return

    const context: NotificationContext = {
      user: {
        userId: otherUser.id,
        email: otherUser.email,
        timezone: otherUser.timezone || 'America/Chicago',
        firstName: otherUser.firstName,
        lastName: otherUser.lastName,
      },
      matchName: `${acceptedBy.firstName} ${acceptedBy.lastName}`,
      bookingUrl: 'https://app.capitalfactory.com/bookings/new',
      profileUrl: `https://app.capitalfactory.com/profiles/${acceptedBy.id}`,
    }

    await notificationService.sendNotification(
      otherUser.id,
      NotificationType.MATCH_ACCEPTED,
      context,
      {
        channels: [NotificationChannel.EMAIL, NotificationChannel.PUSH, NotificationChannel.IN_APP],
        relatedEntityId: matchId,
        relatedEntityType: 'match',
      }
    )

    console.log(`[MATCHING INTEGRATION] Sent match accepted notification for match ${matchId}`)
  }
}

/**
 * Profile System Integration
 */
export class ProfileNotificationIntegration {
  /**
   * Notify user about incomplete profile
   */
  static async notifyProfileIncomplete(userId: string, completeness: number): Promise<void> {
    const user = mockUsers.getUserById(userId)
    if (!user) return

    const context: NotificationContext = {
      user: {
        userId: user.id,
        email: user.email,
        timezone: user.timezone || 'America/Chicago',
        firstName: user.firstName,
        lastName: user.lastName,
      },
      completeness,
      profileUrl: `https://app.capitalfactory.com/profile/${user.id}/edit`,
    }

    await notificationService.sendNotification(
      userId,
      NotificationType.PROFILE_INCOMPLETE,
      context,
      {
        channels: [NotificationChannel.IN_APP],
        relatedEntityId: userId,
        relatedEntityType: 'profile',
      }
    )

    console.log(`[PROFILE INTEGRATION] Sent profile incomplete notification for user ${userId}`)
  }
}

/**
 * System Notifications
 */
export class SystemNotificationIntegration {
  /**
   * Send system maintenance notification
   */
  static async notifySystemMaintenance(
    startTime: Date,
    endTime: Date,
    description: string
  ): Promise<string> {
    const allUsers = mockUsers.getAllUsers().filter(user => user.status === 'active')

    const contextProvider = (userId: string) => {
      const user = mockUsers.getUserById(userId)!
      return {
        user: {
          userId: user.id,
          email: user.email,
          timezone: user.timezone || 'America/Chicago',
          firstName: user.firstName,
          lastName: user.lastName,
        },
        maintenanceStart: startTime.toLocaleString(),
        maintenanceEnd: endTime.toLocaleString(),
        description,
        duration: Math.round((endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60)),
        statusPageUrl: 'https://status.capitalfactory.com',
      }
    }

    const batchId = await notificationService.sendBulkNotification(
      allUsers.map(u => u.id),
      NotificationType.SYSTEM_MAINTENANCE,
      contextProvider,
      {
        channel: NotificationChannel.EMAIL,
        batchSize: 100,
      }
    )

    console.log(`[SYSTEM INTEGRATION] Sent system maintenance notification to ${allUsers.length} users`)
    return batchId
  }
}

// Automated notification schedulers
export class NotificationAutomation {
  /**
   * Schedule automatic booking reminders
   */
  static scheduleBookingReminders(): void {
    setInterval(() => {
      const now = new Date()
      const _tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000)
      const _oneHourFromNow = new Date(now.getTime() + 60 * 60 * 1000)

      // Get upcoming bookings
      const upcomingBookings = mockMeetings.getAllBookings().filter(booking => 
        booking.status === 'confirmed' && booking.startTime > now
      )

      upcomingBookings.forEach(booking => {
        const hoursUntilStart = (booking.startTime.getTime() - now.getTime()) / (1000 * 60 * 60)

        // Send 24-hour reminder
        if (hoursUntilStart <= 24 && hoursUntilStart > 23) {
          BookingNotificationIntegration.sendBookingReminders(booking.id, 24)
        }

        // Send 1-hour reminder
        if (hoursUntilStart <= 1 && hoursUntilStart > 0.75) {
          BookingNotificationIntegration.sendBookingReminders(booking.id, 1)
        }
      })
    }, 15 * 60 * 1000) // Check every 15 minutes

    console.log('[AUTOMATION] Started booking reminder scheduler')
  }

  /**
   * Schedule automatic feedback requests
   */
  static scheduleFeedbackRequests(): void {
    setInterval(() => {
      const now = new Date()
      const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000)

      // Get recently completed meetings
      const recentMeetings = mockMeetings.getAllMeetings().filter(meeting =>
        meeting.status === 'completed' &&
        meeting.actualEndTime &&
        meeting.actualEndTime > oneHourAgo &&
        meeting.actualEndTime <= now &&
        !meeting.feedback
      )

      recentMeetings.forEach(meeting => {
        // Convert meeting to booking format for notification
        const bookingId = `meeting-${meeting.id}`
        BookingNotificationIntegration.sendFeedbackRequest(bookingId)
      })
    }, 30 * 60 * 1000) // Check every 30 minutes

    console.log('[AUTOMATION] Started feedback request scheduler')
  }

  /**
   * Start all automated notification processes
   */
  static startAll(): void {
    this.scheduleBookingReminders()
    this.scheduleFeedbackRequests()
    console.log('[AUTOMATION] Started all notification automation')
  }
}
