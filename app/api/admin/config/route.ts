// Admin Platform Configuration API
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

// Platform configuration schema
const configSchema = z.object({
  matching: z.object({
    maxMatchesPerRequest: z.number().int().min(1).max(50).default(10),
    matchingCooldownHours: z.number().int().min(1).max(168).default(24),
    autoAcceptAfterHours: z.number().int().min(24).max(720).default(72),
    tagWeightMultiplier: z.number().min(0.1).max(5).default(1.5),
    reputationWeightMultiplier: z.number().min(0.1).max(5).default(1.2),
  }).optional(),
  booking: z.object({
    maxBookingsPerDay: z.number().int().min(1).max(20).default(5),
    maxBookingsPerWeek: z.number().int().min(5).max(50).default(20),
    cancellationDeadlineHours: z.number().int().min(1).max(168).default(24),
    rescheduleDeadlineHours: z.number().int().min(1).max(72).default(4),
    defaultMeetingDurationMinutes: z.number().int().min(15).max(240).default(60),
    bufferTimeMinutes: z.number().int().min(0).max(60).default(15),
  }).optional(),
  reputation: z.object({
    attendanceWeight: z.number().min(0).max(1).default(0.4),
    responseTimeWeight: z.number().min(0).max(1).default(0.3),
    engagementWeight: z.number().min(0).max(1).default(0.3),
    minMeetingsForScore: z.number().int().min(1).max(20).default(3),
    scoreUpdateIntervalHours: z.number().int().min(1).max(168).default(24),
  }).optional(),
  notifications: z.object({
    emailEnabled: z.boolean().default(true),
    smsEnabled: z.boolean().default(false),
    pushEnabled: z.boolean().default(true),
    reminderHours: z.array(z.number().int().min(1).max(168)).default([24, 2]),
    digestFrequency: z.enum(['daily', 'weekly', 'never']).default('weekly'),
  }).optional(),
  security: z.object({
    sessionTimeoutMinutes: z.number().int().min(30).max(480).default(120),
    maxFailedLogins: z.number().int().min(3).max(20).default(5),
    passwordMinLength: z.number().int().min(8).max(128).default(12),
    requireMFA: z.boolean().default(false),
    auditLogRetentionDays: z.number().int().min(30).max(2555).default(365),
  }).optional(),
  features: z.object({
    aiMatchingEnabled: z.boolean().default(true),
    videoCallsEnabled: z.boolean().default(true),
    groupSessionsEnabled: z.boolean().default(false),
    mentorApplicationsEnabled: z.boolean().default(true),
    publicProfilesEnabled: z.boolean().default(true),
    analyticsEnabled: z.boolean().default(true),
  }).optional(),
})

// Mock configuration storage (in production, this would be in database)
let platformConfig = {
  matching: {
    maxMatchesPerRequest: 10,
    matchingCooldownHours: 24,
    autoAcceptAfterHours: 72,
    tagWeightMultiplier: 1.5,
    reputationWeightMultiplier: 1.2,
  },
  booking: {
    maxBookingsPerDay: 5,
    maxBookingsPerWeek: 20,
    cancellationDeadlineHours: 24,
    rescheduleDeadlineHours: 4,
    defaultMeetingDurationMinutes: 60,
    bufferTimeMinutes: 15,
  },
  reputation: {
    attendanceWeight: 0.4,
    responseTimeWeight: 0.3,
    engagementWeight: 0.3,
    minMeetingsForScore: 3,
    scoreUpdateIntervalHours: 24,
  },
  notifications: {
    emailEnabled: true,
    smsEnabled: false,
    pushEnabled: true,
    reminderHours: [24, 2],
    digestFrequency: 'weekly' as const,
  },
  security: {
    sessionTimeoutMinutes: 120,
    maxFailedLogins: 5,
    passwordMinLength: 12,
    requireMFA: false,
    auditLogRetentionDays: 365,
  },
  features: {
    aiMatchingEnabled: true,
    videoCallsEnabled: true,
    groupSessionsEnabled: false,
    mentorApplicationsEnabled: true,
    publicProfilesEnabled: true,
    analyticsEnabled: true,
  },
  lastUpdated: new Date(),
  version: '1.0.0',
}

