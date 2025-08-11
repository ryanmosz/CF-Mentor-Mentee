// Bulk Notifications API
import { NextRequest } from 'next/server'
import { z } from 'zod'
import { validateAuth } from '@/lib/auth/helpers'
import { successResponse, errorResponse, validationErrorResponse, parseRequestBody } from '@/lib/utils/responses'
import { notificationService } from '@/lib/notifications/service'
import { notificationScheduler } from '@/lib/notifications/scheduler'
import { NotificationType, NotificationChannel, NotificationPriority } from '@/lib/notifications/types'
import { SystemNotificationIntegration } from '@/lib/notifications/integrations'
import { mockUsers } from '@/lib/mocks/users'

const bulkSendSchema = z.object({
  userIds: z.array(z.string()).min(1).max(1000), // Limit to 1000 users per batch
  type: z.nativeEnum(NotificationType),
  channel: z.nativeEnum(NotificationChannel),
  priority: z.nativeEnum(NotificationPriority).default(NotificationPriority.NORMAL),
  context: z.record(z.any()),
  batchSize: z.number().min(10).max(100).default(50),
})

const systemNotificationSchema = z.object({
  type: z.enum(['maintenance', 'update', 'announcement']),
  title: z.string().min(5).max(100),
  message: z.string().min(10).max(1000),
  targetAudience: z.enum(['all', 'mentors', 'mentees', 'admins']).default('all'),
  channels: z.array(z.nativeEnum(NotificationChannel)).default([NotificationChannel.EMAIL]),
  priority: z.nativeEnum(NotificationPriority).default(NotificationPriority.NORMAL),
  scheduledFor: z.string().datetime().optional(),
  maintenanceWindow: z.object({
    startTime: z.string().datetime(),
    endTime: z.string().datetime(),
    description: z.string().max(500),
  }).optional(),
})

const _batchStatusSchema = z.object({
  batchId: z.string(),
})

export async function POST(request: NextRequest) {
  try {
    const authResult = await validateAuth(request)
    if (!authResult.user) {
      return errorResponse('Authentication required', 'AUTH_REQUIRED', 401)
    }

    // Only admins can send bulk notifications
    if (authResult.user.role !== 'admin') {
      return errorResponse('Admin access required for bulk notifications', 'PERMISSION_DENIED', 403)
    }

    const { pathname } = new URL(request.url)
    
    if (pathname.includes('/system')) {
      return handleSystemNotification(request)
    } else {
      return handleBulkSend(request)
    }

  } catch (error) {
    console.error('Bulk notification error:', error)
    
    if (error instanceof z.ZodError) {
      return validationErrorResponse(error)
    }
    
    return errorResponse('Failed to process bulk notification', 'BULK_ERROR', 500)
  }
}

async function handleBulkSend(request: NextRequest) {
  const body = await parseRequestBody(request, bulkSendSchema)
  
  // Validate that all users exist
  const validUserIds: string[] = []
  const invalidUserIds: string[] = []
  
  for (const userId of body.userIds) {
    const user = mockUsers.getUserById(userId)
    if (user && user.status === 'active') {
      validUserIds.push(userId)
    } else {
      invalidUserIds.push(userId)
    }
  }

  if (validUserIds.length === 0) {
    return errorResponse('No valid users found', 'NO_VALID_USERS', 400)
  }

  // Create context provider
  const contextProvider = (userId: string) => {
    const user = mockUsers.getUserById(userId)!
    return {
      ...body.context,
      user: {
        userId: user.id,
        email: user.email,
        timezone: user.timezone || 'America/Chicago',
        firstName: user.firstName,
        lastName: user.lastName,
      },
      userName: `${user.firstName} ${user.lastName}`,
      userFirstName: user.firstName,
    }
  }

  // Send bulk notification
  const batchId = await notificationService.sendBulkNotification(
    validUserIds,
    body.type,
    contextProvider,
    {
      channel: body.channel,
      priority: body.priority,
      batchSize: body.batchSize,
    }
  )

  return successResponse({
    batchId,
    totalUsers: body.userIds.length,
    validUsers: validUserIds.length,
    invalidUsers: invalidUserIds.length,
    invalidUserIds: invalidUserIds.length > 0 ? invalidUserIds : undefined,
    estimatedDeliveryTime: calculateEstimatedDeliveryTime(validUserIds.length, body.batchSize || 50),
    message: `Bulk notification scheduled for ${validUserIds.length} users`
  }, 201)
}

