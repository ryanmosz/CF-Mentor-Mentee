// Individual Notification API - Get, Update, Delete
import { NextRequest } from 'next/server'
import { z } from 'zod'
import { validateAuth } from '@/lib/auth/helpers'
import { successResponse, errorResponse, validationErrorResponse, notFoundResponse, parseRequestBody } from '@/lib/utils/responses'
import { notificationService } from '@/lib/notifications/service'

const updateNotificationSchema = z.object({
  markAsRead: z.boolean().optional(),
})

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authResult = await validateAuth(request)
    if (!authResult.user) {
      return errorResponse('Authentication required', 'AUTH_REQUIRED', 401)
    }

    const messageId = params.id
    const notification = notificationService.getNotification(messageId)
    
    if (!notification) {
      return notFoundResponse('Notification not found')
    }

    // Check if user can access this notification
    if (notification.userId !== authResult.user.id && authResult.user.role !== 'admin') {
      return errorResponse('Cannot access notification', 'PERMISSION_DENIED', 403)
    }

    return successResponse({
      notification: {
        id: notification.id,
        userId: notification.userId,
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
        failedAt: notification.failedAt,
        templateId: notification.templateId,
        relatedEntityId: notification.relatedEntityId,
        relatedEntityType: notification.relatedEntityType,
        retryCount: notification.retryCount,
        maxRetries: notification.maxRetries,
        externalId: notification.externalId,
        createdAt: notification.createdAt,
        updatedAt: notification.updatedAt,
      }
    })

  } catch (error) {
    console.error('Notification get error:', error)
    return errorResponse('Failed to fetch notification', 'FETCH_ERROR', 500)
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authResult = await validateAuth(request)
    if (!authResult.user) {
      return errorResponse('Authentication required', 'AUTH_REQUIRED', 401)
    }

    const messageId = params.id
    const notification = notificationService.getNotification(messageId)
    
    if (!notification) {
      return notFoundResponse('Notification not found')
    }

    // Check if user can update this notification
    if (notification.userId !== authResult.user.id && authResult.user.role !== 'admin') {
      return errorResponse('Cannot update notification', 'PERMISSION_DENIED', 403)
    }

    const body = await parseRequestBody(request, updateNotificationSchema)

    let updated = false
    let message = 'Notification updated'

    // Mark as read
    if (body.markAsRead === true && !notification.readAt) {
      const success = notificationService.markAsRead(messageId)
      if (success) {
        updated = true
        message = 'Notification marked as read'
      }
    }

    if (!updated) {
      return errorResponse('No valid updates provided', 'INVALID_UPDATE', 400)
    }

    // Get updated notification
    const updatedNotification = notificationService.getNotification(messageId)

    return successResponse({
      notification: updatedNotification,
      message
    })

  } catch (error) {
    console.error('Notification update error:', error)
    
    if (error instanceof z.ZodError) {
      return validationErrorResponse(error)
    }
    
    return errorResponse('Failed to update notification', 'UPDATE_ERROR', 500)
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authResult = await validateAuth(request)
    if (!authResult.user) {
      return errorResponse('Authentication required', 'AUTH_REQUIRED', 401)
    }

    const messageId = params.id
    const notification = notificationService.getNotification(messageId)
    
    if (!notification) {
      return notFoundResponse('Notification not found')
    }

    // Check if user can delete this notification
    if (notification.userId !== authResult.user.id && authResult.user.role !== 'admin') {
      return errorResponse('Cannot delete notification', 'PERMISSION_DENIED', 403)
    }

    // Only allow cancelling pending notifications
    if (notification.status !== 'pending') {
      return errorResponse('Can only cancel pending notifications', 'INVALID_STATUS', 400)
    }

    const success = notificationService.cancelNotification(messageId)
    
    if (!success) {
      return errorResponse('Failed to cancel notification', 'CANCEL_ERROR', 500)
    }

    return successResponse({
      message: 'Notification cancelled successfully'
    })

  } catch (error) {
    console.error('Notification delete error:', error)
    return errorResponse('Failed to cancel notification', 'DELETE_ERROR', 500)
  }
}