export async function GET(request: NextRequest) {
  try {
    const { user, response } = await requireAdmin(request)
    if (response) return response

    const { searchParams } = new URL(request.url)
    const section = searchParams.get('section')

    let data: typeof platformConfig | Partial<typeof platformConfig> = platformConfig

    if (section && section in platformConfig) {
      data = {
        [section]: platformConfig[section as keyof typeof platformConfig],
        lastUpdated: platformConfig.lastUpdated,
        version: platformConfig.version,
      }
    }

    await logAuditEvent({
      user,
      action: AuditAction.ADMIN_CONFIG_VIEW,
      resource: AuditResource.SYSTEM,
      details: {
        section: section || 'all',
      },
    })

    return successResponse({
      config: data,
      metadata: {
        configVersion: platformConfig.version,
        lastUpdated: platformConfig.lastUpdated,
        sections: Object.keys(platformConfig).filter(k => !['lastUpdated', 'version'].includes(k)),
      },
      message: 'Configuration retrieved successfully'
    })

  } catch (error) {
    console.error('Configuration retrieval error:', error)
    return errorResponse(error)
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { user, response } = await requireAdmin(request)
    if (response) return response

    const body = await parseRequestBody(request, configSchema)

    const previousConfig = { ...platformConfig }

    // Update configuration sections
    if (body.matching) {
      platformConfig.matching = { ...platformConfig.matching, ...body.matching }
    }
    if (body.booking) {
      platformConfig.booking = { ...platformConfig.booking, ...body.booking }
    }
    if (body.reputation) {
      platformConfig.reputation = { ...platformConfig.reputation, ...body.reputation }
    }
    if (body.notifications) {
      Object.assign(platformConfig.notifications, body.notifications)
    }
    if (body.security) {
      platformConfig.security = { ...platformConfig.security, ...body.security }
    }
    if (body.features) {
      platformConfig.features = { ...platformConfig.features, ...body.features }
    }

    // Update metadata
    platformConfig.lastUpdated = new Date()
    const [major, minor, patch] = platformConfig.version.split('.').map(Number)
    platformConfig.version = `${major}.${minor}.${patch + 1}`

    // Log configuration update (security-sensitive)
    await logAuditEvent({
      user,
      action: AuditAction.ADMIN_CONFIG_UPDATE,
      resource: AuditResource.SYSTEM,
      details: {
        updatedSections: Object.keys(body),
        previousConfig: Object.keys(body).reduce((acc, key) => {
          (acc as Record<string, unknown>)[key] = previousConfig[key as keyof typeof previousConfig]
          return acc
        }, {} as Record<string, unknown>),
        newConfig: body,
      },
      metadata: {
        securitySensitive: true,
        requiresReview: true,
        configVersion: platformConfig.version,
      },
    })

    return successResponse({
      config: platformConfig,
      changes: Object.keys(body),
      message: 'Configuration updated successfully'
    })

  } catch (error) {
    console.error('Configuration update error:', error)
    
    if (error instanceof z.ZodError) {
      return validationErrorResponse(error)
    }
    
    return errorResponse(error)
  }
}

// Reset configuration to defaults
export async function POST(request: NextRequest) {
  try {
    const { user, response } = await requireAdmin(request)
    if (response) return response

    const body = await parseRequestBody(request, z.object({
      section: z.enum(['matching', 'booking', 'reputation', 'notifications', 'security', 'features', 'all']),
      confirm: z.boolean(),
    }))

    if (!body.confirm) {
      return errorResponse(new Error('Configuration reset requires confirmation'), 'INVALID_REQUEST', 400)
    }

    const previousConfig = { ...platformConfig }

    if (body.section === 'all') {
      // Reset all configuration to defaults
      const _defaultConfig = configSchema.parse({})
      platformConfig = {
        matching: {
          maxMatchesPerRequest: 10,
          matchingCooldownHours: 24,
          autoAcceptAfterHours: 72,
          tagWeightMultiplier: 1.5,
          reputationWeightMultiplier: 1.2,
        },
        booking: {
          maxBookingsPerDay: 5,
          maxBookingsPerWeek: 20,
          cancellationDeadlineHours: 24,
          rescheduleDeadlineHours: 4,
          defaultMeetingDurationMinutes: 60,
          bufferTimeMinutes: 15,
        },
        reputation: {
          attendanceWeight: 0.4,
          responseTimeWeight: 0.3,
          engagementWeight: 0.3,
          minMeetingsForScore: 3,
          scoreUpdateIntervalHours: 24,
        },
        notifications: {
          emailEnabled: true,
          smsEnabled: false,
          pushEnabled: true,
          reminderHours: [24, 2],
          digestFrequency: 'weekly' as const,
        },
        security: {
          sessionTimeoutMinutes: 120,
          maxFailedLogins: 5,
          passwordMinLength: 12,
          requireMFA: false,
          auditLogRetentionDays: 365,
        },
        features: {
          aiMatchingEnabled: true,
          videoCallsEnabled: true,
          groupSessionsEnabled: false,
          mentorApplicationsEnabled: true,
          publicProfilesEnabled: true,
          analyticsEnabled: true,
        },
        lastUpdated: new Date(),
        version: '1.0.0',
      }
    } else {
      // Reset specific section
      const defaultSection = configSchema.parse({})[body.section]
      if (defaultSection) {
        ;(platformConfig as Record<string, unknown>)[body.section] = defaultSection
      }
      platformConfig.lastUpdated = new Date()
    }

    // Log configuration reset (critical security event)
    await logAuditEvent({
      user,
      action: AuditAction.ADMIN_CONFIG_RESET,
      resource: AuditResource.SYSTEM,
      details: {
        section: body.section,
        previousConfig,
        resetTimestamp: new Date().toISOString(),
      },
      metadata: {
        securitySensitive: true,
        requiresReview: true,
        criticalAction: true,
      },
    })

    return successResponse({
      config: platformConfig,
      resetSection: body.section,
      message: `Configuration ${body.section} reset to defaults successfully`
    })

  } catch (error) {
    console.error('Configuration reset error:', error)
    
    if (error instanceof z.ZodError) {
      return validationErrorResponse(error)
    }
    
    return errorResponse(error)
  }
}
