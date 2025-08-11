// Notifications API - List and Send Notifications
import { NextRequest } from 'next/server'
import { z } from 'zod'
import { validateAuth } from '@/lib/auth/helpers'
import { successResponse, errorResponse, validationErrorResponse, parseRequestBody } from '@/lib/utils/responses'
import { notificationService } from '@/lib/notifications/service'
import { NotificationType, NotificationChannel, NotificationPriority } from '@/lib/notifications/types'

const sendNotificationSchema = z.object({
  userId: z.string().optional(), // If not provided, use authenticated user
  type: z.nativeEnum(NotificationType),
  context: z.record(z.any()),
  channels: z.array(z.nativeEnum(NotificationChannel)).optional(),
  priority: z.nativeEnum(NotificationPriority).optional(),
  delay: z.number().min(0).max(10080).optional(), // Max 1 week delay in minutes
  relatedEntityId: z.string().optional(),
  relatedEntityType: z.string().optional(),
})

const notificationFilterSchema = z.object({
  channels: z.array(z.nativeEnum(NotificationChannel)).optional(),
  types: z.array(z.nativeEnum(NotificationType)).optional(),
  status: z.array(z.enum(['pending', 'sent', 'delivered', 'read', 'failed', 'cancelled'])).optional(),
  limit: z.number().min(1).max(100).default(50),
  offset: z.number().min(0).default(0),
  includeRead: z.boolean().default(true),
})

export async function GET(request: NextRequest) {
  try {
    const authResult = await validateAuth(request)
    if (!authResult.user) {
      return errorResponse('Authentication required', 'AUTH_REQUIRED', 401)
    }

    const { searchParams } = new URL(request.url)
    const filters = {
      channels: searchParams.get('channels')?.split(',') as NotificationChannel[] | undefined,
      types: searchParams.get('types')?.split(',') as NotificationType[] | undefined,
      status: searchParams.get('status')?.split(',') as ('pending' | 'sent' | 'delivered' | 'read' | 'failed' | 'cancelled')[] | undefined,
      limit: parseInt(searchParams.get('limit') || '50'),
      offset: parseInt(searchParams.get('offset') || '0'),
      includeRead: searchParams.get('includeRead') !== 'false',
    }

    const validatedFilters = notificationFilterSchema.parse(filters)

    // Get user's notifications
    let notifications = notificationService.getUserNotifications(authResult.user.id, {
      channels: validatedFilters.channels,
      types: validatedFilters.types,
      status: validatedFilters.status as any,
      limit: validatedFilters.limit,
      offset: validatedFilters.offset,
    })

    // Filter out read notifications if requested
    if (!validatedFilters.includeRead) {
      notifications = notifications.filter(n => !n.readAt)
    }

    // Get additional stats
    const unreadCount = notificationService.getUnreadCount(authResult.user.id)
    const inAppNotifications = notificationService.getInAppNotifications(authResult.user.id)

    return successResponse({
      notifications: notifications.map(notification => ({
        id: notification.id,
        type: notification.type,
        channel: notification.channel,
        priority: notification.priority,
        status: notification.status,
        subject: notification.subject,
        title: notification.title,
        body: notification.body,
        data: notification.data,
        scheduledAt: notification.scheduledAt,
        sentAt: notification.sentAt,
        deliveredAt: notification.deliveredAt,
        readAt: notification.readAt,
        relatedEntityId: notification.relatedEntityId,
        relatedEntityType: notification.relatedEntityType,
        createdAt: notification.createdAt,
      })),
      inAppNotifications: inAppNotifications.slice(0, 20), // Latest 20 in-app notifications
      stats: {
        unreadCount,
        totalNotifications: notifications.length,
      }
    })

  } catch (error) {
    console.error('Notification list error:', error)
    
    if (error instanceof z.ZodError) {
      return validationErrorResponse(error)
    }
    
    return errorResponse('Failed to fetch notifications', 'FETCH_ERROR', 500)
  }
}

export async function POST(request: NextRequest) {
  try {
    const authResult = await validateAuth(request)
    if (!authResult.user) {
      return errorResponse('Authentication required', 'AUTH_REQUIRED', 401)
    }

    const body = await parseRequestBody(request, sendNotificationSchema)
    
    // Use authenticated user if no userId provided
    const targetUserId = body.userId || authResult.user.id
    
    // Check if user can send notifications to other users
    if (targetUserId !== authResult.user.id && authResult.user.role !== 'admin') {
      return errorResponse('Cannot send notifications for another user', 'PERMISSION_DENIED', 403)
    }

    // Send notification
    const messageIds = await notificationService.sendNotification(
      targetUserId,
      body.type,
      body.context as any,
      {
        channels: body.channels,
        priority: body.priority,
        delay: body.delay,
        relatedEntityId: body.relatedEntityId,
        relatedEntityType: body.relatedEntityType,
      }
    )

    return successResponse({
      messageIds,
      count: messageIds.length,
      message: `Scheduled ${messageIds.length} notifications for delivery`
    }, 201)

  } catch (error) {
    console.error('Notification send error:', error)
    
    if (error instanceof z.ZodError) {
      return validationErrorResponse(error)
    }
    
    if (error instanceof Error && error.message.includes('User not found')) {
      return errorResponse('Target user not found', 'USER_NOT_FOUND', 404)
    }
    
    return errorResponse('Failed to send notification', 'SEND_ERROR', 500)
  }
}
