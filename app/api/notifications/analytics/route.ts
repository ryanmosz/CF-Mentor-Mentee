// Notification Analytics API
import { NextRequest } from 'next/server'
import { z } from 'zod'
import { validateAuth } from '@/lib/auth/helpers'
import { successResponse, errorResponse, validationErrorResponse } from '@/lib/utils/responses'
import { notificationService } from '@/lib/notifications/service'
import { notificationScheduler } from '@/lib/notifications/scheduler'
import { notificationChannels } from '@/lib/notifications/channels'

const analyticsQuerySchema = z.object({
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  userId: z.string().optional(),
  metric: z.enum([
    'overview',
    'delivery_rates',
    'channel_performance',
    'type_breakdown',
    'queue_status',
    'channel_health'
  ]).default('overview'),
})

export async function GET(request: NextRequest) {
  try {
    const authResult = await validateAuth(request)
    if (!authResult.user) {
      return errorResponse('Authentication required', 'AUTH_REQUIRED', 401)
    }

    const { searchParams } = new URL(request.url)
    const query = {
      startDate: searchParams.get('startDate') || undefined,
      endDate: searchParams.get('endDate') || undefined,
      userId: searchParams.get('userId') || undefined,
      metric: searchParams.get('metric') || 'overview',
    }

    const validatedQuery = analyticsQuerySchema.parse(query)

    // Only admins can view other users' analytics or system-wide analytics
    if ((validatedQuery.userId && validatedQuery.userId !== authResult.user.id) || 
        (!validatedQuery.userId && authResult.user.role !== 'admin')) {
      if (authResult.user.role !== 'admin') {
        return errorResponse('Insufficient permissions for analytics', 'PERMISSION_DENIED', 403)
      }
    }

    const startDate = validatedQuery.startDate ? new Date(validatedQuery.startDate) : undefined
    const endDate = validatedQuery.endDate ? new Date(validatedQuery.endDate) : undefined
    const targetUserId = validatedQuery.userId || (authResult.user.role === 'admin' ? undefined : authResult.user.id)

    let analyticsData: any = {}

    switch (validatedQuery.metric) {
      case 'overview':
        const overviewAnalytics = notificationService.getNotificationAnalytics(targetUserId, startDate, endDate)
        const queueStats = notificationScheduler.getQueueStats()
        
        analyticsData = {
          summary: {
            totalSent: overviewAnalytics.totalSent,
            totalDelivered: overviewAnalytics.totalDelivered,
            totalRead: overviewAnalytics.totalRead,
            totalFailed: overviewAnalytics.totalFailed,
            deliveryRate: overviewAnalytics.totalSent > 0 ? 
              Math.round((overviewAnalytics.totalDelivered / overviewAnalytics.totalSent) * 100) : 0,
            readRate: overviewAnalytics.totalDelivered > 0 ? 
              Math.round((overviewAnalytics.totalRead / overviewAnalytics.totalDelivered) * 100) : 0,
            failureRate: overviewAnalytics.totalSent > 0 ? 
              Math.round((overviewAnalytics.totalFailed / overviewAnalytics.totalSent) * 100) : 0,
          },
          queue: {
            scheduled: queueStats.scheduled,
            processing: queueStats.processing,
            nextDelivery: queueStats.nextDelivery,
          },
          period: {
            startDate: startDate?.toISOString(),
            endDate: endDate?.toISOString(),
            userId: targetUserId,
          }
        }
        break

      case 'delivery_rates':
        const deliveryAnalytics = notificationService.getNotificationAnalytics(targetUserId, startDate, endDate)
        
        analyticsData = {
          overall: {
            sent: deliveryAnalytics.totalSent,
            delivered: deliveryAnalytics.totalDelivered,
            failed: deliveryAnalytics.totalFailed,
            deliveryRate: deliveryAnalytics.totalSent > 0 ? 
              (deliveryAnalytics.totalDelivered / deliveryAnalytics.totalSent) * 100 : 0,
            failureRate: deliveryAnalytics.totalSent > 0 ? 
              (deliveryAnalytics.totalFailed / deliveryAnalytics.totalSent) * 100 : 0,
          },
          byChannel: Object.entries(deliveryAnalytics.byChannel).map(([channel, stats]) => ({
            channel,
            sent: stats.sent,
            delivered: stats.delivered,
            failed: stats.failed,
            deliveryRate: stats.sent > 0 ? (stats.delivered / stats.sent) * 100 : 0,
            failureRate: stats.sent > 0 ? (stats.failed / stats.sent) * 100 : 0,
          })),
        }
        break

      case 'channel_performance':
        const channelAnalytics = notificationService.getNotificationAnalytics(targetUserId, startDate, endDate)
        const channelHealth = await notificationChannels.getChannelHealth()
        
        analyticsData = {
          performance: Object.entries(channelAnalytics.byChannel).map(([channel, stats]) => ({
            channel,
            stats,
            health: channelHealth[channel as keyof typeof channelHealth],
            readRate: stats.delivered > 0 ? (stats.read / stats.delivered) * 100 : 0,
          })),
          health: channelHealth,
        }
        break

      case 'type_breakdown':
        const typeAnalytics = notificationService.getNotificationAnalytics(targetUserId, startDate, endDate)
        
        analyticsData = {
          byType: Object.entries(typeAnalytics.byType)
            .filter(([_, stats]) => stats.sent > 0)
            .map(([type, stats]) => ({
              type,
              stats,
              deliveryRate: stats.sent > 0 ? (stats.delivered / stats.sent) * 100 : 0,
              readRate: stats.delivered > 0 ? (stats.read / stats.delivered) * 100 : 0,
            }))
            .sort((a, b) => b.stats.sent - a.stats.sent)
        }
        break

      case 'queue_status':
        const queueStatus = notificationScheduler.getQueueStats()
        
        analyticsData = {
          queue: queueStatus,
          breakdown: {
            byChannel: Object.entries(queueStatus.byChannel).map(([channel, count]) => ({
              channel,
              count
            })),
            byPriority: Object.entries(queueStatus.byPriority).map(([priority, count]) => ({
              priority,
              count
            })),
          }
        }
        break

      case 'channel_health':
        const healthStatus = await notificationChannels.getChannelHealth()
        
        analyticsData = {
          channels: Object.entries(healthStatus).map(([channel, healthy]) => ({
            channel,
            healthy,
            status: healthy ? 'operational' : 'degraded',
          })),
          overall: Object.values(healthStatus).every(h => h) ? 'healthy' : 'degraded',
          lastChecked: new Date().toISOString(),
        }
        break

      default:
        return errorResponse('Invalid metric type', 'INVALID_METRIC', 400)
    }

    return successResponse({
      metric: validatedQuery.metric,
      data: analyticsData,
      generatedAt: new Date().toISOString(),
    })

  } catch (error) {
    console.error('Notification analytics error:', error)
    
    if (error instanceof z.ZodError) {
      return validationErrorResponse(error)
    }
    
    return errorResponse('Failed to fetch analytics', 'ANALYTICS_ERROR', 500)
  }
}

