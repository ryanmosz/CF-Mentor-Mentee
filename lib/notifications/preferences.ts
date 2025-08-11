// Notification Preferences Management
import { NotificationPreferences, NotificationChannel, NotificationType } from './types'

// Default notification preferences for new users
export const defaultPreferences: Omit<NotificationPreferences, 'userId' | 'updatedAt'> = {
  channels: {
    [NotificationChannel.EMAIL]: {
      enabled: true,
      types: {
        [NotificationType.BOOKING_CREATED]: true,
        [NotificationType.BOOKING_CONFIRMED]: true,
        [NotificationType.BOOKING_CANCELLED]: true,
        [NotificationType.BOOKING_RESCHEDULED]: true,
        [NotificationType.BOOKING_REMINDER]: true,
        [NotificationType.NEW_MATCH_FOUND]: true,
        [NotificationType.MATCH_ACCEPTED]: true,
        [NotificationType.FEEDBACK_REQUEST]: true,
        [NotificationType.FEEDBACK_RECEIVED]: true,
        [NotificationType.PROFILE_INCOMPLETE]: true,
        [NotificationType.SYSTEM_MAINTENANCE]: true,
        [NotificationType.SYSTEM_UPDATE]: false,
      }
    },
    [NotificationChannel.SMS]: {
      enabled: true,
      types: {
        [NotificationType.BOOKING_CONFIRMED]: true,
        [NotificationType.BOOKING_CANCELLED]: true,
        [NotificationType.BOOKING_REMINDER]: true,
        [NotificationType.BOOKING_STARTED]: false,
        [NotificationType.NEW_MATCH_FOUND]: false,
        [NotificationType.SYSTEM_MAINTENANCE]: true,
      }
    },
    [NotificationChannel.IN_APP]: {
      enabled: true,
      types: {
        [NotificationType.BOOKING_CREATED]: true,
        [NotificationType.BOOKING_CONFIRMED]: true,
        [NotificationType.BOOKING_CANCELLED]: true,
        [NotificationType.BOOKING_REMINDER]: true,
        [NotificationType.NEW_MATCH_FOUND]: true,
        [NotificationType.MATCH_ACCEPTED]: true,
        [NotificationType.MATCH_DECLINED]: true,
        [NotificationType.FEEDBACK_REQUEST]: true,
        [NotificationType.FEEDBACK_RECEIVED]: true,
        [NotificationType.PROFILE_INCOMPLETE]: true,
        [NotificationType.SYSTEM_UPDATE]: true,
      }
    },
    [NotificationChannel.PUSH]: {
      enabled: true,
      types: {
        [NotificationType.BOOKING_REMINDER]: true,
        [NotificationType.NEW_MATCH_FOUND]: true,
        [NotificationType.MATCH_ACCEPTED]: true,
        [NotificationType.FEEDBACK_REQUEST]: true,
        [NotificationType.SYSTEM_MAINTENANCE]: true,
      }
    },
  },
  quietHours: {
    enabled: true,
    startTime: '22:00',
    endTime: '08:00',
    timezone: 'America/Chicago', // Default to Central Time
  },
  frequency: {
    [NotificationType.BOOKING_REMINDER]: 'immediate',
    [NotificationType.NEW_MATCH_FOUND]: 'daily',
    [NotificationType.FEEDBACK_REQUEST]: 'immediate',
    [NotificationType.PROFILE_INCOMPLETE]: 'weekly',
    [NotificationType.SYSTEM_UPDATE]: 'weekly',
  }
}

// Mock storage for preferences (in production, this would be a database)
const preferencesStore = new Map<string, NotificationPreferences>()

export class NotificationPreferencesManager {
  /**
   * Get user notification preferences, creating defaults if none exist
   */
  static getUserPreferences(userId: string): NotificationPreferences {
    let preferences = preferencesStore.get(userId)
    
    if (!preferences) {
      preferences = {
        userId,
        ...defaultPreferences,
        updatedAt: new Date(),
      }
      preferencesStore.set(userId, preferences)
    }
    
    return preferences
  }

  /**
   * Update user notification preferences
   */
  static updateUserPreferences(
    userId: string, 
    updates: Partial<NotificationPreferences>
  ): NotificationPreferences {
    const currentPreferences = this.getUserPreferences(userId)
    
    const updatedPreferences: NotificationPreferences = {
      ...currentPreferences,
      ...updates,
      userId, // Ensure userId is preserved
      updatedAt: new Date(),
    }
    
    preferencesStore.set(userId, updatedPreferences)
    return updatedPreferences
  }

  /**
   * Check if a specific notification type is enabled for a channel
   */
  static isNotificationEnabled(
    userId: string,
    type: NotificationType,
    channel: NotificationChannel
  ): boolean {
    const preferences = this.getUserPreferences(userId)
    
    // Check if channel is enabled
    if (!preferences.channels[channel].enabled) {
      return false
    }
    
    // Check if notification type is enabled for this channel
    const typeEnabled = preferences.channels[channel].types[type]
    return typeEnabled !== false // Default to true if not explicitly set
  }

