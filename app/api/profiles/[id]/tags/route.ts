// Profile Tags Management API
import { NextRequest } from 'next/server'
import { 
  createProfileTagSchema,
  generateTagSuggestions,
  convertMockUserToProfile
} from '@/lib/profile'
import { mockUsers } from '@/lib/mocks/users'
import { validateAuth } from '@/lib/auth/helpers'
import { successResponse, errorResponse } from '@/lib/utils/responses'

interface RouteParams {
  params: { id: string }
}

// Mock tag storage (in production, this would be in database)
const profileTags = new Map<string, Array<any>>()

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    // Validate authentication
    const authResult = await validateAuth(request)
    if (!authResult.user) {
      return errorResponse('Authentication required', 'AUTH_REQUIRED', 401)
    }

    const profileId = params.id
    const { searchParams } = new URL(request.url)

    // Get existing profile
    const existingUser = mockUsers.getUserById(profileId)
    if (!existingUser) {
      return errorResponse('Profile not found', 'PROFILE_NOT_FOUND', 404)
    }

    // Convert to profile format
    const profile = convertMockUserToProfile(existingUser)

    // Get existing tags or generate from profile
    let existingTags = profileTags.get(profileId) || []
    
    // If no existing tags, generate from profile data
    if (existingTags.length === 0) {
      const suggestions = generateTagSuggestions(profile)
      existingTags = suggestions.map((tag, index) => ({
        ...tag,
        id: `tag-${profileId}-${index}`,
        isVerified: index < 3 // Mock: first 3 tags are "verified"
      }))
      profileTags.set(profileId, existingTags)
    }

    // Filter by category if requested
    const category = searchParams.get('category')
    const filteredTags = category 
      ? existingTags.filter(tag => tag.category === category)
      : existingTags

    // Generate fresh AI suggestions
    const includeAIGenerated = searchParams.get('includeAI') === 'true'
    const aiSuggestions = includeAIGenerated ? generateTagSuggestions(profile) : []

    return successResponse({
      profileId,
      tags: filteredTags,
      aiSuggestions: aiSuggestions.slice(0, 10),
      categories: {
        skill: filteredTags.filter(t => t.category === 'skill').length,
        interest: filteredTags.filter(t => t.category === 'interest').length,
        industry: filteredTags.filter(t => t.category === 'industry').length,
        technology: filteredTags.filter(t => t.category === 'technology').length
      }
    })

  } catch (error) {
    console.error('Tags fetch error:', error)
    return errorResponse('Failed to fetch profile tags', 'FETCH_ERROR', 500)
  }
}

export async function POST(request: NextRequest, { params }: RouteParams) {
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
    
    // Handle bulk tag operations
    if (Array.isArray(body)) {
      const results: Array<any> = []
      for (const tagData of body) {
        try {
          const validatedTag = createProfileTagSchema.parse({
            ...tagData,
            profileId
          })
          
          const newTag = {
            ...validatedTag,
            id: `tag-${profileId}-${Date.now()}-${Math.random().toString(36).substring(2)}`
          }
          
          results.push(newTag)
        } catch (validationError) {
          results.push({
            error: `Invalid tag data: ${tagData.tag}`,
            tag: tagData.tag
          })
        }
      }
      
      // Add successful tags to storage
      const existingTags = profileTags.get(profileId) || []
      const successfulTags = results.filter(r => !('error' in r))
      profileTags.set(profileId, [...existingTags, ...successfulTags])
      
      return successResponse({
        added: successfulTags.length,
        failed: results.filter(r => 'error' in r).length,
        results,
        message: `Processed ${body.length} tags`
      })
    }

    // Single tag creation
    const validatedTag = createProfileTagSchema.parse({
      ...body,
      profileId
    })

    // Check for duplicates
    const existingTags = profileTags.get(profileId) || []
    const isDuplicate = existingTags.some(
      tag => tag.tag.toLowerCase() === validatedTag.tag.toLowerCase() && 
             tag.category === validatedTag.category
    )

    if (isDuplicate) {
      return errorResponse('Tag already exists', 'DUPLICATE_TAG', 409)
    }

    const newTag = {
      ...validatedTag,
      id: `tag-${profileId}-${Date.now()}-${Math.random().toString(36).substring(2)}`
    }

    // Add to storage
    profileTags.set(profileId, [...existingTags, newTag])

    return successResponse({
      tag: newTag,
      message: 'Tag added successfully'
    }, 201)

  } catch (error) {
    console.error('Tag creation error:', error)
    
    if (error instanceof Error && error.message.includes('validation')) {
      return errorResponse('Invalid tag data', 'VALIDATION_ERROR', 400)
    }
    
    return errorResponse('Failed to create tag', 'CREATION_ERROR', 500)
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
    const { searchParams } = new URL(request.url)
    const tagId = searchParams.get('tagId')

    // Check permissions
    const isOwnProfile = authResult.user?.id === profileId
    const isAdmin = authResult.user?.role === 'admin'

    if (!isOwnProfile && !isAdmin) {
      return errorResponse('Insufficient permissions', 'PERMISSION_DENIED', 403)
    }

    if (!tagId) {
      return errorResponse('Tag ID is required', 'MISSING_TAG_ID', 400)
    }

    // Get existing tags
    const existingTags = profileTags.get(profileId) || []
    const tagIndex = existingTags.findIndex(tag => tag.id === tagId)

    if (tagIndex === -1) {
      return errorResponse('Tag not found', 'TAG_NOT_FOUND', 404)
    }

    // Remove tag
    const removedTag = existingTags[tagIndex]
    existingTags.splice(tagIndex, 1)
    profileTags.set(profileId, existingTags)

    return successResponse({
      removedTag,
      remainingCount: existingTags.length,
      message: 'Tag removed successfully'
    })

  } catch (error) {
    console.error('Tag deletion error:', error)
    return errorResponse('Failed to delete tag', 'DELETION_ERROR', 500)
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
    const { searchParams } = new URL(request.url)
    const tagId = searchParams.get('tagId')

    // Check permissions
    const isOwnProfile = authResult.user?.id === profileId
    const isAdmin = authResult.user?.role === 'admin'

    if (!isOwnProfile && !isAdmin) {
      return errorResponse('Insufficient permissions', 'PERMISSION_DENIED', 403)
    }

    if (!tagId) {
      return errorResponse('Tag ID is required', 'MISSING_TAG_ID', 400)
    }

    const body = await request.json()

    // Get existing tags
    const existingTags = profileTags.get(profileId) || []
    const tagIndex = existingTags.findIndex(tag => tag.id === tagId)

    if (tagIndex === -1) {
      return errorResponse('Tag not found', 'TAG_NOT_FOUND', 404)
    }

    // Update tag (only allow certain fields to be updated)
    const currentTag = existingTags[tagIndex]
    const allowedUpdates = ['isVerified', 'aiConfidence']
    const updates = Object.keys(body)
      .filter(key => allowedUpdates.includes(key))
      .reduce((obj, key) => {
        obj[key] = body[key]
        return obj
      }, {} as any)

    const updatedTag = {
      ...currentTag,
      ...updates
    }

    existingTags[tagIndex] = updatedTag
    profileTags.set(profileId, existingTags)

    return successResponse({
      tag: updatedTag,
      updatedFields: Object.keys(updates),
      message: 'Tag updated successfully'
    })

  } catch (error) {
    console.error('Tag update error:', error)
    return errorResponse('Failed to update tag', 'UPDATE_ERROR', 500)
  }
}
