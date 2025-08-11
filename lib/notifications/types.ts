// Notification System Types and Interfaces
export enum NotificationChannel {
  EMAIL = 'email',
  SMS = 'sms',
  IN_APP = 'in_app',
  PUSH = 'push',
}

export enum NotificationType {
  // Booking related
  BOOKING_CREATED = 'booking_created',
  BOOKING_CONFIRMED = 'booking_confirmed',
  BOOKING_CANCELLED = 'booking_cancelled',
  BOOKING_RESCHEDULED = 'booking_rescheduled',
  BOOKING_REMINDER = 'booking_reminder',
  BOOKING_STARTED = 'booking_started',
  BOOKING_COMPLETED = 'booking_completed',
  
  // Matching related
  NEW_MATCH_FOUND = 'new_match_found',
  MATCH_ACCEPTED = 'match_accepted',
  MATCH_DECLINED = 'match_declined',
  
  // Feedback related
  FEEDBACK_REQUEST = 'feedback_request',
  FEEDBACK_RECEIVED = 'feedback_received',
  
  // Profile related
  PROFILE_INCOMPLETE = 'profile_incomplete',
  PROFILE_APPROVED = 'profile_approved',
  
  // System related
  SYSTEM_MAINTENANCE = 'system_maintenance',
  SYSTEM_UPDATE = 'system_update',
}

export enum NotificationPriority {
  LOW = 'low',
  NORMAL = 'normal',
  HIGH = 'high',
  URGENT = 'urgent',
}

export enum NotificationStatus {
  PENDING = 'pending',
  SENT = 'sent',
  DELIVERED = 'delivered',
  READ = 'read',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
}

export interface NotificationTemplate {
  id: string
  type: NotificationType
  channel: NotificationChannel
  name: string
  subject?: string // For email/SMS
  title?: string // For push/in-app
  body: string
  variables: string[] // Available template variables
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export interface NotificationPreferences {
  userId: string
  channels: {
    [key in NotificationChannel]: {
      enabled: boolean
      types: {
        [key in NotificationType]?: boolean
      }
    }
  }
  quietHours: {
    enabled: boolean
    startTime: string // HH:MM format
    endTime: string // HH:MM format
    timezone: string
  }
  frequency: {
    [key in NotificationType]?: 'immediate' | 'hourly' | 'daily' | 'weekly'
  }
  updatedAt: Date
}

export interface NotificationMessage {
  id: string
  userId: string
  type: NotificationType
  channel: NotificationChannel
  priority: NotificationPriority
  status: NotificationStatus
  
  // Content
  subject?: string
  title?: string
  body: string
  data?: Record<string, unknown> // Additional payload
  
  // Delivery
  scheduledAt: Date
  sentAt?: Date
  deliveredAt?: Date
  readAt?: Date
  failedAt?: Date
  
  // Metadata
  templateId?: string
  relatedEntityId?: string // booking ID, match ID, etc.
  relatedEntityType?: string
  retryCount: number
  maxRetries: number
  
  // External references
  externalId?: string // Email provider message ID, SMS ID, etc.
  
  createdAt: Date
  updatedAt: Date
}

export interface NotificationRecipient {
  userId: string
  email?: string
  phoneNumber?: string
  pushToken?: string
  timezone: string
  firstName: string
  lastName: string
}

export interface NotificationContext {
  user: NotificationRecipient
  booking?: {
    id: string
    mentorName: string
    menteeName: string
    startTime: Date
    endTime: Date
    agenda?: string
    meetingUrl?: string
  }
  match?: {
    id: string
    mentorName: string
    menteeName: string
    score: number
  }
  feedback?: {
    id: string
    rating: number
    from: string
  }
  [key: string]: unknown
}

export interface NotificationBatch {
  id: string
  type: NotificationType
  channel: NotificationChannel
  messageIds: string[]
  scheduledAt: Date
  status: 'pending' | 'processing' | 'completed' | 'failed'
  createdAt: Date
}

export interface NotificationDeliveryResult {
  messageId: string
  success: boolean
  externalId?: string
  error?: string
  retryable: boolean
}

export interface NotificationAnalytics {
  totalSent: number
  totalDelivered: number
  totalRead: number
  totalFailed: number
  deliveryRate: number
  readRate: number
  failureRate: number
  byChannel: Record<NotificationChannel, {
    sent: number
    delivered: number
    read: number
    failed: number
  }>
  byType: Record<NotificationType, {
    sent: number
    delivered: number
    read: number
    failed: number
  }>
}