// POST endpoint for triggering analytics refresh or custom reports
export async function POST(request: NextRequest) {
  try {
    const authResult = await validateAuth(request)
    if (!authResult.user) {
      return errorResponse('Authentication required', 'AUTH_REQUIRED', 401)
    }

    // Only admins can trigger analytics operations
    if (authResult.user.role !== 'admin') {
      return errorResponse('Admin access required', 'PERMISSION_DENIED', 403)
    }

    const body = await request.json()
    const action = body.action

    let result: any = {}

    switch (action) {
      case 'refresh_channel_health':
        const health = await notificationChannels.getChannelHealth()
        result = {
          action: 'refresh_channel_health',
          health,
          refreshedAt: new Date().toISOString(),
        }
        break

      case 'clear_queue_stats':
        // In a real implementation, this might clear old queue data
        result = {
          action: 'clear_queue_stats',
          message: 'Queue statistics cleared',
          clearedAt: new Date().toISOString(),
        }
        break

      case 'generate_report':
        const reportType = body.reportType || 'summary'
        const reportStartDate = body.startDate ? new Date(body.startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
        const reportEndDate = body.endDate ? new Date(body.endDate) : new Date()
        
        const reportAnalytics = notificationService.getNotificationAnalytics(undefined, reportStartDate, reportEndDate)
        
        result = {
          action: 'generate_report',
          reportType,
          period: {
            startDate: reportStartDate.toISOString(),
            endDate: reportEndDate.toISOString(),
          },
          report: {
            summary: {
              totalSent: reportAnalytics.totalSent,
              totalDelivered: reportAnalytics.totalDelivered,
              totalRead: reportAnalytics.totalRead,
              totalFailed: reportAnalytics.totalFailed,
            },
            deliveryRate: reportAnalytics.totalSent > 0 ? 
              (reportAnalytics.totalDelivered / reportAnalytics.totalSent) * 100 : 0,
            readRate: reportAnalytics.totalDelivered > 0 ? 
              (reportAnalytics.totalRead / reportAnalytics.totalDelivered) * 100 : 0,
            channelBreakdown: reportAnalytics.byChannel,
            typeBreakdown: reportAnalytics.byType,
          },
          generatedAt: new Date().toISOString(),
        }
        break

      default:
        return errorResponse('Invalid action', 'INVALID_ACTION', 400)
    }

    return successResponse(result)

  } catch (error) {
    console.error('Notification analytics action error:', error)
    return errorResponse('Failed to perform analytics action', 'ACTION_ERROR', 500)
  }
}
