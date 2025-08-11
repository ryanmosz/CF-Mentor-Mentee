// Admin User Management API with Bulk Operations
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
import { enhancedAnalytics } from '@/lib/mocks/enhanced-analytics'

// User query schema
const userQuerySchema = z.object({
  role: z.enum(['mentor', 'mentee', 'admin']).optional(),
  status: z.enum(['active', 'inactive', 'pending']).optional(),
  company: z.string().optional(),
  industry: z.string().optional(),
  search: z.string().optional(),
  sortBy: z.enum(['createdAt', 'lastLogin', 'reputation', 'meetingCount']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

// Bulk action schema
const bulkActionSchema = z.object({
  userIds: z.array(z.string()).min(1).max(100),
  action: z.enum(['suspend', 'activate', 'delete', 'promote', 'demote', 'notify']),
  reason: z.string().optional(),
  notificationMessage: z.string().optional(),
})

// User update schema
const userUpdateSchema = z.object({
  role: z.enum(['mentor', 'mentee', 'admin']).optional(),
  status: z.enum(['active', 'inactive', 'pending']).optional(),
  tags: z.array(z.string()).optional(),
  notes: z.string().optional(),
  metadata: z.record(z.any()).optional(),
})

export async function GET(request: NextRequest) {
  try {
    // Require admin authentication
    const { user, response } = await requireAdmin(request)
    if (response) return response

    const { searchParams } = new URL(request.url)
    const query = userQuerySchema.parse({
      role: searchParams.get('role'),
      status: searchParams.get('status'),
      company: searchParams.get('company'),
      industry: searchParams.get('industry'),
      search: searchParams.get('search'),
      sortBy: searchParams.get('sortBy'),
      sortOrder: searchParams.get('sortOrder'),
      page: searchParams.get('page'),
      limit: searchParams.get('limit'),
    })

    // Get users with filtering
    let users = mockUsers.getAllUsers()

    // Apply filters
    if (query.role) {
      users = users.filter(u => u.role === query.role)
    }
    if (query.status) {
      users = users.filter(u => u.status === query.status)
    }
    if (query.company) {
      users = users.filter(u => u.company?.toLowerCase().includes(query.company!.toLowerCase()))
    }
    if (query.industry) {
      users = users.filter(u => u.industries?.some(ind => ind.toLowerCase().includes(query.industry!.toLowerCase())))
    }
    if (query.search) {
      const searchTerm = query.search.toLowerCase()
      users = users.filter(u => 
        u.firstName.toLowerCase().includes(searchTerm) ||
        u.lastName.toLowerCase().includes(searchTerm) ||
        u.email.toLowerCase().includes(searchTerm) ||
        u.title?.toLowerCase().includes(searchTerm) ||
        u.company?.toLowerCase().includes(searchTerm)
      )
    }

    // Add reputation and meeting data
    const enrichedUsers = users.map(user => {
      const reputation = enhancedAnalytics.getReputationScore(user.id)
      return {
        ...user,
        reputation: reputation?.overallScore || 0,
        meetingCount: reputation?.components?.meetingsCompleted || 0,
        lastMeeting: reputation?.lastCalculated,
        responseTime: reputation?.components?.responseTimeHours,
      }
    })

    // Sort users
    enrichedUsers.sort((a, b) => {
      let aVal: any, bVal: any
      
      switch (query.sortBy) {
        case 'reputation':
          aVal = a.reputation
          bVal = b.reputation
          break
        case 'meetingCount':
          aVal = a.meetingCount
          bVal = b.meetingCount
          break
        case 'lastLogin':
          aVal = a.lastMeeting?.getTime() || 0
          bVal = b.lastMeeting?.getTime() || 0
          break
        case 'createdAt':
        default:
          aVal = a.joinedAt.getTime()
          bVal = b.joinedAt.getTime()
          break
      }
      
      const comparison = aVal < bVal ? -1 : aVal > bVal ? 1 : 0
      return query.sortOrder === 'desc' ? -comparison : comparison
    })

    // Pagination
    const total = enrichedUsers.length
    const totalPages = Math.ceil(total / query.limit)
    const startIndex = (query.page - 1) * query.limit
    const paginatedUsers = enrichedUsers.slice(startIndex, startIndex + query.limit)

    // Generate user analytics
    const analytics = {
      totalUsers: total,
      byRole: {
        mentors: users.filter(u => u.role === 'mentor').length,
        mentees: users.filter(u => u.role === 'mentee').length,
        admins: users.filter(u => u.role === 'admin').length,
      },
      byStatus: {
        active: users.filter(u => u.status === 'active').length,
        inactive: users.filter(u => u.status === 'inactive').length,
        pending: users.filter(u => u.status === 'pending').length,
      },
      engagement: {
        highEngagement: enrichedUsers.filter(u => u.meetingCount > 10).length,
        mediumEngagement: enrichedUsers.filter(u => u.meetingCount >= 3 && u.meetingCount <= 10).length,
        lowEngagement: enrichedUsers.filter(u => u.meetingCount < 3).length,
      }
    }

    // Log admin user access
    await logAuditEvent({
      user,
      action: AuditAction.ADMIN_USER_VIEW,
      resource: AuditResource.USER,
      details: {
        filters: query,
        resultCount: paginatedUsers.length,
      },
    })

    return successResponse({
      users: paginatedUsers,
      analytics,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages,
      },
      message: 'Users retrieved successfully'
    })

  } catch (error) {
    console.error('Admin user retrieval error:', error)
    
    if (error instanceof z.ZodError) {
      return validationErrorResponse(error)
    }
    
    return errorResponse(error)
  }
}

// Bulk user operations
export async function POST(request: NextRequest) {
  try {
    const { user, response } = await requireAdmin(request)
    if (response) return response

    const body = await parseRequestBody(request, bulkActionSchema)

    const results = []
    const errors = []

    for (const userId of body.userIds) {
      try {
        const targetUser = mockUsers.getUserById(userId)
        if (!targetUser) {
          errors.push({ userId, error: 'User not found' })
          continue
        }

        let updated = false
        
        switch (body.action) {
          case 'suspend':
            if (targetUser.status !== 'inactive') {
              targetUser.status = 'inactive'
              // Note: User metadata would be tracked separately in a production system
              updated = true
            }
            break
            
          case 'activate':
            if (targetUser.status !== 'active') {
              targetUser.status = 'active'
              // Note: User metadata would be tracked separately in a production system
              updated = true
            }
            break
            
          case 'delete':
            // In real implementation, this would soft delete
            targetUser.status = 'inactive'
            // Note: User metadata would be tracked separately in a production system
            updated = true
            break
            
          case 'promote':
            if (targetUser.role === 'mentee') {
              targetUser.role = 'mentor'
              updated = true
            }
            break
            
          case 'demote':
            if (targetUser.role === 'mentor') {
              targetUser.role = 'mentee'
              updated = true
            }
            break
            
          case 'notify':
            // In real implementation, would send notification
            // Note: Notification metadata would be tracked separately in a production system
            updated = true
            break
        }

        if (updated) {
          results.push({ userId, status: 'success', action: body.action })
        } else {
          results.push({ userId, status: 'no-change', action: body.action })
        }

      } catch (error) {
        errors.push({ userId, error: (error as Error).message })
      }
    }

    // Log bulk action
    await logAuditEvent({
      user,
      action: AuditAction.ADMIN_BULK_ACTION,
      resource: AuditResource.USER,
      details: {
        action: body.action,
        userIds: body.userIds,
        reason: body.reason,
        successCount: results.filter(r => r.status === 'success').length,
        errorCount: errors.length,
      },
      metadata: {
        requiresReview: ['suspend', 'delete'].includes(body.action),
        securitySensitive: true,
      },
    })

    return successResponse({
      results,
      errors,
      summary: {
        total: body.userIds.length,
        successful: results.filter(r => r.status === 'success').length,
        noChange: results.filter(r => r.status === 'no-change').length,
        failed: errors.length,
      },
      message: `Bulk ${body.action} operation completed`
    })

  } catch (error) {
    console.error('Bulk user operation error:', error)
    
    if (error instanceof z.ZodError) {
      return validationErrorResponse(error)
    }
    
    return errorResponse(error)
  }
}

// Update individual user
export async function PATCH(request: NextRequest) {
  try {
    const { user, response } = await requireAdmin(request)
    if (response) return response

    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('id')
    
    if (!userId) {
      return errorResponse(new Error('User ID is required'))
    }

    const body = await parseRequestBody(request, userUpdateSchema)

    const targetUser = mockUsers.getUserById(userId)
    if (!targetUser) {
      return errorResponse(new Error('User not found'))
    }

    const originalData = { ...targetUser }

    // Apply updates
    if (body.role) targetUser.role = body.role
    if (body.status) targetUser.status = body.status
    // Note: In production, user tags, notes and metadata would be stored separately

    // Log user update
    await logAuditEvent({
      user,
      action: AuditAction.ADMIN_UPDATE,
      resource: AuditResource.USER,
      resourceId: userId,
      details: {
        originalData: {
          role: originalData.role,
          status: originalData.status,
        },
        updatedData: body,
      },
    })

    return successResponse({
      user: targetUser,
      message: 'User updated successfully'
    })

  } catch (error) {
    console.error('User update error:', error)
    
    if (error instanceof z.ZodError) {
      return validationErrorResponse(error)
    }
    
    return errorResponse(error)
  }
}
