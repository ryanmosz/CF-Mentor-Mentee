// Notification Channel Implementations
import { NotificationChannel, NotificationMessage, NotificationDeliveryResult, NotificationRecipient, NotificationStatus } from './types'

export interface NotificationChannelProvider {
  send(message: NotificationMessage, recipient: NotificationRecipient): Promise<NotificationDeliveryResult>
  supports(channel: NotificationChannel): boolean
  isHealthy(): Promise<boolean>
}

/**
 * Email Channel Provider (Mock Implementation)
 * In production, integrate with SendGrid, AWS SES, or similar
 */
export class EmailChannelProvider implements NotificationChannelProvider {
  private apiKey: string
  private fromEmail: string

  constructor(apiKey: string = 'mock-key', fromEmail: string = 'notifications@capitalfactory.com') {
    this.apiKey = apiKey
    this.fromEmail = fromEmail
  }

  supports(channel: NotificationChannel): boolean {
    return channel === NotificationChannel.EMAIL
  }

  async send(message: NotificationMessage, recipient: NotificationRecipient): Promise<NotificationDeliveryResult> {
    try {
      // Mock email sending
      console.log(`[EMAIL] Sending to ${recipient.email}:`)
      console.log(`Subject: ${message.subject}`)
      console.log(`Body: ${message.body}`)
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 100))
      
      // Mock external ID
      const externalId = `email-${Date.now()}-${Math.random().toString(36).substring(7)}`
      
      // Simulate 95% success rate
      const success = Math.random() > 0.05
      
      if (success) {
        return {
          messageId: message.id,
          success: true,
          externalId,
          retryable: false,
        }
      } else {
        return {
          messageId: message.id,
          success: false,
          error: 'Failed to deliver email',
          retryable: true,
        }
      }
    } catch (error) {
      return {
        messageId: message.id,
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        retryable: true,
      }
    }
  }

  async isHealthy(): Promise<boolean> {
    // Mock health check
    return true
  }

  // Production implementation would look like:
  /*
  async send(message: NotificationMessage, recipient: NotificationRecipient): Promise<NotificationDeliveryResult> {
    const sgMail = require('@sendgrid/mail')
    sgMail.setApiKey(this.apiKey)
    
    const msg = {
      to: recipient.email,
      from: this.fromEmail,
      subject: message.subject,
      html: message.body,
      // Add tracking and analytics
      tracking_settings: {
        click_tracking: { enable: true },
        open_tracking: { enable: true },
      }
    }
    
    try {
      const response = await sgMail.send(msg)
      return {
        messageId: message.id,
        success: true,
        externalId: response[0].headers['x-message-id'],
        retryable: false,
      }
    } catch (error) {
      return {
        messageId: message.id,
        success: false,
        error: error.message,
        retryable: error.code >= 500,
      }
    }
  }
  */
}

/**
 * SMS Channel Provider (Mock Implementation)
 * In production, integrate with Twilio, AWS SNS, or similar
 */
export class SMSChannelProvider implements NotificationChannelProvider {
  private accountSid: string
  private authToken: string
  private fromNumber: string

  constructor(
    accountSid: string = 'mock-sid',
    authToken: string = 'mock-token',
    fromNumber: string = '+15125551234'
  ) {
    this.accountSid = accountSid
    this.authToken = authToken
    this.fromNumber = fromNumber
  }

  supports(channel: NotificationChannel): boolean {
    return channel === NotificationChannel.SMS
  }

  async send(message: NotificationMessage, recipient: NotificationRecipient): Promise<NotificationDeliveryResult> {
    try {
      // Mock SMS sending
      console.log(`[SMS] Sending to ${recipient.phoneNumber}:`)
      console.log(`Message: ${message.body}`)
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 150))
      
      // Mock external ID
      const externalId = `sms-${Date.now()}-${Math.random().toString(36).substring(7)}`
      
      // Simulate 90% success rate
      const success = Math.random() > 0.1
      
      if (success) {
        return {
          messageId: message.id,
          success: true,
          externalId,
          retryable: false,
        }
      } else {
        return {
          messageId: message.id,
          success: false,
          error: 'Failed to deliver SMS',
          retryable: true,
        }
      }
    } catch (error) {
      return {
        messageId: message.id,
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        retryable: true,
      }
    }
  }

  async isHealthy(): Promise<boolean> {
    // Mock health check
    return true
  }

  // Production implementation would look like:
  /*
  async send(message: NotificationMessage, recipient: NotificationRecipient): Promise<NotificationDeliveryResult> {
    const twilio = require('twilio')(this.accountSid, this.authToken)
    
    try {
      const response = await twilio.messages.create({
        body: message.body,
        from: this.fromNumber,
        to: recipient.phoneNumber,
      })
      
      return {
        messageId: message.id,
        success: true,
        externalId: response.sid,
        retryable: false,
      }
    } catch (error) {
      return {
        messageId: message.id,
        success: false,
        error: error.message,
        retryable: error.code >= 20500,
      }
    }
  }
  */
}

/**
 * Push Notification Channel Provider (Mock Implementation)
 * In production, integrate with Firebase Cloud Messaging, Apple Push Notification Service, etc.
 */
export class PushChannelProvider implements NotificationChannelProvider {
  private serverKey: string

  constructor(serverKey: string = 'mock-server-key') {
    this.serverKey = serverKey
  }

  supports(channel: NotificationChannel): boolean {
    return channel === NotificationChannel.PUSH
  }

