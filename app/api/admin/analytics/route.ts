// Admin Analytics API - KPI, Cohort, Funnel, and Segment Analysis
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
import { mockAnalytics } from '@/lib/mocks/analytics'

// Analytics query schema
const analyticsQuerySchema = z.object({
  type: z.enum(['kpis', 'cohorts', 'funnel', 'segments', 'overview']).default('overview'),
  category: z.enum(['engagement', 'growth', 'satisfaction', 'retention', 'quality']).optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  format: z.enum(['json', 'csv']).default('json'),
})

export async function GET(request: NextRequest) {
  try {
    // Require admin authentication
    const { user, response } = await requireAdmin(request)
    if (response) return response

    const { searchParams } = new URL(request.url)
    const query = analyticsQuerySchema.parse({
      type: searchParams.get('type'),
      category: searchParams.get('category'),
      startDate: searchParams.get('startDate'),
      endDate: searchParams.get('endDate'),
      limit: searchParams.get('limit'),
      format: searchParams.get('format'),
    })

    let data: Record<string, unknown> = {}

    switch (query.type) {
      case 'kpis':
        if (query.category) {
          data.kpis = mockAnalytics.getKPIsByCategory(query.category)
        } else {
          data.kpis = mockAnalytics.getAllKPIs()
        }
        data.topPerforming = mockAnalytics.getTopPerformingKPIs(5)
        data.underperforming = mockAnalytics.getUnderperformingKPIs(5)
        break

      case 'cohorts':
        data.cohorts = mockAnalytics.getAllCohorts()
        break

      case 'funnel':
        data.funnel = mockAnalytics.getFunnelData()
        data.bottlenecks = mockAnalytics.getConversionBottlenecks()
        break

      case 'segments':
        data.segments = mockAnalytics.getAllSegments()
        data.growing = mockAnalytics.getGrowingSegments()
        data.atRisk = mockAnalytics.getAtRiskSegments()
        break

      case 'overview':
      default:
        // Comprehensive overview for admin dashboard
        data = {
          kpis: {
            summary: mockAnalytics.getAllKPIs().slice(0, 8),
            topPerforming: mockAnalytics.getTopPerformingKPIs(3),
            underperforming: mockAnalytics.getUnderperformingKPIs(3),
          },
          funnel: {
            stages: mockAnalytics.getFunnelData(),
            bottlenecks: mockAnalytics.getConversionBottlenecks().slice(0, 3),
          },
          segments: {
            growing: mockAnalytics.getGrowingSegments().slice(0, 3),
            atRisk: mockAnalytics.getAtRiskSegments().slice(0, 3),
          },
          cohorts: mockAnalytics.getAllCohorts().slice(0, 4),
        }
        break
    }

    // Log admin analytics access
    await logAuditEvent({
      user,
      action: AuditAction.ADMIN_ANALYTICS_VIEW,
      resource: AuditResource.ANALYTICS,
      details: {
        type: query.type,
        category: query.category,
        filters: {
          startDate: query.startDate,
          endDate: query.endDate,
        },
      },
    })

    // Handle CSV export
    if (query.format === 'csv' && query.type === 'kpis') {
      const kpis = query.category 
        ? mockAnalytics.getKPIsByCategory(query.category)
        : mockAnalytics.getAllKPIs()
      
      const csvHeaders = [
        'Name',
        'Value',
        'Target',
        'Unit',
        'Trend',
        'Change %',
        'Period',
        'Category',
        'Last Updated'
      ].join(',')

      const csvRows = kpis.map(kpi => [
        kpi.name,
        kpi.value,
        kpi.target,
        kpi.unit,
        kpi.trend,
        kpi.changePercent,
        kpi.period,
        kpi.category,
        kpi.lastUpdated.toISOString()
      ].join(','))

      const csvContent = [csvHeaders, ...csvRows].join('\n')

      return new Response(csvContent, {
        status: 200,
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="kpis-${new Date().toISOString().split('T')[0]}.csv"`,
        },
      })
    }

    return successResponse({
      ...data,
      meta: {
        type: query.type,
        generatedAt: new Date().toISOString(),
        filters: query,
      },
      message: 'Analytics data retrieved successfully'
    })

  } catch (error) {
    console.error('Admin analytics error:', error)
    
    if (error instanceof z.ZodError) {
      return validationErrorResponse(error)
    }
    
    return errorResponse(error)
  }
}

// Update KPI value (for testing/simulation)
export async function PATCH(request: NextRequest) {
  try {
    const { user, response } = await requireAdmin(request)
    if (response) return response

    const body = await parseRequestBody(request, z.object({
      kpiId: z.string(),
      value: z.number(),
    }))

    const updatedKPI = mockAnalytics.updateKPI(body.kpiId, body.value)
    
    if (!updatedKPI) {
      return errorResponse(new Error('KPI not found'), 'NOT_FOUND', 404)
    }

    // Log KPI update
    await logAuditEvent({
      user,
      action: AuditAction.ADMIN_UPDATE,
      resource: AuditResource.ANALYTICS,
      resourceId: body.kpiId,
      details: {
        action: 'kpi_update',
        oldValue: updatedKPI.history[updatedKPI.history.length - 2]?.value,
        newValue: body.value,
        kpiName: updatedKPI.name,
      },
    })

    return successResponse({
      kpi: updatedKPI,
      message: 'KPI updated successfully'
    })

  } catch (error) {
    console.error('KPI update error:', error)
    
    if (error instanceof z.ZodError) {
      return validationErrorResponse(error)
    }
    
    return errorResponse(error)
  }
}
