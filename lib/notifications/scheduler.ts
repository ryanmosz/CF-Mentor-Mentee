// Notification Scheduling and Delivery System
import { 
  NotificationMessage, 
  NotificationBatch, 
  NotificationType, 
  NotificationChannel, 
  NotificationStatus, 
  NotificationPriority,
  NotificationRecipient 
} from './types'
import { NotificationPreferencesManager } from './preferences'
import { notificationChannels } from './channels'

interface ScheduledNotification {
  message: NotificationMessage
  recipient: NotificationRecipient
  scheduledAt: Date
  retryCount: number
}

/**
 * Smart Notification Scheduler
 * Handles intelligent timing, batching, and delivery optimization
 */
export class NotificationScheduler {
  private scheduledQueue: ScheduledNotification[] = []
  private processingQueue: ScheduledNotification[] = []
  private batchStore: Map<string, NotificationBatch> = new Map()
  private isProcessing = false
  private processInterval: NodeJS.Timeout | null = null

  constructor() {
    this.startProcessing()
  }

  /**
   * Schedule a notification for delivery
   */
  scheduleNotification(
    message: NotificationMessage,
    recipient: NotificationRecipient,
    options: {
      delay?: number // minutes to delay
      respectQuietHours?: boolean
      respectFrequency?: boolean
    } = {}
  ): void {
    const { delay = 0, respectQuietHours = true, respectFrequency = true } = options

    let scheduledAt = new Date(message.scheduledAt)

    // Apply delay
    if (delay > 0) {
      scheduledAt = new Date(scheduledAt.getTime() + delay * 60 * 1000)
    }

    // Respect quiet hours
    if (respectQuietHours) {
      scheduledAt = this.adjustForQuietHours(recipient.userId, scheduledAt, recipient.timezone)
    }

    // Respect frequency preferences
    if (respectFrequency) {
      scheduledAt = this.adjustForFrequency(recipient.userId, message.type, scheduledAt)
    }

    const scheduledNotification: ScheduledNotification = {
      message: {
        ...message,
        scheduledAt,
      },
      recipient,
      scheduledAt,
      retryCount: 0,
    }

    this.scheduledQueue.push(scheduledNotification)
    this.sortQueue()

    console.log(`[SCHEDULER] Scheduled ${message.type} notification for ${recipient.userId} at ${scheduledAt.toISOString()}`)
  }

  /**
   * Schedule immediate notification (high priority)
   */
  scheduleImmediate(
    message: NotificationMessage,
    recipient: NotificationRecipient
  ): void {
    message.priority = NotificationPriority.URGENT
    message.scheduledAt = new Date()
    
    this.scheduleNotification(message, recipient, {
      delay: 0,
      respectQuietHours: false,
      respectFrequency: false,
    })
  }

  /**
   * Schedule bulk notifications with intelligent batching
   */
  scheduleBulkNotifications(
    notifications: Array<{
      message: NotificationMessage
      recipient: NotificationRecipient
    }>,
    options: {
      batchSize?: number
      delayBetweenBatches?: number // minutes
      respectQuietHours?: boolean
    } = {}
  ): string {
    const { batchSize = 50, delayBetweenBatches = 5, respectQuietHours = true } = options
    
    const batchId = `batch-${Date.now()}-${Math.random().toString(36).substring(7)}`
    const batch: NotificationBatch = {
      id: batchId,
      type: notifications[0]?.message.type || NotificationType.SYSTEM_UPDATE,
      channel: notifications[0]?.message.channel || NotificationChannel.EMAIL,
      messageIds: [],
      scheduledAt: new Date(),
      status: 'pending',
      createdAt: new Date(),
    }

    // Split into batches
    for (let i = 0; i < notifications.length; i += batchSize) {
      const batchNotifications = notifications.slice(i, i + batchSize)
      const batchDelay = Math.floor(i / batchSize) * delayBetweenBatches

      batchNotifications.forEach(({ message, recipient }) => {
        batch.messageIds.push(message.id)
        
        this.scheduleNotification(message, recipient, {
          delay: batchDelay,
          respectQuietHours,
          respectFrequency: false, // Bulk notifications ignore frequency
        })
      })
    }

    this.batchStore.set(batchId, batch)
    console.log(`[SCHEDULER] Scheduled bulk notifications in ${Math.ceil(notifications.length / batchSize)} batches`)
    
    return batchId
  }

