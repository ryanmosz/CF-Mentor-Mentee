// Reputation API - Main reputation endpoints
import { NextRequest } from 'next/server'
import { reputationEngine, ReputationFactor } from '@/lib/reputation/engine'
import { validateAuth } from '@/lib/auth/helpers'
import { hasPermission, Permission } from '@/lib/auth/rbac'
import { logAuditEvent, AuditAction, AuditResource } from '@/lib/auth/audit'
import { successResponse, errorResponse } from '@/lib/utils/responses'
import { z } from 'zod'

const reputationUpdateSchema = z.object({
  userId: z.string(),
  factor: z.nativeEnum(ReputationFactor),
  value: z.number().min(0).max(1),
  weight: z.number().min(0).max(1).default(1),
  metadata: z.record(z.any()).optional()
})

// GET /api/reputation - Get user reputation data
export async function GET(request: NextRequest) {
  try {
    const { user, error: authError } = await validateAuth(request)
    if (authError || !user) {
      return errorResponse(new Error('Unauthorized'), 'UNAUTHORIZED', 401)
    }

    if (!hasPermission(user, Permission.READ_REPUTATION)) {
      return errorResponse(new Error('Insufficient permissions'), 'FORBIDDEN', 403)
    }

    const url = new URL(request.url)
    const userId = url.searchParams.get('userId') || user.id

    // Check if user can view other users' reputation
    if (userId !== user.id && !hasPermission(user, Permission.READ_ALL_REPUTATION)) {
      return errorResponse(new Error('Insufficient permissions'), 'FORBIDDEN', 403)
    }

    const reputation = reputationEngine.calculateUserReputation(userId)

    await logAuditEvent({
      user,
      action: AuditAction.PROFILE_VIEW,
      resource: AuditResource.REPUTATION,
      resourceId: userId,
      details: { viewedUserId: userId }
    })

    const response = {
      reputation,
      timestamp: new Date().toISOString()
    }

    return successResponse(response)

  } catch (error) {
    console.error('Reputation API error:', error)
    return errorResponse(error, 'INTERNAL_ERROR', 500)
  }
}

// POST /api/reputation - Update user reputation
export async function POST(request: NextRequest) {
  try {
    const { user, error: authError } = await validateAuth(request)
    if (authError || !user) {
      return errorResponse(new Error('Unauthorized'), 'UNAUTHORIZED', 401)
    }

    if (!hasPermission(user, Permission.WRITE_REPUTATION)) {
      return errorResponse(new Error('Insufficient permissions'), 'FORBIDDEN', 403)
    }

    const body = await request.json()
    const updateData = reputationUpdateSchema.parse(body)

    const result = reputationEngine.calculateUserReputation(updateData.userId)

    await logAuditEvent({
      user,
      action: AuditAction.REPUTATION_UPDATE,
      resource: AuditResource.REPUTATION,
      resourceId: updateData.userId,
      details: updateData
    })

    return successResponse({
      success: true,
      reputation: result,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Reputation update error:', error)
    return errorResponse(error, 'INTERNAL_ERROR', 500)
  }
}

// PUT /api/reputation - Bulk reputation updates (admin only)
export async function PUT(request: NextRequest) {
  try {
    const { user, error: authError } = await validateAuth(request)
    if (authError || !user) {
      return errorResponse(new Error('Unauthorized'), 'UNAUTHORIZED', 401)
    }

    if (!hasPermission(user, Permission.READ_ALL_REPUTATION)) {
      return errorResponse(new Error('Admin access required'), 'FORBIDDEN', 403)
    }

    const body = await request.json()
    const updates = z.array(reputationUpdateSchema).parse(body)

    const results = []
    for (const update of updates) {
      try {
        const result = reputationEngine.calculateUserReputation(update.userId)
        results.push({ userId: update.userId, success: true, reputation: result })
      } catch (error) {
        results.push({ userId: update.userId, success: false, error: error instanceof Error ? error.message : 'Unknown error' })
      }
    }

    await logAuditEvent({
      user,
      action: AuditAction.BULK_OPERATION,
      resource: AuditResource.REPUTATION,
      details: { updateCount: updates.length, results }
    })

    return successResponse({
      results,
      summary: {
        total: updates.length,
        successful: results.filter(r => r.success).length,
        failed: results.filter(r => !r.success).length
      },
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Bulk reputation update error:', error)
    return errorResponse(error, 'INTERNAL_ERROR', 500)
  }
}
