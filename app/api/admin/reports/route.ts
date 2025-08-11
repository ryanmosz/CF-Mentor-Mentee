// Admin Reporting and Data Export API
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
import { mockMeetings } from '@/lib/mocks/meetings'
import { mockReputation } from '@/lib/mocks/reputation'
import { mockAnalytics } from '@/lib/mocks/analytics'
import { enhancedAnalytics } from '@/lib/mocks/enhanced-analytics'

// Report types
enum ReportType {
  USER_ACTIVITY = 'user_activity',
  MEETING_ANALYTICS = 'meeting_analytics',
  PLATFORM_USAGE = 'platform_usage',
  FINANCIAL_SUMMARY = 'financial_summary',
  ENGAGEMENT_TRENDS = 'engagement_trends',
  COHORT_PERFORMANCE = 'cohort_performance',
  REPUTATION_ANALYSIS = 'reputation_analysis',
  CONTENT_MODERATION = 'content_moderation',
  CUSTOM = 'custom'
}

// Export formats
enum ExportFormat {
  JSON = 'json',
  CSV = 'csv',
  XLSX = 'xlsx',
  PDF = 'pdf'
}

const reportQuerySchema = z.object({
  type: z.nativeEnum(ReportType),
  format: z.nativeEnum(ExportFormat).default(ExportFormat.JSON),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  filters: z.object({
    userRole: z.enum(['mentor', 'mentee', 'admin']).optional(),
    userStatus: z.enum(['active', 'inactive', 'suspended', 'pending']).optional(),
    meetingStatus: z.enum(['scheduled', 'completed', 'cancelled', 'no_show']).optional(),
    industry: z.string().optional(),
    company: z.string().optional(),
    tags: z.array(z.string()).optional(),
  }).optional(),
  customFields: z.array(z.string()).optional(),
  includePersonalData: z.boolean().default(false),
})

const scheduledReportSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().optional(),
  type: z.nativeEnum(ReportType),
  format: z.nativeEnum(ExportFormat),
  schedule: z.enum(['daily', 'weekly', 'monthly', 'quarterly']),
  recipients: z.array(z.string().email()),
  filters: z.object({
    userRole: z.enum(['mentor', 'mentee', 'admin']).optional(),
    userStatus: z.enum(['active', 'inactive', 'suspended', 'pending']).optional(),
    meetingStatus: z.enum(['scheduled', 'completed', 'cancelled', 'no_show']).optional(),
    industry: z.string().optional(),
    company: z.string().optional(),
    tags: z.array(z.string()).optional(),
  }).optional(),
  enabled: z.boolean().default(true),
})