  /**
   * Cancel scheduled notification
   */
  cancelNotification(messageId: string): boolean {
    const index = this.scheduledQueue.findIndex(n => n.message.id === messageId)
    if (index === -1) return false

    this.scheduledQueue[index].message.status = NotificationStatus.CANCELLED
    this.scheduledQueue.splice(index, 1)
    
    console.log(`[SCHEDULER] Cancelled notification ${messageId}`)
    return true
  }

  /**
   * Get scheduled notifications for a user
   */
  getScheduledNotifications(userId: string): ScheduledNotification[] {
    return this.scheduledQueue.filter(n => n.recipient.userId === userId)
  }

  /**
   * Get batch status
   */
  getBatchStatus(batchId: string): NotificationBatch | null {
    return this.batchStore.get(batchId) || null
  }

  /**
   * Start processing scheduled notifications
   */
  private startProcessing(): void {
    if (this.processInterval) return

    this.processInterval = setInterval(() => {
      if (!this.isProcessing) {
        this.processScheduledNotifications()
      }
    }, 30000) // Process every 30 seconds

    console.log('[SCHEDULER] Started notification processing')
  }

  /**
   * Stop processing notifications
   */
  stopProcessing(): void {
    if (this.processInterval) {
      clearInterval(this.processInterval)
      this.processInterval = null
    }
    console.log('[SCHEDULER] Stopped notification processing')
  }

  /**
   * Process notifications due for delivery
   */
  private async processScheduledNotifications(): Promise<void> {
    if (this.isProcessing) return

    this.isProcessing = true
    const now = new Date()

    try {
      // Find notifications ready for delivery
      const readyNotifications = this.scheduledQueue.filter(n => 
        n.scheduledAt <= now && 
        n.message.status === NotificationStatus.PENDING
      )

      if (readyNotifications.length === 0) {
        this.isProcessing = false
        return
      }

      console.log(`[SCHEDULER] Processing ${readyNotifications.length} notifications`)

      // Process notifications in priority order
      const sortedNotifications = readyNotifications.sort((a, b) => {
        const priorityOrder = {
          [NotificationPriority.URGENT]: 0,
          [NotificationPriority.HIGH]: 1,
          [NotificationPriority.NORMAL]: 2,
          [NotificationPriority.LOW]: 3,
        }
        return priorityOrder[a.message.priority] - priorityOrder[b.message.priority]
      })

      // Process in parallel but with rate limiting
      const promises = sortedNotifications.map(notification => 
        this.deliverNotification(notification)
      )

      await Promise.allSettled(promises)

      // Remove processed notifications from queue
      this.scheduledQueue = this.scheduledQueue.filter(n => 
        !readyNotifications.includes(n) || n.message.status === NotificationStatus.PENDING
      )

    } catch (error) {
      console.error('[SCHEDULER] Error processing notifications:', error)
    } finally {
      this.isProcessing = false
    }
  }

  /**
   * Deliver a single notification
   */
  private async deliverNotification(scheduledNotification: ScheduledNotification): Promise<void> {
    const { message, recipient } = scheduledNotification

    try {
      // Check if notification is still enabled for user
      if (!NotificationPreferencesManager.isNotificationEnabled(
        recipient.userId,
        message.type,
        message.channel
      )) {
        message.status = NotificationStatus.CANCELLED
        console.log(`[SCHEDULER] Notification ${message.id} cancelled - disabled in preferences`)
        return
      }

      // Send notification
      message.status = NotificationStatus.SENT
      message.sentAt = new Date()

      const result = await notificationChannels.sendNotification(message, recipient)

      if (result.success) {
        message.status = NotificationStatus.DELIVERED
        message.deliveredAt = new Date()
        message.externalId = result.externalId
        console.log(`[SCHEDULER] Successfully delivered ${message.id}`)
      } else {
        message.status = NotificationStatus.FAILED
        message.failedAt = new Date()

        // Schedule retry if retryable and under max retries
        if (result.retryable && scheduledNotification.retryCount < message.maxRetries) {
          this.scheduleRetry(scheduledNotification)
        } else {
          console.error(`[SCHEDULER] Failed to deliver ${message.id}: ${result.error}`)
        }
      }

    } catch (error) {
      message.status = NotificationStatus.FAILED
      message.failedAt = new Date()
      console.error(`[SCHEDULER] Error delivering ${message.id}:`, error)

      // Schedule retry on unexpected errors
      if (scheduledNotification.retryCount < message.maxRetries) {
        this.scheduleRetry(scheduledNotification)
      }
    }
  }

