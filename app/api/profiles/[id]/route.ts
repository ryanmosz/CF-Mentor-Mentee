// Profile Management API - Individual Profile CRUD
import { NextRequest } from 'next/server'
import { 
  updateProfileSchema,
  convertMockUserToProfile,
  calculateProfileCompleteness,
  generateTagSuggestions,
  calculateEngagementScore,
  calculateProfileAnalytics
} from '@/lib/profile'
import { mockUsers } from '@/lib/mocks/users'
import { mockProfiles } from '@/lib/mocks/profiles'
import { validateAuth } from '@/lib/auth/helpers'
import { successResponse, errorResponse } from '@/lib/utils/responses'

interface RouteParams {
  params: { id: string }
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    // Validate authentication
    const authResult = await validateAuth(request)
    if (!authResult.user) {
      return errorResponse('Authentication required', 'AUTH_REQUIRED', 401)
    }

    const profileId = params.id

    // Get user profile from mock data
    const mockUser = mockUsers.getUserById(profileId)
    if (!mockUser) {
      return errorResponse('Profile not found', 'PROFILE_NOT_FOUND', 404)
    }

    // Convert to profile format
    const profile = convertMockUserToProfile(mockUser)

    // Get additional profile data
    const linkedInProfile = mockProfiles.getLinkedInProfile(profileId)
    const companyProfile = mockUser.company ? mockProfiles.getCompanyProfile(mockUser.company) : null
    const reputationScore = mockProfiles.getReputationScore(profileId)

    // Check permissions for sensitive data
    const isOwnProfile = authResult.user?.id === profileId
    const isAdmin = authResult.user?.role === 'admin'

    if (!isOwnProfile && !isAdmin) {
      // Remove sensitive information for non-owners
      delete (profile as any).email
      delete (profile as any).aiEmbedding
    }

    // Calculate engagement score
    const analytics = calculateProfileAnalytics(profileId, 'month')
    const engagementScore = calculateEngagementScore(profile, analytics)

    // Generate fresh tag suggestions for the profile owner or admin
    const tagSuggestions = (isOwnProfile || isAdmin) ? generateTagSuggestions(profile) : []

    return successResponse({
      profile,
      linkedInProfile,
      companyProfile,
      reputationScore,
      engagementScore,
      tagSuggestions: tagSuggestions.slice(0, 5), // Top 5 suggestions
      analytics: isOwnProfile || isAdmin ? analytics : null
    })

  } catch (error) {
    console.error('Profile fetch error:', error)
    return errorResponse('Failed to fetch profile', 'FETCH_ERROR', 500)
  }
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    // Validate authentication
    const authResult = await validateAuth(request)
    if (!authResult.user) {
      return errorResponse('Authentication required', 'AUTH_REQUIRED', 401)
    }

    const profileId = params.id

    // Check permissions
    const isOwnProfile = authResult.user?.id === profileId
    const isAdmin = authResult.user?.role === 'admin'

    if (!isOwnProfile && !isAdmin) {
      return errorResponse('Insufficient permissions', 'PERMISSION_DENIED', 403)
    }

    // Get existing profile
    const existingUser = mockUsers.getUserById(profileId)
    if (!existingUser) {
      return errorResponse('Profile not found', 'PROFILE_NOT_FOUND', 404)
    }

    const body = await request.json()
    
    // Validate update data
    const updateData = updateProfileSchema.parse({ ...body, id: profileId })

    // Convert existing user to profile format
    const existingProfile = convertMockUserToProfile(existingUser)

    // Merge updates with existing data
    const updatedProfile = {
      ...existingProfile,
      ...updateData,
      id: profileId // Ensure ID cannot be changed
    }

    // Recalculate profile completeness
    updatedProfile.profileCompleteness = calculateProfileCompleteness(updatedProfile)

    // Generate updated tag suggestions if profile content changed
    const contentChanged = body.bio || body.title || body.company || body.industries || body.technologies
    const tagSuggestions = contentChanged ? generateTagSuggestions(updatedProfile) : []

    // In a real implementation, save to database here
    // For now, we'll return the updated profile

    return successResponse({
      profile: updatedProfile,
      tagSuggestions: tagSuggestions.slice(0, 5),
      message: 'Profile updated successfully'
    })

  } catch (error) {
    console.error('Profile update error:', error)
    
    if (error instanceof Error && error.message.includes('validation')) {
      return errorResponse('Invalid update data', 'VALIDATION_ERROR', 400)
    }
    
    return errorResponse('Failed to update profile', 'UPDATE_ERROR', 500)
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    // Validate authentication
    const authResult = await validateAuth(request)
    if (!authResult.user) {
      return errorResponse('Authentication required', 'AUTH_REQUIRED', 401)
    }

    const profileId = params.id

    // Only admin or profile owner can delete
    const isOwnProfile = authResult.user?.id === profileId
    const isAdmin = authResult.user?.role === 'admin'

    if (!isOwnProfile && !isAdmin) {
      return errorResponse('Insufficient permissions', 'PERMISSION_DENIED', 403)
    }

    // Check if profile exists
    const existingUser = mockUsers.getUserById(profileId)
    if (!existingUser) {
      return errorResponse('Profile not found', 'PROFILE_NOT_FOUND', 404)
    }

    // In a real implementation, perform soft delete or data cleanup
    // - Mark profile as deleted
    // - Cancel active bookings
    // - Notify connected users
    // - Archive data for compliance

    return successResponse({
      message: 'Profile deleted successfully',
      profileId
    })

  } catch (error) {
    console.error('Profile deletion error:', error)
    return errorResponse('Failed to delete profile', 'DELETION_ERROR', 500)
  }
}
