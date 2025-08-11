// Notification Templates
import { NotificationTemplate, NotificationType, NotificationChannel } from './types'

export const notificationTemplates: NotificationTemplate[] = [
  // Email Templates
  {
    id: 'email-booking-created',
    type: NotificationType.BOOKING_CREATED,
    channel: NotificationChannel.EMAIL,
    name: 'Booking Request (Email)',
    subject: 'New Mentoring Session Request from {{menteeName}}',
    body: `
Hi {{mentorName}},

You have received a new mentoring session request from {{menteeName}}.

Session Details:
• Date: {{date}}
• Time: {{startTime}} - {{endTime}} ({{timezone}})
• Duration: {{duration}} minutes
• Agenda: {{agenda}}

About {{menteeName}}:
• Company: {{menteeCompany}}
• Role: {{menteeRole}}
• Experience: {{menteeExperience}}

Please review and confirm this session by clicking the link below:
{{confirmationUrl}}

If you have any questions, you can reach {{menteeName}} at {{menteeEmail}}.

Best regards,
The Capital Factory Team
    `.trim(),
    variables: ['mentorName', 'menteeName', 'date', 'startTime', 'endTime', 'timezone', 'duration', 'agenda', 'menteeCompany', 'menteeRole', 'menteeExperience', 'confirmationUrl', 'menteeEmail'],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'email-booking-confirmed',
    type: NotificationType.BOOKING_CONFIRMED,
    channel: NotificationChannel.EMAIL,
    name: 'Booking Confirmed (Email)',
    subject: 'Mentoring Session Confirmed with {{mentorName}}',
    body: `
Hi {{menteeName}},

Great news! Your mentoring session with {{mentorName}} has been confirmed.

Session Details:
• Date: {{date}}
• Time: {{startTime}} - {{endTime}} ({{timezone}})
• Duration: {{duration}} minutes
• Meeting URL: {{meetingUrl}}

Add to Calendar:
{{calendarUrl}}

To prepare for your session:
1. Review your agenda: {{agenda}}
2. Prepare specific questions
3. Join the meeting 5 minutes early

Looking forward to a productive session!

Best regards,
The Capital Factory Team
    `.trim(),
    variables: ['menteeName', 'mentorName', 'date', 'startTime', 'endTime', 'timezone', 'duration', 'meetingUrl', 'calendarUrl', 'agenda'],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'email-booking-reminder',
    type: NotificationType.BOOKING_REMINDER,
    channel: NotificationChannel.EMAIL,
    name: 'Session Reminder (Email)',
    subject: 'Reminder: Mentoring Session in {{timeUntil}}',
    body: `
Hi {{userName}},

This is a reminder that you have a mentoring session coming up in {{timeUntil}}.

Session Details:
• With: {{otherPartyName}}
• Date: {{date}}
• Time: {{startTime}} - {{endTime}} ({{timezone}})
• Meeting URL: {{meetingUrl}}

Quick Preparation:
• Review your agenda: {{agenda}}
• Test your audio/video
• Join 5 minutes early

See you there!

Best regards,
The Capital Factory Team
    `.trim(),
    variables: ['userName', 'timeUntil', 'otherPartyName', 'date', 'startTime', 'endTime', 'timezone', 'meetingUrl', 'agenda'],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'email-booking-cancelled',
    type: NotificationType.BOOKING_CANCELLED,
    channel: NotificationChannel.EMAIL,
    name: 'Booking Cancelled (Email)',
    subject: 'Mentoring Session Cancelled - {{date}} at {{startTime}}',
    body: `
Hi {{userName}},

We wanted to let you know that your mentoring session has been cancelled.

Original Session Details:
• With: {{otherPartyName}}
• Date: {{date}}
• Time: {{startTime}} - {{endTime}} ({{timezone}})

Reason: {{cancellationReason}}

{{#isRescheduled}}
Good news! A new session has been scheduled for:
• New Date: {{newDate}}
• New Time: {{newStartTime}} - {{newEndTime}}
• Meeting URL: {{newMeetingUrl}}
{{/isRescheduled}}

{{^isRescheduled}}
Would you like to reschedule? You can book a new session here:
{{bookingUrl}}
{{/isRescheduled}}

If you have any questions, please contact us.

Best regards,
The Capital Factory Team
    `.trim(),
    variables: ['userName', 'otherPartyName', 'date', 'startTime', 'endTime', 'timezone', 'cancellationReason', 'isRescheduled', 'newDate', 'newStartTime', 'newEndTime', 'newMeetingUrl', 'bookingUrl'],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'email-feedback-request',
    type: NotificationType.FEEDBACK_REQUEST,
    channel: NotificationChannel.EMAIL,
    name: 'Feedback Request (Email)',
    subject: 'How was your session with {{otherPartyName}}?',
    body: `
Hi {{userName}},

We hope you had a great mentoring session with {{otherPartyName}} on {{date}}.

Your feedback helps us improve the platform and helps other users find the best mentors and mentees.

Please take a moment to share your experience:
{{feedbackUrl}}

The feedback form takes less than 2 minutes and covers:
• Session quality and usefulness
• Communication and preparation
• Overall satisfaction
• Recommendations for improvement

Thank you for being part of the Capital Factory community!

Best regards,
The Capital Factory Team
    `.trim(),
    variables: ['userName', 'otherPartyName', 'date', 'feedbackUrl'],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },

  // SMS Templates
  {
    id: 'sms-booking-reminder',
    type: NotificationType.BOOKING_REMINDER,
    channel: NotificationChannel.SMS,
    name: 'Session Reminder (SMS)',
    body: 'Capital Factory: Your mentoring session with {{otherPartyName}} starts in {{timeUntil}}. Join: {{meetingUrl}}',
    variables: ['otherPartyName', 'timeUntil', 'meetingUrl'],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'sms-booking-confirmed',
    type: NotificationType.BOOKING_CONFIRMED,
    channel: NotificationChannel.SMS,
    name: 'Booking Confirmed (SMS)',
    body: 'Capital Factory: Session confirmed with {{otherPartyName}} on {{date}} at {{startTime}}. Meeting: {{meetingUrl}}',
    variables: ['otherPartyName', 'date', 'startTime', 'meetingUrl'],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'sms-booking-cancelled',
    type: NotificationType.BOOKING_CANCELLED,
    channel: NotificationChannel.SMS,
    name: 'Booking Cancelled (SMS)',
    body: 'Capital Factory: Your session with {{otherPartyName}} on {{date}} has been cancelled. {{#hasReason}}Reason: {{reason}}.{{/hasReason}} Book again: {{bookingUrl}}',
    variables: ['otherPartyName', 'date', 'hasReason', 'reason', 'bookingUrl'],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },

  // Push Notification Templates
  {
    id: 'push-new-match',
    type: NotificationType.NEW_MATCH_FOUND,
    channel: NotificationChannel.PUSH,
    name: 'New Match Found (Push)',
    title: 'New Match Found!',
    body: 'We found a great {{role}} match for you: {{matchName}} ({{score}}% compatibility)',
    variables: ['role', 'matchName', 'score'],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'push-booking-reminder',
    type: NotificationType.BOOKING_REMINDER,
    channel: NotificationChannel.PUSH,
    name: 'Session Reminder (Push)',
    title: 'Session Starting Soon',
    body: 'Your session with {{otherPartyName}} starts in {{timeUntil}}',
    variables: ['otherPartyName', 'timeUntil'],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'push-feedback-request',
    type: NotificationType.FEEDBACK_REQUEST,
    channel: NotificationChannel.PUSH,
    name: 'Feedback Request (Push)',
    title: 'Rate Your Session',
    body: 'How was your session with {{otherPartyName}}? Tap to share feedback.',
    variables: ['otherPartyName'],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },

  // In-App Notification Templates
  {
    id: 'in-app-booking-created',
    type: NotificationType.BOOKING_CREATED,
    channel: NotificationChannel.IN_APP,
    name: 'New Booking Request (In-App)',
    title: 'New Session Request',
    body: '{{menteeName}} has requested a session for {{date}} at {{startTime}}',
    variables: ['menteeName', 'date', 'startTime'],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'in-app-match-accepted',
    type: NotificationType.MATCH_ACCEPTED,
    channel: NotificationChannel.IN_APP,
    name: 'Match Accepted (In-App)',
    title: 'Match Accepted!',
    body: '{{matchName}} accepted your connection request. You can now book a session together.',
    variables: ['matchName'],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'in-app-profile-incomplete',
    type: NotificationType.PROFILE_INCOMPLETE,
    channel: NotificationChannel.IN_APP,
    name: 'Complete Your Profile (In-App)',
    title: 'Complete Your Profile',
    body: 'Your profile is {{completeness}}% complete. Add more details to get better matches.',
    variables: ['completeness'],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
]

export function getTemplate(type: NotificationType, channel: NotificationChannel): NotificationTemplate | null {
  return notificationTemplates.find(template => 
    template.type === type && 
    template.channel === channel && 
    template.isActive
  ) || null
}

export function getTemplatesByType(type: NotificationType): NotificationTemplate[] {
  return notificationTemplates.filter(template => 
    template.type === type && template.isActive
  )
}

export function getTemplatesByChannel(channel: NotificationChannel): NotificationTemplate[] {
  return notificationTemplates.filter(template => 
    template.channel === channel && template.isActive
  )
}

export function renderTemplate(template: NotificationTemplate, context: Record<string, unknown>): {
  subject?: string
  title?: string
  body: string
} {
  const result: { subject?: string; title?: string; body: string } = {
    body: template.body
  }

  if (template.subject) {
    result.subject = template.subject
  }

  if (template.title) {
    result.title = template.title
  }

  // Simple template rendering (in production, use a proper template engine like Handlebars)
  Object.entries(context).forEach(([key, value]) => {
    const regex = new RegExp(`{{${key}}}`, 'g')
    const stringValue = String(value)
    
    if (result.subject) {
      result.subject = result.subject.replace(regex, stringValue)
    }
    if (result.title) {
      result.title = result.title.replace(regex, stringValue)
    }
    result.body = result.body.replace(regex, stringValue)
  })

  // Handle simple conditionals (basic implementation)
  // {{#condition}}content{{/condition}} and {{^condition}}content{{/condition}}
  const conditionalRegex = /\{\{#(\w+)\}\}(.*?)\{\{\/\1\}\}/g
  const inverseConditionalRegex = /\{\{\^(\w+)\}\}(.*?)\{\{\/\1\}\}/g

  if (result.subject) {
    result.subject = result.subject.replace(conditionalRegex, (match, condition, content) => {
      return context[condition] ? content : ''
    })
    result.subject = result.subject.replace(inverseConditionalRegex, (match, condition, content) => {
      return !context[condition] ? content : ''
    })
  }

  if (result.title) {
    result.title = result.title.replace(conditionalRegex, (match, condition, content) => {
      return context[condition] ? content : ''
    })
    result.title = result.title.replace(inverseConditionalRegex, (match, condition, content) => {
      return !context[condition] ? content : ''
    })
  }

  result.body = result.body.replace(conditionalRegex, (match, condition, content) => {
    return context[condition] ? content : ''
  })
  result.body = result.body.replace(inverseConditionalRegex, (match, condition, content) => {
    return !context[condition] ? content : ''
  })

  return result
}