// Generate comprehensive report data
function generateReportData(type: ReportType, filters: any, startDate?: Date, endDate?: Date) {
  const users = mockUsers.getAllUsers()
  const meetings = mockMeetings.getAllMeetings()

  // Apply date filters
  const filteredMeetings = meetings.filter(meeting => {
    if (startDate && meeting.scheduledStartTime < startDate) return false
    if (endDate && meeting.scheduledStartTime > endDate) return false
    return true
  })

  // Apply user filters
  const filteredUsers = users.filter(user => {
    if (filters?.userRole && user.role !== filters.userRole) return false
    if (filters?.userStatus && user.status !== filters.userStatus) return false
    if (filters?.industry && !user.industries?.includes(filters.industry)) return false
    if (filters?.company && !user.company?.includes(filters.company)) return false
    return true
  })

  switch (type) {
    case ReportType.USER_ACTIVITY:
      return {
        summary: {
          totalUsers: filteredUsers.length,
          activeUsers: filteredUsers.filter(u => u.status === 'active').length,
          newUsersInPeriod: filteredUsers.filter(u =>
          (!startDate || u.joinedAt >= startDate) &&
          (!endDate || u.joinedAt <= endDate)
          ).length,
        },
        users: filteredUsers.map(user => {
          const userMeetings = filteredMeetings.filter(m => 
            m.mentorId === user.id || m.menteeId === user.id
          )
          const reputation = mockReputation.getLatestUserMetrics(user.id)
          
          return {
            id: user.id,
            name: `${user.firstName} ${user.lastName}`,
            email: user.email,
            role: user.role,
            status: user.status,
            company: user.company,
            industry: user.industries?.[0] || 'Unknown',
            createdAt: user.joinedAt,
            lastLogin: user.lastActive,
            meetingCount: userMeetings.length,
            completedMeetings: userMeetings.filter(m => m.status === 'completed').length,
            reputationScore: reputation?.metrics.averageRating || 0,
            profileCompleteness: user.profileCompleteness,
          }
        })
      }

    case ReportType.MEETING_ANALYTICS:
      return {
        summary: {
          totalMeetings: filteredMeetings.length,
          completedMeetings: filteredMeetings.filter(m => m.status === 'completed').length,
          cancelledMeetings: filteredMeetings.filter(m => m.status === 'cancelled').length,
          noShowMeetings: filteredMeetings.filter(m => m.status === 'no-show').length,
          averageDuration: filteredMeetings
            .filter(m => m.status === 'completed' && m.actualStartTime && m.actualEndTime)
            .reduce((sum, m) => sum + ((m.actualEndTime!.getTime() - m.actualStartTime!.getTime()) / (1000 * 60) || 0), 0) / 
            Math.max(1, filteredMeetings.filter(m => m.status === 'completed').length),
          averageRating: filteredMeetings
          .filter(m => m.feedback?.menteeRating)
          .reduce((sum, m) => sum + (m.feedback?.menteeRating || 0), 0) /
          Math.max(1, filteredMeetings.filter(m => m.feedback?.menteeRating).length),
        },
        meetings: filteredMeetings.map(meeting => ({
          id: meeting.id,
          mentorId: meeting.mentorId,
          menteeId: meeting.menteeId,
          startTime: meeting.scheduledStartTime,
          endTime: meeting.scheduledEndTime,
          actualDuration: meeting.actualStartTime && meeting.actualEndTime 
            ? (meeting.actualEndTime.getTime() - meeting.actualStartTime.getTime()) / (1000 * 60)
            : null,
          status: meeting.status,
          agenda: meeting.agenda,
          mentorRating: meeting.feedback?.mentorRating,
          menteeRating: meeting.feedback?.menteeRating,
          tags: meeting.topicsDiscussed,
          createdAt: meeting.createdAt,
        })),
        trends: {
          daily: generateDailyTrends(filteredMeetings),
          weekly: generateWeeklyTrends(filteredMeetings),
        }
      }

    case ReportType.PLATFORM_USAGE:
      const kpis = mockAnalytics.getAllKPIs()
      return {
        summary: {
          totalUsers: users.length,
          activeUsers: users.filter(u => u.status === 'active').length,
          totalMeetings: meetings.length,
          platformGrowthRate: kpis.find(k => k.name === 'Platform Growth Rate')?.value || 0,
          userRetentionRate: kpis.find(k => k.name === '30-Day User Retention')?.value || 0,
        },
        kpis: kpis.map(kpi => ({
          name: kpi.name,
          value: kpi.value,
          target: kpi.target,
          unit: kpi.unit,
          trend: kpi.trend,
          changePercent: kpi.changePercent,
          category: kpi.category,
        })),
        funnel: mockAnalytics.getFunnelData(),
        segments: mockAnalytics.getAllSegments().map(segment => ({
          name: segment.name,
          size: segment.size,
          characteristics: segment.characteristics,
        })),
      }

    case ReportType.ENGAGEMENT_TRENDS:
      return {
        summary: {
          averageSessionsPerUser: filteredMeetings.length / Math.max(1, filteredUsers.length),
          averageSessionDuration: filteredMeetings
          .filter(m => m.actualStartTime && m.actualEndTime)
          .reduce((sum, m) => sum + ((m.actualEndTime!.getTime() - m.actualStartTime!.getTime()) / (1000 * 60) || 0), 0) /
          Math.max(1, filteredMeetings.filter(m => m.actualStartTime && m.actualEndTime).length),
          repeatUserRate: calculateRepeatUserRate(filteredUsers, filteredMeetings),
        },
        trends: {
          dailyEngagement: generateEngagementTrends(filteredMeetings, 'daily'),
          weeklyEngagement: generateEngagementTrends(filteredMeetings, 'weekly'),
          monthlyEngagement: generateEngagementTrends(filteredMeetings, 'monthly'),
        },
        topPerformers: getTopPerformers(filteredUsers, filteredMeetings),
      }

    case ReportType.COHORT_PERFORMANCE:
      return {
        cohorts: mockAnalytics.getAllCohorts(),
        summary: {
          totalCohorts: mockAnalytics.getAllCohorts().length,
          averageCohortSize: mockAnalytics.getAllCohorts()
            .reduce((sum, c) => sum + c.size, 0) / mockAnalytics.getAllCohorts().length,
          bestPerformingCohort: findBestPerformingCohort(),
        }
      }

    case ReportType.REPUTATION_ANALYSIS:
      const reputationData = filteredUsers.map(user => {
        const reputation = mockReputation.getLatestUserMetrics(user.id)
        return {
          userId: user.id,
          name: `${user.firstName} ${user.lastName}`,
          role: user.role,
          score: reputation?.metrics.averageRating || 0,
          totalMeetings: reputation?.metrics.meetingsCompleted || 0,
          attendanceRate: ((reputation?.metrics.meetingsCompleted || 0) / Math.max(1, reputation?.metrics.meetingsScheduled || 1)) * 100 || 0,
          averageResponseTime: reputation?.metrics.responseTime || 0,
          lastMeetingDate: new Date(),
        }
      })

      return {
        summary: {
          averageScore: reputationData.reduce((sum, r) => sum + r.score, 0) / Math.max(1, reputationData.length),
          highScoreUsers: reputationData.filter(r => r.score >= 4.5).length,
          lowScoreUsers: reputationData.filter(r => r.score < 3.0).length,
          averageResponseTime: reputationData.reduce((sum, r) => sum + r.averageResponseTime, 0) / Math.max(1, reputationData.length),
        },
        users: reputationData,
        distribution: generateReputationDistribution(reputationData),
      }

    default:
      return { error: 'Unsupported report type' }
  }
}

