import { NextRequest } from 'next/server'
import { loginSchema } from '@/lib/auth/schemas'
import { validateAirtableUser } from '@/lib/auth/helpers'
import { successResponse, errorResponse, validationErrorResponse } from '@/lib/utils/responses'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate request data
    const validation = loginSchema.safeParse(body)
    if (!validation.success) {
      return validationErrorResponse(validation.error)
    }

    const { email } = validation.data

    // For development, use mock authentication
    if (process.env.USE_MOCK_DATA === 'true') {
      const mockUser = await validateAirtableUser(email)
      
      if (!mockUser) {
        return errorResponse(
          new Error('Invalid email or password'),
          'INVALID_CREDENTIALS',
          401
        )
      }

      // Generate mock token
      const token = `mock-token-${mockUser.id}-${Date.now()}`

      return successResponse({
        user: {
          id: mockUser.id,
          email: mockUser.email,
          firstName: mockUser.firstName,
          lastName: mockUser.lastName,
          role: mockUser.role,
        },
        token,
      })
    }

    // TODO: Implement actual authentication with Supabase
    // 1. Validate user exists in Airtable
    // 2. Check password with Supabase Auth
    // 3. Generate JWT token
    // 4. Return user data and token

    return errorResponse(
      new Error('Authentication not yet implemented - use mock data'),
      'NOT_IMPLEMENTED',
      501
    )
  } catch (error) {
    console.error('Login error:', error)
    return errorResponse(error, 'INTERNAL_ERROR', 500)
  }
}
