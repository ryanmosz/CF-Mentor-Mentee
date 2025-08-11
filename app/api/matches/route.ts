// AI-Powered Matching Engine API
import { NextRequest } from 'next/server'
import { z } from 'zod'
import { authenticateRequest, extractUserId } from '@/lib/auth/helpers'
import { mockUsers } from '@/lib/mocks/users'
import { aiMatchingEngine } from '@/lib/ai/matching-engine'
import { successResponse, errorResponse, validationErrorResponse } from '@/lib/utils/responses'

const MatchRequestSchema = z.object({
  userId: z.string().optional(),
  preferences: z.object({
    tags: z.array(z.string()).optional(),
    industries: z.array(z.string()).optional(),
    stages: z.array(z.string()).optional(),
    geographicPreference: z.enum(['local', 'national', 'any']).optional(),
    maxDistance: z.number().min(0).max(500).optional()
  }).optional(),
  limit: z.number().min(1).max(50).default(10),
  includeExplanation: z.boolean().default(false)
})

const MatchAcceptSchema = z.object({
  status: z.enum(['interested', 'connected', 'declined'])
})

export async function POST(request: NextRequest) {
  try {
    // Authenticate request
    const authResult = await authenticateRequest(request)
    if (!authResult.success) {
      return errorResponse(new Error('Authentication required'), 'AUTH_REQUIRED', 401)
    }

    const userId = extractUserId(request) || authResult.user!.id
    const user = mockUsers.getUserById(userId)
    
    if (!user || user.status !== 'active') {
      return errorResponse(new Error('User not found or inactive'), 'USER_NOT_FOUND', 404)
    }

    // Validate request body
    try {
      const body = await request.json()
      const validatedData = MatchRequestSchema.parse(body)
      const { preferences = {}, limit, includeExplanation } = validatedData

      // Generate AI-powered matches
      const matches = await aiMatchingEngine.findMatches(userId, {
        ...preferences,
        limit,
        includeExplanation
      })

      // Store matches for later retrieval
      await aiMatchingEngine.storeMatches(userId, matches)

      return successResponse({
        matches,
        meta: {
          pagination: {
            page: 1,
            limit,
            total: matches.length,
            totalPages: 1
          }
        }
      })
    } catch (validationError) {
      if (validationError instanceof z.ZodError) {
        return validationErrorResponse(validationError)
      }
      throw validationError
    }

  } catch (error) {
    console.error('Match generation error:', error)
    return errorResponse(error, 'INTERNAL_ERROR', 500)
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const authResult = await authenticateRequest(request)
    if (!authResult.success) {
      return errorResponse(new Error('Authentication required'), 'AUTH_REQUIRED', 401)
    }

    const userId = extractUserId(request) || authResult.user!.id
    const { searchParams } = new URL(request.url)
    const matchId = searchParams.get('id')

    if (!matchId) {
      return errorResponse(new Error('Match ID required'), 'VALIDATION_ERROR', 400)
    }

    try {
      const body = await request.json()
      const validatedData = MatchAcceptSchema.parse(body)
      const { status } = validatedData

      // Update match status
      const updatedMatch = await aiMatchingEngine.updateMatchStatus(matchId, userId, status)
      
      if (!updatedMatch) {
        return errorResponse(new Error('Match not found'), 'MATCH_NOT_FOUND', 404)
      }

      return successResponse(updatedMatch)
    } catch (validationError) {
      if (validationError instanceof z.ZodError) {
        return validationErrorResponse(validationError)
      }
      throw validationError
    }

  } catch (error) {
    console.error('Match update error:', error)
    return errorResponse(error, 'INTERNAL_ERROR', 500)
  }
}

export async function GET(request: NextRequest) {
  try {
    const authResult = await authenticateRequest(request)
    if (!authResult.success) {
      return errorResponse(new Error('Authentication required'), 'AUTH_REQUIRED', 401)
    }

    const userId = extractUserId(request) || authResult.user!.id
    const { searchParams } = new URL(request.url)
    
    const status = searchParams.get('status') || 'all'
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')

    // Get user's existing matches
    const matches = await aiMatchingEngine.getUserMatches(userId, {
      status: status === 'all' ? undefined : status,
      page,
      limit
    })

    return successResponse({
      matches: matches.data,
      meta: {
        pagination: matches.pagination
      }
    })

  } catch (error) {
    console.error('Get matches error:', error)
    return errorResponse(error, 'INTERNAL_ERROR', 500)
  }
}
