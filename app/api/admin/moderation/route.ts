// Admin Content Moderation API
import { NextRequest } from 'next/server'
import { z } from 'zod'
import { 
  requireAdmin,
  logAuditEvent,
  AuditAction,
  AuditResource
} from '@/lib/auth'
import { successResponse, errorResponse, validationErrorResponse } from '@/lib/utils/responses'
import { parseRequestBody } from '@/lib/utils/responses'
import { mockUsers } from '@/lib/mocks/users'
import { generateId } from '@/lib/mocks/utils'

// Content types that can be moderated
enum ContentType {
  PROFILE = 'profile',
  MESSAGE = 'message',
  REVIEW = 'review',
  COMMENT = 'comment',
  BIO = 'bio',
  EXPERIENCE = 'experience'
}

// Moderation status
enum ModerationStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  FLAGGED = 'flagged',
  UNDER_REVIEW = 'under_review'
}

// Moderation reason
enum ModerationReason {
  SPAM = 'spam',
  INAPPROPRIATE = 'inappropriate',
  HARASSMENT = 'harassment',
  MISINFORMATION = 'misinformation',
  COPYRIGHT = 'copyright',
  PRIVACY = 'privacy',
  SAFETY = 'safety',
  TERMS_VIOLATION = 'terms_violation',
  OTHER = 'other'
}

interface ModerationItem {
  id: string
  contentType: ContentType
  contentId: string
  userId: string
  content: string
  status: ModerationStatus
  reason?: ModerationReason
  moderatorId?: string
  moderatorNotes?: string
  flaggedAt: Date
  reviewedAt?: Date
  reportedBy?: string[]
  severity: 'low' | 'medium' | 'high' | 'critical'
  autoFlagged: boolean
  metadata: Record<string, unknown>
}

// Mock moderation queue
const moderationQueue: ModerationItem[] = [
  {
    id: generateId('mod'),
    contentType: ContentType.PROFILE,
    contentId: 'profile-001',
    userId: '550e8400-e29b-41d4-a716-446655440001',
    content: 'Expert in blockchain and cryptocurrency investments. Contact me for exclusive deals!',
    status: ModerationStatus.FLAGGED,
    reason: ModerationReason.SPAM,
    flaggedAt: new Date('2024-12-15T10:30:00Z'),
    reportedBy: ['550e8400-e29b-41d4-a716-446655440004'],
    severity: 'medium',
    autoFlagged: true,
    metadata: {
      aiConfidence: 0.87,
      keywords: ['exclusive deals', 'contact me'],
    }
  },
  {
    id: generateId('mod'),
    contentType: ContentType.MESSAGE,
    contentId: 'msg-002',
    userId: '550e8400-e29b-41d4-a716-446655440002',
    content: 'Your mentoring session was terrible. You clearly don\'t know what you\'re talking about.',
    status: ModerationStatus.PENDING,
    reason: ModerationReason.HARASSMENT,
    flaggedAt: new Date('2024-12-14T15:45:00Z'),
    reportedBy: ['550e8400-e29b-41d4-a716-446655440001'],
    severity: 'high',
    autoFlagged: false,
    metadata: {
      sessionId: 'session-123',
      context: 'post_session_feedback',
    }
  },
  {
    id: generateId('mod'),
    contentType: ContentType.BIO,
    contentId: 'bio-003',
    userId: '550e8400-e29b-41d4-a716-446655440003',
    content: 'Former CEO of Apple and Google. Founded Microsoft with Bill Gates.',
    status: ModerationStatus.UNDER_REVIEW,
    reason: ModerationReason.MISINFORMATION,
    flaggedAt: new Date('2024-12-13T09:15:00Z'),
    severity: 'high',
    autoFlagged: true,
    metadata: {
      aiConfidence: 0.95,
      factCheckFlags: ['impossible_career_timeline', 'false_company_claims'],
    }
  }
]

