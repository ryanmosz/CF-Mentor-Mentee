// Admin Audit Log API with comprehensive RBAC
import { NextRequest } from 'next/server'
import { z } from 'zod'
import { 
  requireAdmin,
  getAuditLogs,
  getAuditStats,
  logAuditEvent,
  AuditAction,
  AuditResource
} from '@/lib/auth'
import { successResponse, errorResponse, validationErrorResponse } from '@/lib/utils/responses'
import { parseRequestBody } from '@/lib/utils/responses'

// Audit log query schema
const auditQuerySchema = z.object({
  userId: z.string().optional(),
  action: z.nativeEnum(AuditAction).optional(),
  resource: z.nativeEnum(AuditResource).optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  success: z.coerce.boolean().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
})

// Audit stats query schema
const auditStatsSchema = z.object({
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  userId: z.string().optional(),
})

export async function GET(request: NextRequest) {
  try {
    // Require admin authentication and audit log permission
    const { user, response } = await requireAdmin(request)
    if (response) return response

    const { searchParams } = new URL(request.url)
    const statsOnly = searchParams.get('stats') === 'true'

    if (statsOnly) {
      // Get audit statistics
      const statsQuery = auditStatsSchema.parse({
        startDate: searchParams.get('startDate'),
        endDate: searchParams.get('endDate'),
        userId: searchParams.get('userId'),
      })

      const stats = await getAuditStats(statsQuery)

      // Log admin action
      await logAuditEvent({
        user,
        action: AuditAction.ADMIN_ANALYTICS_VIEW,
        resource: AuditResource.ANALYTICS,
        details: {
          type: 'audit_stats',
          query: statsQuery,
        },
      })

      return successResponse({
        stats,
        message: 'Audit statistics retrieved successfully'
      })
    } else {
      // Get audit logs with filtering
      const auditQuery = auditQuerySchema.parse({
        userId: searchParams.get('userId'),
        action: searchParams.get('action'),
        resource: searchParams.get('resource'),
        startDate: searchParams.get('startDate'),
        endDate: searchParams.get('endDate'),
        success: searchParams.get('success'),
        page: searchParams.get('page'),
        limit: searchParams.get('limit'),
      })

      const result = await getAuditLogs(auditQuery)

      // Log admin action
      await logAuditEvent({
        user,
        action: AuditAction.AUDIT_LOGS,
        resource: AuditResource.SYSTEM,
        details: {
          query: auditQuery,
          resultCount: result.logs.length,
        },
      })

      return successResponse({
        logs: result.logs,
        pagination: {
          page: result.page,
          limit: auditQuery.limit,
          total: result.total,
          totalPages: result.totalPages,
        },
        message: 'Audit logs retrieved successfully'
      })
    }

  } catch (error) {
    console.error('Audit log retrieval error:', error)
    
    if (error instanceof z.ZodError) {
      return validationErrorResponse(error)
    }
    
    return errorResponse(error)
  }
}

// Export audit data (CSV or JSON)
export async function POST(request: NextRequest) {
  try {
    // Require admin authentication
    const { user, response } = await requireAdmin(request)
    if (response) return response

    const body = await parseRequestBody(request, z.object({
      format: z.enum(['json', 'csv']).default('json'),
      filters: auditQuerySchema.optional(),
    }))

    const filters = body.filters || {}
    const result = await getAuditLogs({
      ...filters,
      page: 1,
      limit: 10000, // Export large dataset
    })

    // Log data export action (security-sensitive)
    await logAuditEvent({
      user,
      action: AuditAction.DATA_EXPORT,
      resource: AuditResource.SYSTEM,
      details: {
        exportType: 'audit_logs',
        format: body.format,
        filters,
        recordCount: result.logs.length,
      },
      metadata: {
        securitySensitive: true,
        requiresReview: true,
      },
    })

    if (body.format === 'csv') {
      // Convert to CSV format
      const csvHeaders = [
        'ID',
        'Timestamp',
        'User ID',
        'User Email',
        'User Role',
        'Action',
        'Resource',
        'Resource ID',
        'Success',
        'IP Address',
        'Error Message'
      ].join(',')

      const csvRows = result.logs.map(log => [
        log.id,
        log.timestamp.toISOString(),
        log.userId,
        log.userEmail,
        log.userRole,
        log.action,
        log.resource,
        log.resourceId || '',
        log.success.toString(),
        log.ipAddress || '',
        (log.errorMessage || '').replace(/,/g, ';') // Escape commas
      ].join(','))

      const csvContent = [csvHeaders, ...csvRows].join('\n')

      return new Response(csvContent, {
        status: 200,
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="audit-logs-${new Date().toISOString().split('T')[0]}.csv"`,
        },
      })
    } else {
      // Return JSON format
      return successResponse({
        logs: result.logs,
        exportInfo: {
          format: 'json',
          generatedAt: new Date().toISOString(),
          totalRecords: result.logs.length,
          filters,
        },
        message: 'Audit logs exported successfully'
      })
    }

  } catch (error) {
    console.error('Audit log export error:', error)
    
    if (error instanceof z.ZodError) {
      return validationErrorResponse(error)
    }
    
    return errorResponse(error)
  }
}