  /**
   * Check if user is in quiet hours
   */
  static isInQuietHours(userId: string, timezone?: string): boolean {
    const preferences = this.getUserPreferences(userId)
    
    if (!preferences.quietHours.enabled) {
      return false
    }
    
    const userTimezone = timezone || preferences.quietHours.timezone
    const now = new Date()
    
    // Convert current time to user's timezone
    const userTime = new Intl.DateTimeFormat('en-US', {
      timeZone: userTimezone,
      hour12: false,
      hour: '2-digit',
      minute: '2-digit'
    }).format(now)
    
    const [currentHour, currentMinute] = userTime.split(':').map(Number)
    const currentTimeInMinutes = currentHour * 60 + currentMinute
    
    const [startHour, startMinute] = preferences.quietHours.startTime.split(':').map(Number)
    const startTimeInMinutes = startHour * 60 + startMinute
    
    const [endHour, endMinute] = preferences.quietHours.endTime.split(':').map(Number)
    const endTimeInMinutes = endHour * 60 + endMinute
    
    // Handle quiet hours that span midnight
    if (startTimeInMinutes > endTimeInMinutes) {
      return currentTimeInMinutes >= startTimeInMinutes || currentTimeInMinutes <= endTimeInMinutes
    } else {
      return currentTimeInMinutes >= startTimeInMinutes && currentTimeInMinutes <= endTimeInMinutes
    }
  }

  /**
   * Get notification frequency for a type
   */
  static getNotificationFrequency(
    userId: string,
    type: NotificationType
  ): 'immediate' | 'hourly' | 'daily' | 'weekly' {
    const preferences = this.getUserPreferences(userId)
    return preferences.frequency[type] || 'immediate'
  }

  /**
   * Update channel preferences
   */
  static updateChannelPreferences(
    userId: string,
    channel: NotificationChannel,
    updates: {
      enabled?: boolean
      types?: Partial<Record<NotificationType, boolean>>
    }
  ): NotificationPreferences {
    const preferences = this.getUserPreferences(userId)
    
    const updatedChannels = {
      ...preferences.channels,
      [channel]: {
        ...preferences.channels[channel],
        ...updates,
        types: {
          ...preferences.channels[channel].types,
          ...updates.types,
        }
      }
    }
    
    return this.updateUserPreferences(userId, { channels: updatedChannels })
  }

  /**
   * Update quiet hours settings
   */
  static updateQuietHours(
    userId: string,
    quietHours: Partial<NotificationPreferences['quietHours']>
  ): NotificationPreferences {
    const preferences = this.getUserPreferences(userId)
    
    const updatedQuietHours = {
      ...preferences.quietHours,
      ...quietHours,
    }
    
    return this.updateUserPreferences(userId, { quietHours: updatedQuietHours })
  }

  /**
   * Update frequency preferences
   */
  static updateFrequencyPreferences(
    userId: string,
    frequency: Partial<Record<NotificationType, 'immediate' | 'hourly' | 'daily' | 'weekly'>>
  ): NotificationPreferences {
    const preferences = this.getUserPreferences(userId)
    
    const updatedFrequency = {
      ...preferences.frequency,
      ...frequency,
    }
    
    return this.updateUserPreferences(userId, { frequency: updatedFrequency })
  }

  /**
   * Get all preferences (admin function)
   */
  static getAllPreferences(): NotificationPreferences[] {
    return Array.from(preferencesStore.values())
  }

  /**
   * Disable all notifications for a user (emergency stop)
   */
  static disableAllNotifications(userId: string): NotificationPreferences {
    const preferences = this.getUserPreferences(userId)
    
    const disabledChannels = { ...preferences.channels }
    Object.keys(disabledChannels).forEach(channel => {
      disabledChannels[channel as NotificationChannel].enabled = false
    })
    
    return this.updateUserPreferences(userId, { channels: disabledChannels })
  }

  /**
   * Reset preferences to defaults
   */
  static resetToDefaults(userId: string): NotificationPreferences {
    const newPreferences: NotificationPreferences = {
      userId,
      ...defaultPreferences,
      updatedAt: new Date(),
    }
    
    preferencesStore.set(userId, newPreferences)
    return newPreferences
  }

  /**
   * Get preferences summary for UI
   */
  static getPreferencesSummary(userId: string): {
    emailEnabled: boolean
    smsEnabled: boolean
    pushEnabled: boolean
    inAppEnabled: boolean
    quietHoursEnabled: boolean
    totalNotificationTypes: number
    enabledNotificationTypes: number
  } {
    const preferences = this.getUserPreferences(userId)
    
    const enabledTypes = new Set<NotificationType>()
    const totalTypes = new Set<NotificationType>()
    
    Object.entries(preferences.channels).forEach(([_channel, config]) => {
      if (config.enabled) {
        Object.entries(config.types).forEach(([type, enabled]) => {
          totalTypes.add(type as NotificationType)
          if (enabled) {
            enabledTypes.add(type as NotificationType)
          }
        })
      }
    })
    
    return {
      emailEnabled: preferences.channels[NotificationChannel.EMAIL].enabled,
      smsEnabled: preferences.channels[NotificationChannel.SMS].enabled,
      pushEnabled: preferences.channels[NotificationChannel.PUSH].enabled,
      inAppEnabled: preferences.channels[NotificationChannel.IN_APP].enabled,
      quietHoursEnabled: preferences.quietHours.enabled,
      totalNotificationTypes: totalTypes.size,
      enabledNotificationTypes: enabledTypes.size,
    }
  }
}