const moderationQuerySchema = z.object({
  status: z.nativeEnum(ModerationStatus).optional(),
  contentType: z.nativeEnum(ContentType).optional(),
  severity: z.enum(['low', 'medium', 'high', 'critical']).optional(),
  autoFlagged: z.coerce.boolean().optional(),
  userId: z.string().optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

const moderationActionSchema = z.object({
  itemIds: z.array(z.string()).min(1),
  action: z.enum(['approve', 'reject', 'escalate', 'request_changes']),
  reason: z.string().optional(),
  notes: z.string().optional(),
  notifyUser: z.boolean().default(true),
})

export async function GET(request: NextRequest) {
  try {
    const { user, response } = await requireAdmin(request)
    if (response) return response

    const { searchParams } = new URL(request.url)
    const query = moderationQuerySchema.parse({
      status: searchParams.get('status'),
      contentType: searchParams.get('contentType'),
      severity: searchParams.get('severity'),
      autoFlagged: searchParams.get('autoFlagged'),
      userId: searchParams.get('userId'),
      startDate: searchParams.get('startDate'),
      endDate: searchParams.get('endDate'),
      page: searchParams.get('page'),
      limit: searchParams.get('limit'),
    })

    // Filter moderation items
    let items = [...moderationQueue]

    if (query.status) {
      items = items.filter(item => item.status === query.status)
    }
    if (query.contentType) {
      items = items.filter(item => item.contentType === query.contentType)
    }
    if (query.severity) {
      items = items.filter(item => item.severity === query.severity)
    }
    if (query.autoFlagged !== undefined) {
      items = items.filter(item => item.autoFlagged === query.autoFlagged)
    }
    if (query.userId) {
      items = items.filter(item => item.userId === query.userId)
    }
    if (query.startDate) {
      items = items.filter(item => item.flaggedAt >= query.startDate!)
    }
    if (query.endDate) {
      items = items.filter(item => item.flaggedAt <= query.endDate!)
    }

    // Sort by flagged date (newest first)
    items.sort((a, b) => b.flaggedAt.getTime() - a.flaggedAt.getTime())

    // Pagination
    const total = items.length
    const totalPages = Math.ceil(total / query.limit)
    const startIndex = (query.page - 1) * query.limit
    const paginatedItems = items.slice(startIndex, startIndex + query.limit)

    // Enrich with user data
    const enrichedItems = paginatedItems.map(item => {
      const user = mockUsers.getUserById(item.userId)
      const moderator = item.moderatorId ? mockUsers.getUserById(item.moderatorId) : null
      
      return {
        ...item,
        user: user ? {
          id: user.id,
          name: `${user.firstName} ${user.lastName}`,
          email: user.email,
          role: user.role,
        } : null,
        moderator: moderator ? {
          id: moderator.id,
          name: `${moderator.firstName} ${moderator.lastName}`,
          email: moderator.email,
        } : null,
      }
    })

    // Generate moderation statistics
    const stats = {
      total: moderationQueue.length,
      byStatus: {
        pending: moderationQueue.filter(i => i.status === ModerationStatus.PENDING).length,
        approved: moderationQueue.filter(i => i.status === ModerationStatus.APPROVED).length,
        rejected: moderationQueue.filter(i => i.status === ModerationStatus.REJECTED).length,
        flagged: moderationQueue.filter(i => i.status === ModerationStatus.FLAGGED).length,
        underReview: moderationQueue.filter(i => i.status === ModerationStatus.UNDER_REVIEW).length,
      },
      bySeverity: {
        low: moderationQueue.filter(i => i.severity === 'low').length,
        medium: moderationQueue.filter(i => i.severity === 'medium').length,
        high: moderationQueue.filter(i => i.severity === 'high').length,
        critical: moderationQueue.filter(i => i.severity === 'critical').length,
      },
      autoVsManual: {
        autoFlagged: moderationQueue.filter(i => i.autoFlagged).length,
        manuallyReported: moderationQueue.filter(i => !i.autoFlagged).length,
      }
    }

    await logAuditEvent({
      user,
      action: AuditAction.ADMIN_MODERATION_VIEW,
      resource: AuditResource.CONTENT,
      details: {
        filters: query,
        resultCount: paginatedItems.length,
      },
    })

    return successResponse({
      items: enrichedItems,
      stats,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages,
      },
      message: 'Moderation queue retrieved successfully'
    })

  } catch (error) {
    console.error('Moderation queue error:', error)
    
    if (error instanceof z.ZodError) {
      return validationErrorResponse(error)
    }
    
    return errorResponse(error)
  }
}

export async function POST(request: NextRequest) {
  try {
    const { user, response } = await requireAdmin(request)
    if (response) return response

    const body = await parseRequestBody(request, moderationActionSchema)

    const results = []
    const errors = []

    for (const itemId of body.itemIds) {
      try {
        const item = moderationQueue.find(i => i.id === itemId)
        if (!item) {
          errors.push({ itemId, error: 'Moderation item not found' })
          continue
        }

        const previousStatus = item.status

        switch (body.action) {
          case 'approve':
            item.status = ModerationStatus.APPROVED
            item.moderatorId = user.id
            item.moderatorNotes = body.notes
            item.reviewedAt = new Date()
            break

          case 'reject':
            item.status = ModerationStatus.REJECTED
            item.moderatorId = user.id
            item.moderatorNotes = body.notes
            item.reviewedAt = new Date()
            // In real implementation, would take action on content (hide, delete, etc.)
            break

          case 'escalate':
            item.status = ModerationStatus.UNDER_REVIEW
            item.severity = 'critical'
            item.moderatorId = user.id
            item.moderatorNotes = body.notes || 'Escalated for senior review'
            break

          case 'request_changes':
            item.status = ModerationStatus.PENDING
            item.moderatorId = user.id
            item.moderatorNotes = body.notes
            // In real implementation, would notify user of required changes
            break
        }

        results.push({
          itemId,
          status: 'success',
          action: body.action,
          previousStatus,
          newStatus: item.status,
        })

        // Log individual moderation action
        await logAuditEvent({
          user,
          action: AuditAction.ADMIN_MODERATION_ACTION,
          resource: AuditResource.CONTENT,
          resourceId: itemId,
          details: {
            action: body.action,
            contentType: item.contentType,
            contentId: item.contentId,
            userId: item.userId,
            previousStatus,
            newStatus: item.status,
            reason: body.reason,
            notes: body.notes,
          },
          metadata: {
            securitySensitive: ['reject', 'escalate'].includes(body.action),
            contentModeration: true,
          },
        })

      } catch (error) {
        errors.push({ itemId, error: (error as Error).message })
      }
    }

    return successResponse({
      results,
      errors,
      summary: {
        total: body.itemIds.length,
        successful: results.length,
        failed: errors.length,
      },
      message: `Moderation ${body.action} action completed`
    })

  } catch (error) {
    console.error('Moderation action error:', error)
    
    if (error instanceof z.ZodError) {
      return validationErrorResponse(error)
    }
    
    return errorResponse(error)
  }
}

// Report new content for moderation
export async function PUT(request: NextRequest) {
  try {
    const { user, response } = await requireAdmin(request)
    if (response) return response

    const body = await parseRequestBody(request, z.object({
      contentType: z.nativeEnum(ContentType),
      contentId: z.string(),
      userId: z.string(),
      content: z.string(),
      reason: z.nativeEnum(ModerationReason),
      severity: z.enum(['low', 'medium', 'high', 'critical']).default('medium'),
      notes: z.string().optional(),
    }))

    const newModerationItem: ModerationItem = {
      id: generateId('mod'),
      contentType: body.contentType,
      contentId: body.contentId,
      userId: body.userId,
      content: body.content,
      status: ModerationStatus.PENDING,
      reason: body.reason,
      flaggedAt: new Date(),
      reportedBy: [user.id],
      severity: body.severity || 'medium',
      autoFlagged: false,
      metadata: {
        reportedByAdmin: true,
        adminNotes: body.notes,
      }
    }

    moderationQueue.push(newModerationItem)

    await logAuditEvent({
      user,
      action: AuditAction.ADMIN_CONTENT_FLAG,
      resource: AuditResource.CONTENT,
      resourceId: body.contentId,
      details: {
        contentType: body.contentType,
        userId: body.userId,
        reason: body.reason,
        severity: body.severity,
        notes: body.notes,
      },
    })

    return successResponse({
      moderationItem: newModerationItem,
      message: 'Content flagged for moderation successfully'
    })

  } catch (error) {
    console.error('Content flagging error:', error)
    
    if (error instanceof z.ZodError) {
      return validationErrorResponse(error)
    }
    
    return errorResponse(error)
  }
}
