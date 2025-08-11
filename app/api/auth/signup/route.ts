import { NextRequest } from 'next/server'
import { validateAirtableUser } from '@/lib/auth/helpers'
import { successResponse, errorResponse } from '@/lib/utils/responses'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate request data (excluding confirmPassword and terms for API)
    const signupData = {
      firstName: body.firstName,
      lastName: body.lastName,
      email: body.email,
      password: body.password,
      role: body.role,
    }

    // Basic validation for required fields
    if (!signupData.firstName || !signupData.lastName || !signupData.email || !signupData.password || !signupData.role) {
      return errorResponse(
        new Error('All fields are required'),
        'VALIDATION_ERROR',
        400
      )
    }

    // For development, use mock data
    if (process.env.USE_MOCK_DATA === 'true') {
      // Check if user already exists
      const existingUser = await validateAirtableUser(signupData.email)
      
      if (existingUser) {
        return errorResponse(
          new Error('An account with this email already exists'),
          'USER_EXISTS',
          409
        )
      }

      // Create mock user
      const newUserId = `user-${Date.now()}`
      const token = `mock-token-${newUserId}-${Date.now()}`

      const newUser = {
        id: newUserId,
        email: signupData.email,
        firstName: signupData.firstName,
        lastName: signupData.lastName,
        role: signupData.role as 'mentor' | 'mentee' | 'admin',
      }

      return successResponse({
        user: newUser,
        token,
      })
    }

    // TODO: Implement actual signup with Supabase
    // 1. Validate email exists in Airtable (done via /api/auth/validate)
    // 2. Create user in Supabase Auth
    // 3. Store additional profile data in database
    // 4. Generate JWT token
    // 5. Send welcome email
    // 6. Return user data and token

    return errorResponse(
      new Error('Signup not yet implemented - use mock data'),
      'NOT_IMPLEMENTED',
      501
    )
  } catch (error) {
    console.error('Signup error:', error)
    return errorResponse(error, 'INTERNAL_ERROR', 500)
  }
}
