import { NextRequest } from 'next/server'
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
} from '@/lib/utils/responses'
import { parseRequestBody } from '@/lib/utils/responses'
import { validateAirtableUser } from '@/lib/auth/helpers'
import { emailSchema } from '@/lib/utils/validation'
import { z } from 'zod'

const validateUserSchema = z.object({
  email: emailSchema,
})

export async function POST(request: NextRequest) {
  try {
    const body = await parseRequestBody(request, validateUserSchema)

    // Mock Airtable user validation
    const user = await validateAirtableUser(body.email)

    if (!user) {
      return successResponse({
        valid: false,
        message:
          'Email not found in our member database. Please contact Capital Factory to get access.',
      })
    }

    if (user.status !== 'active') {
      return successResponse({
        valid: false,
        message:
          'Your account is pending approval. Please check back later or contact support.',
      })
    }

    return successResponse({
      valid: true,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        company: user.company,
        profileComplete: user.profileCompleteness > 80,
      },
      message: 'User validated successfully',
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return validationErrorResponse(error)
    }
    return errorResponse(error)
  }
}

export async function GET(request: NextRequest) {
  // Return validation status for current session
  const authHeader = request.headers.get('authorization')

  if (!authHeader) {
    return successResponse({
      authenticated: false,
      message: 'No authentication token provided',
    })
  }

  try {
    const { validateAuth } = await import('@/lib/auth/helpers')
    const authResult = await validateAuth(request)

    if (!authResult.user) {
      return successResponse({
        authenticated: false,
        message: authResult.error || 'Invalid authentication token',
      })
    }

    return successResponse({
      authenticated: true,
      user: authResult.user,
      message: 'Authentication valid',
    })
  } catch (error) {
    return errorResponse(error)
  }
}