async function handleSystemNotification(request: NextRequest) {
  const body = await parseRequestBody(request, systemNotificationSchema)
  
  // Get target users based on audience
  let targetUsers = mockUsers.getAllUsers().filter(user => user.status === 'active')
  
  switch (body.targetAudience) {
    case 'mentors':
      targetUsers = targetUsers.filter(user => user.role === 'mentor')
      break
    case 'mentees':
      targetUsers = targetUsers.filter(user => user.role === 'mentee')
      break
    case 'admins':
      targetUsers = targetUsers.filter(user => user.role === 'admin')
      break
    case 'all':
    default:
      // Keep all users
      break
  }

  let batchId: string

  if (body.type === 'maintenance' && body.maintenanceWindow) {
    // Send system maintenance notification
    batchId = await SystemNotificationIntegration.notifySystemMaintenance(
      new Date(body.maintenanceWindow.startTime),
      new Date(body.maintenanceWindow.endTime),
      body.maintenanceWindow.description
    )
  } else {
    // Send general system notification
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
        title: body.title,
        message: body.message,
        type: body.type,
        timestamp: new Date().toISOString(),
      }
    }

    const notificationType = body.type === 'maintenance' ? 
      NotificationType.SYSTEM_MAINTENANCE : 
      NotificationType.SYSTEM_UPDATE

    batchId = await notificationService.sendBulkNotification(
      targetUsers.map(u => u.id),
      notificationType,
      contextProvider,
      {
        channel: body.channels?.[0] || NotificationChannel.EMAIL,
        priority: body.priority,
        batchSize: 100,
      }
    )
  }

  return successResponse({
    batchId,
    type: body.type,
    targetAudience: body.targetAudience,
    totalUsers: targetUsers.length,
    channels: body.channels,
    scheduledFor: body.scheduledFor || new Date().toISOString(),
    estimatedDeliveryTime: calculateEstimatedDeliveryTime(targetUsers.length, 100),
    message: `System ${body.type} notification scheduled for ${targetUsers.length} users`
  }, 201)
}

export async function GET(request: NextRequest) {
  try {
    const authResult = await validateAuth(request)
    if (!authResult.user) {
      return errorResponse('Authentication required', 'AUTH_REQUIRED', 401)
    }

    // Only admins can view bulk notification status
    if (authResult.user.role !== 'admin') {
      return errorResponse('Admin access required', 'PERMISSION_DENIED', 403)
    }

    const { searchParams } = new URL(request.url)
    const batchId = searchParams.get('batchId')

    if (!batchId) {
      return errorResponse('Batch ID required', 'MISSING_BATCH_ID', 400)
    }

    const batchStatus = notificationScheduler.getBatchStatus(batchId)
    
    if (!batchStatus) {
      return errorResponse('Batch not found', 'BATCH_NOT_FOUND', 404)
    }

    // Get detailed status of messages in the batch
    const messageStatuses = batchStatus.messageIds.map(messageId => {
      const notification = notificationService.getNotification(messageId)
      return notification ? {
        messageId: notification.id,
        userId: notification.userId,
        status: notification.status,
        sentAt: notification.sentAt,
        deliveredAt: notification.deliveredAt,
        failedAt: notification.failedAt,
        error: notification.status === 'failed' ? 'Delivery failed' : undefined,
      } : null
    }).filter(Boolean)

    const stats = {
      total: batchStatus.messageIds.length,
      pending: messageStatuses.filter(m => m?.status === 'pending').length,
      sent: messageStatuses.filter(m => m?.status === 'sent').length,
      delivered: messageStatuses.filter(m => m?.status === 'delivered').length,
      failed: messageStatuses.filter(m => m?.status === 'failed').length,
    }

    return successResponse({
      batch: {
        id: batchStatus.id,
        type: batchStatus.type,
        channel: batchStatus.channel,
        status: batchStatus.status,
        scheduledAt: batchStatus.scheduledAt,
        createdAt: batchStatus.createdAt,
      },
      stats,
      messages: messageStatuses,
      progress: {
        completed: stats.sent + stats.delivered + stats.failed,
        total: stats.total,
        percentage: Math.round(((stats.sent + stats.delivered + stats.failed) / stats.total) * 100),
      }
    })

  } catch (error) {
    console.error('Bulk notification status error:', error)
    return errorResponse('Failed to fetch batch status', 'STATUS_ERROR', 500)
  }
}

function calculateEstimatedDeliveryTime(userCount: number, batchSize: number): string {
  const batches = Math.ceil(userCount / batchSize)
  const delayBetweenBatches = 2 // minutes
  const totalMinutes = batches * delayBetweenBatches
  
  if (totalMinutes < 60) {
    return `${totalMinutes} minutes`
  } else {
    const hours = Math.floor(totalMinutes / 60)
    const minutes = totalMinutes % 60
    return `${hours}h ${minutes}m`
  }
}