// Helper functions
function generateDailyTrends(meetings: unknown[]) {
  const trends: Record<string, number> = {}
  meetings.forEach((meeting: any) => {
    const date = meeting.scheduledStartTime.toISOString().split('T')[0]
    trends[date] = (trends[date] || 0) + 1
  })
  return Object.entries(trends).map(([date, count]) => ({ date, count }))
}

function generateWeeklyTrends(meetings: unknown[]) {
  const trends: Record<string, number> = {}
  meetings.forEach(meeting => {
    if (meeting && typeof meeting === 'object' && 'startTime' in meeting) {
      const week = getWeekStart((meeting as any).startTime).toISOString().split('T')[0]
      trends[week] = (trends[week] || 0) + 1
    }
  })
  return Object.entries(trends).map(([week, count]) => ({ week, count }))
}

function generateEngagementTrends(_meetings: unknown[], _period: 'daily' | 'weekly' | 'monthly') {
  // Implementation for engagement trends based on period
  return []
}

function calculateRepeatUserRate(users: unknown[], meetings: unknown[]) {
  const userMeetingCounts = users.map(user => {
    if (user && typeof user === 'object' && 'id' in user) {
      return meetings.filter(m => 
        m && typeof m === 'object' && 'mentorId' in m && 'menteeId' in m &&
        ((m as any).mentorId === (user as any).id || (m as any).menteeId === (user as any).id)
      ).length
    }
    return 0
  })
  return userMeetingCounts.filter(count => count > 1).length / Math.max(1, users.length)
}

function getTopPerformers(users: unknown[], meetings: unknown[]) {
  return users
    .filter(user => user && typeof user === 'object' && 'id' in user)
    .map(user => {
      const userMeetings = meetings.filter(m => 
        m && typeof m === 'object' && 'mentorId' in m && 'menteeId' in m &&
        ((m as any).mentorId === (user as any).id || (m as any).menteeId === (user as any).id)
      )
      const reputation = enhancedAnalytics.getReputationScore((user as any).id)
      return {
        ...(user as any),
        meetingCount: userMeetings.length,
        reputationScore: reputation?.overallScore || 0,
      }
    })
    .sort((a, b) => (b as any).reputationScore - (a as any).reputationScore)
    .slice(0, 10)
}

function findBestPerformingCohort() {
  const cohorts = mockAnalytics.getAllCohorts()
  return cohorts.reduce((best, current) => {
    const currentRetention = current.retention[current.retention.length - 1]?.retentionRate || 0
    const bestRetention = best.retention[best.retention.length - 1]?.retentionRate || 0
    return currentRetention > bestRetention ? current : best
  })
}

function generateReputationDistribution(reputationData: unknown[]) {
  const ranges = [
    { min: 0, max: 2, label: '0-2' },
    { min: 2, max: 4, label: '2-4' },
    { min: 4, max: 6, label: '4-6' },
    { min: 6, max: 8, label: '6-8' },
    { min: 8, max: 10, label: '8-10' },
  ]
  
  return ranges.map(range => ({
    range: range.label,
    count: reputationData.filter(r => 
      r && typeof r === 'object' && 'overallScore' in r &&
      (r as any).overallScore >= range.min && (r as any).overallScore < range.max
    ).length
  }))
}

function getWeekStart(date: Date): Date {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day
  return new Date(d.setDate(diff))
}

