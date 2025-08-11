// Profile Management API - List and Create Profiles
import { NextRequest } from 'next/server'
import { 
  profileSearchSchema, 
  createProfileSchema,
  convertMockUserToProfile,
  searchProfiles,
  calculateProfileCompleteness,
  generateTagSuggestions
} from '@/lib/profile'
import { mockUsers } from '@/lib/mocks/users'
import { validateAuth } from '@/lib/auth/helpers'
import { successResponse, errorResponse } from '@/lib/utils/responses'

export async function GET(request: NextRequest) {
  try {
    // Validate authentication
    const authResult = await validateAuth(request)
    if (!authResult.user) {
      return errorResponse('Authentication required', 'AUTH_REQUIRED', 401)
    }

    const { searchParams } = new URL(request.url)
    
    // Parse and validate search parameters
    const searchQuery = {
      query: searchParams.get('query') || undefined,
      role: searchParams.get('role') || undefined,
      industries: searchParams.get('industries')?.split(',') || undefined,
      technologies: searchParams.get('technologies')?.split(',') || undefined,
      expertiseAreas: searchParams.get('expertiseAreas')?.split(',') || undefined,
      stage: searchParams.get('stage') || undefined,
      location: searchParams.get('location') || undefined,
      minExperience: searchParams.get('minExperience') ? parseInt(searchParams.get('minExperience')!) : undefined,
      maxExperience: searchParams.get('maxExperience') ? parseInt(searchParams.get('maxExperience')!) : undefined,
      isAvailable: searchParams.get('isAvailable') ? searchParams.get('isAvailable') === 'true' : undefined,
      page: parseInt(searchParams.get('page') || '1'),
      limit: parseInt(searchParams.get('limit') || '20'),
      sortBy: searchParams.get('sortBy') || 'lastActive',
      sortOrder: searchParams.get('sortOrder') || 'desc'
    }

    // Validate search parameters
    const validatedParams = profileSearchSchema.parse(searchQuery)

    // Get all users and convert to profile format
    const allUsers = mockUsers.getAllUsers()
    const allProfiles = allUsers.map(convertMockUserToProfile)

    // Apply search and filters
    const filteredProfiles = searchProfiles(allProfiles, validatedParams)

    // Apply sorting
    filteredProfiles.sort((a, b) => {
      const multiplier = validatedParams.sortOrder === 'desc' ? -1 : 1
      
      switch (validatedParams.sortBy) {
        case 'profileCompleteness':
          return (a.profileCompleteness - b.profileCompleteness) * multiplier
        case 'yearsExperience':
          return ((a.yearsExperience || 0) - (b.yearsExperience || 0)) * multiplier
        case 'joinedAt':
          // Mock joined date based on user creation
          return multiplier // Simplified for mock
        case 'lastActive':
        default:
          return multiplier // Simplified for mock
      }
    })

    // Apply pagination
    const startIndex = (validatedParams.page - 1) * validatedParams.limit
    const endIndex = startIndex + validatedParams.limit
    const paginatedProfiles = filteredProfiles.slice(startIndex, endIndex)

    // Remove sensitive data based on requester permissions
    const sanitizedProfiles = paginatedProfiles.map(profile => {
      // Hide email and other sensitive info unless admin or own profile
      if (authResult.user?.role !== 'admin' && authResult.user?.id !== profile.userId) {
        return {
          ...profile,
          email: undefined,
          aiEmbedding: undefined
        }
      }
      return profile
    })

    return successResponse({
      profiles: sanitizedProfiles,
      pagination: {
        page: validatedParams.page,
        limit: validatedParams.limit,
        total: filteredProfiles.length,
        totalPages: Math.ceil(filteredProfiles.length / validatedParams.limit)
      }
    })

  } catch (error) {
    console.error('Profile search error:', error)
    
    if (error instanceof Error && error.message.includes('validation')) {
      return errorResponse('Invalid search parameters', 'VALIDATION_ERROR', 400)
    }
    
    return errorResponse('Failed to search profiles', 'SEARCH_ERROR', 500)
  }
}

export async function POST(request: NextRequest) {
  try {
    // Validate authentication
    const authResult = await validateAuth(request)
    if (!authResult.user) {
      return errorResponse('Authentication required', 'AUTH_REQUIRED', 401)
    }

    // Only admin can create profiles for other users
    if (authResult.user?.role !== 'admin') {
      return errorResponse('Insufficient permissions', 'PERMISSION_DENIED', 403)
    }

    const body = await request.json()
    
    // Validate profile data
    const validatedProfile = createProfileSchema.parse(body)

    // Check if user already has a profile
    const existingUser = mockUsers.getUserById(validatedProfile.userId)
    if (existingUser) {
      return errorResponse('Profile already exists for this user', 'PROFILE_EXISTS', 409)
    }

    // Calculate profile completeness
    const profileCompleteness = calculateProfileCompleteness(validatedProfile)
    
    // Generate AI tag suggestions
    const tagSuggestions = generateTagSuggestions(validatedProfile)

    // Create profile with calculated fields
    const newProfile = {
      ...validatedProfile,
      id: `profile-${Date.now()}-${Math.random().toString(36).substring(2)}`,
      profileCompleteness,
      aiEmbedding: null // Would be generated by AI service in production
    }

    // In a real implementation, save to database here
    // For now, we'll return the created profile

    return successResponse({
      profile: newProfile,
      tagSuggestions,
      message: 'Profile created successfully'
    }, 201)

  } catch (error) {
    console.error('Profile creation error:', error)
    
    if (error instanceof Error && error.message.includes('validation')) {
      return errorResponse('Invalid profile data', 'VALIDATION_ERROR', 400)
    }
    
    return errorResponse('Failed to create profile', 'CREATION_ERROR', 500)
  }
}
