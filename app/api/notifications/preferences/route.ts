// Notification Preferences API
import { NextRequest } from 'next/server'
import { z } from 'zod'
import { validateAuth } from '@/lib/auth/helpers'
import { successResponse, errorResponse, validationErrorResponse, parseRequestBody } from '@/lib/utils/responses'
import { NotificationPreferencesManager } from '@/lib/notifications/preferences'
import { NotificationChannel, NotificationType } from '@/lib/notifications/types'

const updatePreferencesSchema = z.object({
  channels: z.record(
    z.nativeEnum(NotificationChannel),
    z.object({
      enabled: z.boolean().optional(),
      types: z.record(z.nativeEnum(NotificationType), z.boolean()).optional(),
    })
  ).optional(),
  quietHours: z.object({
    enabled: z.boolean().optional(),
    startTime: z.string().regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/).optional(), // HH:MM format
    endTime: z.string().regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/).optional(),
    timezone: z.string().optional(),
  }).optional(),
  frequency: z.record(
    z.nativeEnum(NotificationType),
    z.enum(['immediate', 'hourly', 'daily', 'weekly'])
  ).optional(),
})

const bulkUpdateSchema = z.object({
  action: z.enum(['enable_all', 'disable_all', 'reset_to_defaults']),
  channel: z.nativeEnum(NotificationChannel).optional(),
})

export async function GET(request: NextRequest) {
  try {
    const authResult = await validateAuth(request)
    if (!authResult.user) {
      return errorResponse('Authentication required', 'AUTH_REQUIRED', 401)
    }

    const preferences = NotificationPreferencesManager.getUserPreferences(authResult.user.id)
    const summary = NotificationPreferencesManager.getPreferencesSummary(authResult.user.id)

    return successResponse({
      preferences: {
        userId: preferences.userId,
        channels: preferences.channels,
        quietHours: preferences.quietHours,
        frequency: preferences.frequency,
        updatedAt: preferences.updatedAt,
      },
      summary,
      metadata: {
        availableChannels: Object.values(NotificationChannel),
        availableTypes: Object.values(NotificationType),
        frequencyOptions: ['immediate', 'hourly', 'daily', 'weekly'],
      }
    })

  } catch (error) {
    console.error('Notification preferences get error:', error)
    return errorResponse('Failed to fetch preferences', 'FETCH_ERROR', 500)
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const authResult = await validateAuth(request)
    if (!authResult.user) {
      return errorResponse('Authentication required', 'AUTH_REQUIRED', 401)
    }

    const body = await parseRequestBody(request, updatePreferencesSchema)
    
    let updatedPreferences = NotificationPreferencesManager.getUserPreferences(authResult.user.id)

    // Update channel preferences
    if (body.channels) {
      for (const [channel, updates] of Object.entries(body.channels)) {
        updatedPreferences = NotificationPreferencesManager.updateChannelPreferences(
          authResult.user.id,
          channel as NotificationChannel,
          updates
        )
      }
    }

    // Update quiet hours
    if (body.quietHours) {
      updatedPreferences = NotificationPreferencesManager.updateQuietHours(
        authResult.user.id,
        body.quietHours
      )
    }

    // Update frequency preferences
    if (body.frequency) {
      updatedPreferences = NotificationPreferencesManager.updateFrequencyPreferences(
        authResult.user.id,
        body.frequency
      )
    }

    const summary = NotificationPreferencesManager.getPreferencesSummary(authResult.user.id)

    return successResponse({
      preferences: {
        userId: updatedPreferences.userId,
        channels: updatedPreferences.channels,
        quietHours: updatedPreferences.quietHours,
        frequency: updatedPreferences.frequency,
        updatedAt: updatedPreferences.updatedAt,
      },
      summary,
      message: 'Notification preferences updated successfully'
    })

  } catch (error) {
    console.error('Notification preferences update error:', error)
    
    if (error instanceof z.ZodError) {
      return validationErrorResponse(error)
    }
    
    return errorResponse('Failed to update preferences', 'UPDATE_ERROR', 500)
  }
}

export async function POST(request: NextRequest) {
  try {
    const authResult = await validateAuth(request)
    if (!authResult.user) {
      return errorResponse('Authentication required', 'AUTH_REQUIRED', 401)
    }

    const body = await parseRequestBody(request, bulkUpdateSchema)
    
    let updatedPreferences
    let message = ''

    switch (body.action) {
      case 'enable_all':
        if (body.channel) {
          // Enable all notification types for a specific channel
          const allTypes = Object.values(NotificationType).reduce((acc, type) => {
            acc[type] = true
            return acc
          }, {} as Record<NotificationType, boolean>)
          
          updatedPreferences = NotificationPreferencesManager.updateChannelPreferences(
            authResult.user.id,
            body.channel,
            { enabled: true, types: allTypes }
          )
          message = `Enabled all notifications for ${body.channel}`
        } else {
          // Enable all channels and types
          const channels = Object.values(NotificationChannel).reduce((acc, channel) => {
            const allTypes = Object.values(NotificationType).reduce((typeAcc, type) => {
              typeAcc[type] = true
              return typeAcc
            }, {} as Record<NotificationType, boolean>)
            
            acc[channel] = { enabled: true, types: allTypes }
            return acc
          }, {} as Record<NotificationChannel, any>)
          
          updatedPreferences = NotificationPreferencesManager.updateUserPreferences(
            authResult.user.id,
            { channels }
          )
          message = 'Enabled all notifications'
        }
        break

      case 'disable_all':
        if (body.channel) {
          // Disable specific channel
          updatedPreferences = NotificationPreferencesManager.updateChannelPreferences(
            authResult.user.id,
            body.channel,
            { enabled: false }
          )
          message = `Disabled all notifications for ${body.channel}`
        } else {
          // Disable all notifications
          updatedPreferences = NotificationPreferencesManager.disableAllNotifications(authResult.user.id)
          message = 'Disabled all notifications'
        }
        break

      case 'reset_to_defaults':
        updatedPreferences = NotificationPreferencesManager.resetToDefaults(authResult.user.id)
        message = 'Reset preferences to defaults'
        break

      default:
        return errorResponse('Invalid bulk action', 'INVALID_ACTION', 400)
    }

    const summary = NotificationPreferencesManager.getPreferencesSummary(authResult.user.id)

    return successResponse({
      preferences: {
        userId: updatedPreferences.userId,
        channels: updatedPreferences.channels,
        quietHours: updatedPreferences.quietHours,
        frequency: updatedPreferences.frequency,
        updatedAt: updatedPreferences.updatedAt,
      },
      summary,
      message
    })

  } catch (error) {
    console.error('Notification preferences bulk update error:', error)
    
    if (error instanceof z.ZodError) {
      return validationErrorResponse(error)
    }
    
    return errorResponse('Failed to perform bulk update', 'BULK_UPDATE_ERROR', 500)
  }
}
