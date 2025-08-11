// Core Notification Service
import { 
  NotificationMessage, 
  NotificationType, 
  NotificationChannel, 
  NotificationPriority, 
  NotificationStatus,
  NotificationContext,
  NotificationRecipient
} from './types'
import { getTemplate, renderTemplate } from './templates'
import { NotificationPreferencesManager } from './preferences'
import { notificationScheduler } from './scheduler'
import { InAppChannelProvider } from './channels'
import { mockUsers } from '@/lib/mocks/users'

export class NotificationService {
  private messageStore: Map<string, NotificationMessage> = new Map()

  /**
   * Send a notification to a user
   */
  async sendNotification(
    userId: string,
    type: NotificationType,
    context: NotificationContext,
    options: {
      channels?: NotificationChannel[]
      priority?: NotificationPriority
      delay?: number // minutes
      relatedEntityId?: string
      relatedEntityType?: string
    } = {}
  ): Promise<string[]> {
    const {
      channels,
      priority = NotificationPriority.NORMAL,
      delay = 0,
      relatedEntityId,
      relatedEntityType
    } = options

    // Get user details
    const user = mockUsers.getUserById(userId)
    if (!user) {
      throw new Error(`User not found: ${userId}`)
    }

    const recipient: NotificationRecipient = {
      userId: user.id,
      email: user.email,
      phoneNumber: user.phoneNumber,
      pushToken: user.pushToken,
      timezone: user.timezone || 'America/Chicago',
      firstName: user.firstName,
      lastName: user.lastName,
    }

    // Determine which channels to use
    const targetChannels = channels || this.getEnabledChannels(userId, type)
    const messageIds: string[] = []

    // Create and schedule notifications for each channel
    for (const channel of targetChannels) {
      const template = getTemplate(type, channel)
      if (!template) {
        console.warn(`No template found for ${type} on ${channel}`)
        continue
      }

      // Render template with context
      const rendered = renderTemplate(template, {
        ...context,
        userName: `${recipient.firstName} ${recipient.lastName}`,
        userFirstName: recipient.firstName,
      })

      // Create notification message
      const message: NotificationMessage = {
        id: `msg-${Date.now()}-${Math.random().toString(36).substring(7)}`,
        userId,
        type,
        channel,
        priority,
        status: NotificationStatus.PENDING,
        subject: rendered.subject,
        title: rendered.title,
        body: rendered.body,
        data: context,
        scheduledAt: new Date(),
        templateId: template.id,
        relatedEntityId,
        relatedEntityType,
        retryCount: 0,
        maxRetries: this.getMaxRetries(channel, priority),
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      // Store message
      this.messageStore.set(message.id, message)
      messageIds.push(message.id)

      // Schedule for delivery
      notificationScheduler.scheduleNotification(message, recipient, {
        delay,
        respectQuietHours: priority !== NotificationPriority.URGENT,
        respectFrequency: priority === NotificationPriority.LOW || priority === NotificationPriority.NORMAL,
      })
    }

    console.log(`[NOTIFICATION] Scheduled ${messageIds.length} notifications for user ${userId} (type: ${type})`)
    return messageIds
  }

  /**
   * Send immediate notification (bypasses quiet hours and frequency settings)
   */
  async sendImmediateNotification(
    userId: string,
    type: NotificationType,
    context: NotificationContext,
    channels: NotificationChannel[] = [NotificationChannel.EMAIL, NotificationChannel.PUSH]
  ): Promise<string[]> {
    return this.sendNotification(userId, type, context, {
      channels,
      priority: NotificationPriority.URGENT,
      delay: 0,
    })
  }

  /**
   * Send bulk notifications to multiple users
   */
  async sendBulkNotification(
    userIds: string[],
    type: NotificationType,
    contextProvider: (userId: string) => NotificationContext,
    options: {
      channel?: NotificationChannel
      priority?: NotificationPriority
      batchSize?: number
    } = {}
  ): Promise<string> {
    const {
      channel = NotificationChannel.EMAIL,
      priority = NotificationPriority.NORMAL,
      batchSize = 50
    } = options

    const notifications = userIds.map(userId => {
      const user = mockUsers.getUserById(userId)
      if (!user) return null

      const recipient: NotificationRecipient = {
        userId: user.id,
        email: user.email,
        phoneNumber: user.phoneNumber,
        pushToken: user.pushToken,
        timezone: user.timezone || 'America/Chicago',
        firstName: user.firstName,
        lastName: user.lastName,
      }

      const context = contextProvider(userId)
      const template = getTemplate(type, channel)
      if (!template) return null

      const rendered = renderTemplate(template, {
        ...context,
        userName: `${recipient.firstName} ${recipient.lastName}`,
        userFirstName: recipient.firstName,
      })

      const message: NotificationMessage = {
        id: `msg-${Date.now()}-${Math.random().toString(36).substring(7)}`,
        userId,
        type,
        channel,
        priority,
        status: NotificationStatus.PENDING,
        subject: rendered.subject,
        title: rendered.title,
        body: rendered.body,
        data: context,
        scheduledAt: new Date(),
        templateId: template.id,
        retryCount: 0,
        maxRetries: this.getMaxRetries(channel, priority),
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      this.messageStore.set(message.id, message)

      return { message, recipient }
    }).filter(Boolean) as Array<{ message: NotificationMessage; recipient: NotificationRecipient }>

    const batchId = notificationScheduler.scheduleBulkNotifications(notifications, {
      batchSize,
      delayBetweenBatches: 2, // 2 minutes between batches
      respectQuietHours: priority !== NotificationPriority.URGENT,
    })

    console.log(`[NOTIFICATION] Scheduled bulk notification for ${userIds.length} users (batch: ${batchId})`)
    return batchId
  }

  /**
   * Get notification by ID
   */
  getNotification(messageId: string): NotificationMessage | null {
    return this.messageStore.get(messageId) || null
  }

  /**
   * Get user's notifications
   */
  getUserNotifications(
    userId: string,
    options: {
      channels?: NotificationChannel[]
      types?: NotificationType[]
      status?: NotificationStatus[]
      limit?: number
      offset?: number
    } = {}
  ): NotificationMessage[] {
    const { channels, types, status, limit = 50, offset = 0 } = options

    let notifications = Array.from(this.messageStore.values())
      .filter(n => n.userId === userId)

    if (channels) {
      notifications = notifications.filter(n => channels.includes(n.channel))
    }

    if (types) {
      notifications = notifications.filter(n => types.includes(n.type))
    }

    if (status) {
      notifications = notifications.filter(n => status.includes(n.status))
    }

    // Sort by creation date (newest first)
    notifications.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())

    return notifications.slice(offset, offset + limit)
  }

  /**
   * Get user's in-app notifications
   */
  getInAppNotifications(userId: string): NotificationMessage[] {
    return InAppChannelProvider.getUserNotifications(userId)
  }

  /**
   * Mark notification as read
   */
  markAsRead(messageId: string): boolean {
    const message = this.messageStore.get(messageId)
    if (!message) return false

    message.status = NotificationStatus.READ
    message.readAt = new Date()
    message.updatedAt = new Date()

    // Also mark in-app notification as read
    if (message.channel === NotificationChannel.IN_APP) {
      InAppChannelProvider.markAsRead(message.userId, messageId)
    }

    return true
  }

  /**
   * Get unread notification count
   */
  getUnreadCount(userId: string): number {
    return InAppChannelProvider.getUnreadCount(userId)
  }

  /**
   * Cancel scheduled notification
   */
  cancelNotification(messageId: string): boolean {
    const message = this.messageStore.get(messageId)
    if (!message) return false

    if (message.status !== NotificationStatus.PENDING) {
      return false // Can only cancel pending notifications
    }

    message.status = NotificationStatus.CANCELLED
    message.updatedAt = new Date()

    return notificationScheduler.cancelNotification(messageId)
  }

  /**
   * Get notification analytics
   */
  getNotificationAnalytics(
    userId?: string,
    startDate?: Date,
    endDate?: Date
  ): {
    totalSent: number
    totalDelivered: number
    totalRead: number
    totalFailed: number
    byChannel: Record<NotificationChannel, { sent: number; delivered: number; read: number; failed: number }>
    byType: Record<NotificationType, { sent: number; delivered: number; read: number; failed: number }>
  } {
    let notifications = Array.from(this.messageStore.values())

    if (userId) {
      notifications = notifications.filter(n => n.userId === userId)
    }

    if (startDate) {
      notifications = notifications.filter(n => n.createdAt >= startDate)
    }

    if (endDate) {
      notifications = notifications.filter(n => n.createdAt <= endDate)
    }

    const analytics = {
      totalSent: 0,
      totalDelivered: 0,
      totalRead: 0,
      totalFailed: 0,
      byChannel: {} as Record<NotificationChannel, { sent: number; delivered: number; read: number; failed: number }>,
      byType: {} as Record<NotificationType, { sent: number; delivered: number; read: number; failed: number }>,
    }

    // Initialize counters
    Object.values(NotificationChannel).forEach(channel => {
      analytics.byChannel[channel] = { sent: 0, delivered: 0, read: 0, failed: 0 }
    })

    Object.values(NotificationType).forEach(type => {
      analytics.byType[type] = { sent: 0, delivered: 0, read: 0, failed: 0 }
    })

    // Count notifications
    notifications.forEach(notification => {
      const channelStats = analytics.byChannel[notification.channel]
      const typeStats = analytics.byType[notification.type]

      if (notification.sentAt) {
        analytics.totalSent++
        channelStats.sent++
        typeStats.sent++
      }

      if (notification.deliveredAt) {
        analytics.totalDelivered++
        channelStats.delivered++
        typeStats.delivered++
      }

      if (notification.readAt) {
        analytics.totalRead++
        channelStats.read++
        typeStats.read++
      }

      if (notification.status === NotificationStatus.FAILED) {
        analytics.totalFailed++
        channelStats.failed++
        typeStats.failed++
      }
    })

    return analytics
  }

  /**
   * Determine enabled channels for a notification type
   */
  private getEnabledChannels(userId: string, type: NotificationType): NotificationChannel[] {
    const channels: NotificationChannel[] = []

    for (const channel of Object.values(NotificationChannel)) {
      if (NotificationPreferencesManager.isNotificationEnabled(userId, type, channel)) {
        channels.push(channel)
      }
    }

    return channels
  }

  /**
   * Get max retries based on channel and priority
   */
  private getMaxRetries(channel: NotificationChannel, priority: NotificationPriority): number {
    const baseRetries = {
      [NotificationChannel.EMAIL]: 3,
      [NotificationChannel.SMS]: 2,
      [NotificationChannel.PUSH]: 1,
      [NotificationChannel.IN_APP]: 1,
    }

    const priorityMultiplier = {
      [NotificationPriority.LOW]: 0.5,
      [NotificationPriority.NORMAL]: 1,
      [NotificationPriority.HIGH]: 1.5,
      [NotificationPriority.URGENT]: 2,
    }

    return Math.floor(baseRetries[channel] * priorityMultiplier[priority])
  }
}

// Export singleton instance
export const notificationService = new NotificationService()