  /**
   * Schedule notification retry with exponential backoff
   */
  private scheduleRetry(scheduledNotification: ScheduledNotification): void {
    const retryCount = scheduledNotification.retryCount + 1
    const backoffMinutes = Math.min(Math.pow(2, retryCount), 60) // Max 1 hour backoff

    const retryTime = new Date(Date.now() + backoffMinutes * 60 * 1000)

    const retryNotification: ScheduledNotification = {
      ...scheduledNotification,
      scheduledAt: retryTime,
      retryCount,
      message: {
        ...scheduledNotification.message,
        status: NotificationStatus.PENDING,
        retryCount,
      }
    }

    this.scheduledQueue.push(retryNotification)
    this.sortQueue()

    console.log(`[SCHEDULER] Scheduled retry ${retryCount} for ${scheduledNotification.message.id} at ${retryTime.toISOString()}`)
  }

  /**
   * Adjust delivery time for quiet hours
   */
  private adjustForQuietHours(userId: string, scheduledAt: Date, timezone: string): Date {
    if (!NotificationPreferencesManager.isInQuietHours(userId, timezone)) {
      return scheduledAt
    }

    const preferences = NotificationPreferencesManager.getUserPreferences(userId)
    const quietHours = preferences.quietHours

    // Schedule for the next morning after quiet hours
    const nextDay = new Date(scheduledAt)
    nextDay.setDate(nextDay.getDate() + 1)

    const [endHour, endMinute] = quietHours.endTime.split(':').map(Number)
    nextDay.setHours(endHour, endMinute, 0, 0)

    console.log(`[SCHEDULER] Adjusted delivery time for quiet hours: ${scheduledAt.toISOString()} -> ${nextDay.toISOString()}`)
    return nextDay
  }

  /**
   * Adjust delivery time based on frequency preferences
   */
  private adjustForFrequency(userId: string, type: NotificationType, scheduledAt: Date): Date {
    const frequency = NotificationPreferencesManager.getNotificationFrequency(userId, type)

    if (frequency === 'immediate') {
      return scheduledAt
    }

    const now = new Date()
    const nextDelivery = new Date(scheduledAt)

    switch (frequency) {
      case 'hourly':
        // Schedule for next hour boundary
        nextDelivery.setMinutes(0, 0, 0)
        nextDelivery.setHours(nextDelivery.getHours() + 1)
        break

      case 'daily':
        // Schedule for next 9 AM
        nextDelivery.setHours(9, 0, 0, 0)
        if (nextDelivery <= now) {
          nextDelivery.setDate(nextDelivery.getDate() + 1)
        }
        break

      case 'weekly':
        // Schedule for next Monday 9 AM
        nextDelivery.setHours(9, 0, 0, 0)
        const daysUntilMonday = (7 - nextDelivery.getDay() + 1) % 7 || 7
        nextDelivery.setDate(nextDelivery.getDate() + daysUntilMonday)
        break
    }

    if (nextDelivery > scheduledAt) {
      console.log(`[SCHEDULER] Adjusted delivery time for frequency (${frequency}): ${scheduledAt.toISOString()} -> ${nextDelivery.toISOString()}`)
    }

    return nextDelivery
  }

  /**
   * Sort queue by scheduled time
   */
  private sortQueue(): void {
    this.scheduledQueue.sort((a, b) => a.scheduledAt.getTime() - b.scheduledAt.getTime())
  }

  /**
   * Get queue statistics
   */
  getQueueStats(): {
    scheduled: number
    processing: number
    byChannel: Record<NotificationChannel, number>
    byPriority: Record<NotificationPriority, number>
    nextDelivery?: Date
  } {
    const byChannel: Partial<Record<NotificationChannel, number>> = {}
    const byPriority: Partial<Record<NotificationPriority, number>> = {}

    this.scheduledQueue.forEach(n => {
      byChannel[n.message.channel] = (byChannel[n.message.channel] || 0) + 1
      byPriority[n.message.priority] = (byPriority[n.message.priority] || 0) + 1
    })

    return {
      scheduled: this.scheduledQueue.length,
      processing: this.processingQueue.length,
      byChannel: byChannel as Record<NotificationChannel, number>,
      byPriority: byPriority as Record<NotificationPriority, number>,
      nextDelivery: this.scheduledQueue[0]?.scheduledAt,
    }
  }
}

// Export singleton instance
export const notificationScheduler = new NotificationScheduler()