// Convert data to CSV format
function convertToCSV(data: any, type: ReportType): string {
  if (type === ReportType.USER_ACTIVITY && data.users) {
    const headers = ['ID', 'Name', 'Email', 'Role', 'Status', 'Company', 'Industry', 'Created At', 'Last Login', 'Meeting Count', 'Completed Meetings', 'Reputation Score', 'Profile Completeness'].join(',')
    const rows = data.users.map((user: any) => [
      user.id,
      user.name,
      user.email,
      user.role,
      user.status,
      user.company || '',
      user.industry || '',
      user.createdAt.toISOString(),
      user.lastLogin?.toISOString() || '',
      user.meetingCount,
      user.completedMeetings,
      user.reputationScore,
      user.profileCompleteness
    ].join(','))
    return [headers, ...rows].join('\n')
  }
  
  if (type === ReportType.MEETING_ANALYTICS && data.meetings) {
    const headers = ['ID', 'Mentor ID', 'Mentee ID', 'Start Time', 'End Time', 'Duration', 'Status', 'Agenda', 'Mentor Rating', 'Mentee Rating', 'Created At'].join(',')
    const rows = data.meetings.map((meeting: any) => [
      meeting.id,
      meeting.mentorId,
      meeting.menteeId,
      meeting.startTime.toISOString(),
      meeting.endTime.toISOString(),
      meeting.actualDuration || '',
      meeting.status,
      (meeting.agenda || '').replace(/,/g, ';'),
      meeting.mentorRating || '',
      meeting.menteeRating || '',
      meeting.createdAt.toISOString()
    ].join(','))
    return [headers, ...rows].join('\n')
  }

  // Fallback: convert to JSON then to simple CSV
  return JSON.stringify(data, null, 2)
}

export async function GET(request: NextRequest) {
  try {
    const { user, response } = await requireAdmin(request)
    if (response) return response

    const { searchParams } = new URL(request.url)
    const query = reportQuerySchema.parse({
      type: searchParams.get('type'),
      format: searchParams.get('format'),
      startDate: searchParams.get('startDate'),
      endDate: searchParams.get('endDate'),
      filters: searchParams.get('filters') ? JSON.parse(searchParams.get('filters')!) : undefined,
      customFields: searchParams.get('customFields') ? JSON.parse(searchParams.get('customFields')!) : undefined,
      includePersonalData: searchParams.get('includePersonalData'),
    })

    // Generate report data
    const reportData = generateReportData(query.type, query.filters, query.startDate, query.endDate)

    // Log report generation (security-sensitive for data export)
    await logAuditEvent({
      user,
      action: AuditAction.DATA_EXPORT,
      resource: AuditResource.ANALYTICS,
      details: {
        reportType: query.type,
        format: query.format,
        filters: query.filters,
        includePersonalData: query.includePersonalData,
        dateRange: {
          startDate: query.startDate,
          endDate: query.endDate,
        },
      },
      metadata: {
        securitySensitive: true,
        requiresReview: query.includePersonalData,
        dataExport: true,
      },
    })

    // Handle different export formats
    if (query.format === ExportFormat.CSV) {
      const csvContent = convertToCSV(reportData, query.type)
      return new Response(csvContent, {
        status: 200,
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="${query.type}-report-${new Date().toISOString().split('T')[0]}.csv"`,
        },
      })
    }

    return successResponse({
      reportData,
      metadata: {
        type: query.type,
        format: query.format,
        generatedAt: new Date().toISOString(),
        filters: query.filters,
        dateRange: {
          startDate: query.startDate,
          endDate: query.endDate,
        },
      },
      message: 'Report generated successfully'
    })

  } catch (error) {
    console.error('Report generation error:', error)
    
    if (error instanceof z.ZodError) {
      return validationErrorResponse(error)
    }
    
    return errorResponse(error)
  }
}

// Schedule automated reports
export async function POST(request: NextRequest) {
  try {
    const { user, response } = await requireAdmin(request)
    if (response) return response

    const body = await parseRequestBody(request, scheduledReportSchema)

    // In production, this would save to database and set up cron job
    const scheduledReport = {
      id: `scheduled-${Date.now()}`,
      ...body,
      createdBy: user.id,
      createdAt: new Date(),
      lastRun: null,
      nextRun: calculateNextRun(body.schedule),
    }

    await logAuditEvent({
      user,
      action: AuditAction.ADMIN_CONFIG_UPDATE,
      resource: AuditResource.SYSTEM,
      details: {
        action: 'schedule_report',
        reportName: body.name,
        reportType: body.type,
        schedule: body.schedule,
        recipients: body.recipients,
      },
    })

    return successResponse({
      scheduledReport,
      message: 'Report scheduled successfully'
    })

  } catch (error) {
    console.error('Report scheduling error:', error)
    
    if (error instanceof z.ZodError) {
      return validationErrorResponse(error)
    }
    
    return errorResponse(error)
  }
}

function calculateNextRun(schedule: string): Date {
  const now = new Date()
  switch (schedule) {
    case 'daily':
      return new Date(now.getTime() + 24 * 60 * 60 * 1000)
    case 'weekly':
      return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
    case 'monthly':
      return new Date(now.getFullYear(), now.getMonth() + 1, now.getDate())
    case 'quarterly':
      return new Date(now.getFullYear(), now.getMonth() + 3, now.getDate())
    default:
      return new Date(now.getTime() + 24 * 60 * 60 * 1000)
  }
}