  async send(message: NotificationMessage, recipient: NotificationRecipient): Promise<NotificationDeliveryResult> {
    try {
      // Mock push notification sending
      console.log(`[PUSH] Sending to device ${recipient.pushToken}:`)
      console.log(`Title: ${message.title}`)
      console.log(`Body: ${message.body}`)
      console.log(`Data:`, message.data)
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 80))
      
      // Mock external ID
      const externalId = `push-${Date.now()}-${Math.random().toString(36).substring(7)}`
      
      // Simulate 85% success rate (push notifications can fail more often)
      const success = Math.random() > 0.15
      
      if (success) {
        return {
          messageId: message.id,
          success: true,
          externalId,
          retryable: false,
        }
      } else {
        return {
          messageId: message.id,
          success: false,
          error: 'Failed to deliver push notification',
          retryable: true,
        }
      }
    } catch (error) {
      return {
        messageId: message.id,
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        retryable: true,
      }
    }
  }

  async isHealthy(): Promise<boolean> {
    // Mock health check
    return true
  }

  // Production implementation would look like:
  /*
  async send(message: NotificationMessage, recipient: NotificationRecipient): Promise<NotificationDeliveryResult> {
    const admin = require('firebase-admin')
    
    const payload = {
      notification: {
        title: message.title,
        body: message.body,
      },
      data: message.data || {},
      token: recipient.pushToken,
    }
    
    try {
      const response = await admin.messaging().send(payload)
      return {
        messageId: message.id,
        success: true,
        externalId: response,
        retryable: false,
      }
    } catch (error) {
      return {
        messageId: message.id,
        success: false,
        error: error.message,
        retryable: error.code === 'messaging/internal-error',
      }
    }
  }
  */
}

/**
 * In-App Notification Channel Provider
 * Stores notifications in the database for display in the app
 */
export class InAppChannelProvider implements NotificationChannelProvider {
  // Mock storage for in-app notifications
  private static notifications: Map<string, NotificationMessage[]> = new Map()

  supports(channel: NotificationChannel): boolean {
    return channel === NotificationChannel.IN_APP
  }

  async send(message: NotificationMessage, recipient: NotificationRecipient): Promise<NotificationDeliveryResult> {
    try {
      // Store notification for in-app display
      const userNotifications = InAppChannelProvider.notifications.get(recipient.userId) || []
      userNotifications.unshift(message) // Add to beginning for newest first
      
      // Keep only last 100 notifications per user
      if (userNotifications.length > 100) {
        userNotifications.splice(100)
      }
      
      InAppChannelProvider.notifications.set(recipient.userId, userNotifications)
      
      console.log(`[IN-APP] Stored notification for user ${recipient.userId}:`)
      console.log(`Title: ${message.title}`)
      console.log(`Body: ${message.body}`)
      
      return {
        messageId: message.id,
        success: true,
        externalId: `in-app-${message.id}`,
        retryable: false,
      }
    } catch (error) {
      return {
        messageId: message.id,
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        retryable: true,
      }
    }
  }

  async isHealthy(): Promise<boolean> {
    return true
  }

  // Additional methods for in-app notifications
  static getUserNotifications(userId: string): NotificationMessage[] {
    return InAppChannelProvider.notifications.get(userId) || []
  }

  static markAsRead(userId: string, messageId: string): boolean {
    const userNotifications = InAppChannelProvider.notifications.get(userId)
    if (!userNotifications) return false

    const notification = userNotifications.find(n => n.id === messageId)
    if (!notification) return false

    notification.readAt = new Date()
    notification.status = NotificationStatus.READ
    return true
  }

  static getUnreadCount(userId: string): number {
    const userNotifications = InAppChannelProvider.notifications.get(userId) || []
    return userNotifications.filter(n => !n.readAt).length
  }

  static clearAll(userId: string): void {
    InAppChannelProvider.notifications.set(userId, [])
  }
}

/**
 * Channel Manager - Coordinates all notification channels
 */
export class NotificationChannelManager {
  private providers: Map<NotificationChannel, NotificationChannelProvider> = new Map()

  constructor() {
    // Initialize providers
    this.providers.set(NotificationChannel.EMAIL, new EmailChannelProvider())
    this.providers.set(NotificationChannel.SMS, new SMSChannelProvider())
    this.providers.set(NotificationChannel.PUSH, new PushChannelProvider())
    this.providers.set(NotificationChannel.IN_APP, new InAppChannelProvider())
  }

  async sendNotification(
    message: NotificationMessage,
    recipient: NotificationRecipient
  ): Promise<NotificationDeliveryResult> {
    const provider = this.providers.get(message.channel)
    
    if (!provider) {
      return {
        messageId: message.id,
        success: false,
        error: `No provider configured for channel: ${message.channel}`,
        retryable: false,
      }
    }

    return await provider.send(message, recipient)
  }

  async isChannelHealthy(channel: NotificationChannel): Promise<boolean> {
    const provider = this.providers.get(channel)
    return provider ? await provider.isHealthy() : false
  }

  async getChannelHealth(): Promise<Record<NotificationChannel, boolean>> {
    const health: Partial<Record<NotificationChannel, boolean>> = {}
    
    for (const [channel, provider] of this.providers) {
      health[channel] = await provider.isHealthy()
    }
    
    return health as Record<NotificationChannel, boolean>
  }

  getAvailableChannels(): NotificationChannel[] {
    return Array.from(this.providers.keys())
  }

  // Allow dynamic provider registration
  registerProvider(channel: NotificationChannel, provider: NotificationChannelProvider): void {
    this.providers.set(channel, provider)
  }
}

// Export singleton instance
export const notificationChannels = new NotificationChannelManager()
