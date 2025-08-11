// LinkedIn Profile Enrichment API
import { NextRequest } from 'next/server'
import { 
  linkedinEnrichmentSchema,
  enrichFromLinkedIn,
  convertMockUserToProfile,
  calculateProfileCompleteness,
  generateTagSuggestions
} from '@/lib/profile'
import { mockUsers } from '@/lib/mocks/users'
import { validateAuth } from '@/lib/auth/helpers'
import { successResponse, errorResponse } from '@/lib/utils/responses'

interface RouteParams {
  params: { id: string }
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
    
    // Validate enrichment request
    const enrichmentRequest = linkedinEnrichmentSchema.parse(body)

    // Convert existing user to profile format
    const existingProfile = convertMockUserToProfile(existingUser)

    try {
      // Perform LinkedIn enrichment (mock implementation)
      const enrichedData = await enrichFromLinkedIn(enrichmentRequest.profileUrl)

      // Merge enriched data with existing profile
      const updatedProfile = {
        ...existingProfile,
        ...enrichedData,
        linkedinUrl: enrichmentRequest.profileUrl,
        // Preserve critical fields that shouldn't be overwritten
        id: existingProfile.id,
        userId: existingProfile.userId,
        email: existingProfile.email,
        role: existingProfile.role
      }

      // Recalculate profile completeness
      updatedProfile.profileCompleteness = calculateProfileCompleteness(updatedProfile)

      // Generate updated tag suggestions based on enriched data
      const tagSuggestions = generateTagSuggestions(updatedProfile)

      // Calculate enrichment impact
      const completenessImprovement = updatedProfile.profileCompleteness - existingProfile.profileCompleteness
      const fieldsEnriched = Object.keys(enrichedData).length

      // In a real implementation, save to database here
      // Also log the enrichment event for analytics

      return successResponse({
        profile: updatedProfile,
        enrichedFields: Object.keys(enrichedData),
        completenessImprovement,
        fieldsEnriched,
        tagSuggestions: tagSuggestions.slice(0, 8),
        message: 'Profile successfully enriched from LinkedIn'
      })

    } catch (enrichmentError) {
      console.error('LinkedIn enrichment error:', enrichmentError)
      
      if (enrichmentError instanceof Error) {
        return errorResponse(
          `LinkedIn enrichment failed: ${enrichmentError.message}`, 
          'ENRICHMENT_ERROR',
          400
        )
      }
      
      return errorResponse('LinkedIn enrichment service unavailable', 'SERVICE_ERROR', 503)
    }

  } catch (error) {
    console.error('Profile enrichment error:', error)
    
    if (error instanceof Error && error.message.includes('validation')) {
      return errorResponse('Invalid enrichment request', 'VALIDATION_ERROR', 400)
    }
    
    return errorResponse('Failed to enrich profile', 'ENRICHMENT_ERROR', 500)
  }
}

export async function GET(request: NextRequest, { params }: RouteParams) {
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

    const profile = convertMockUserToProfile(existingUser)

    // Analyze profile for enrichment opportunities
    const enrichmentOpportunities = analyzeEnrichmentOpportunities(profile)

    return successResponse({
      profileId,
      currentCompleteness: profile.profileCompleteness,
      enrichmentOpportunities,
      potentialImprovement: enrichmentOpportunities.reduce((sum, opp) => sum + opp.impactScore, 0),
      lastEnriched: profile.linkedinUrl ? 'Mock: 30 days ago' : null,
      recommendations: generateEnrichmentRecommendations(profile)
    })

  } catch (error) {
    console.error('Enrichment analysis error:', error)
    return errorResponse('Failed to analyze enrichment opportunities', 'ANALYSIS_ERROR', 500)
  }
}

// Analyze profile for enrichment opportunities
function analyzeEnrichmentOpportunities(profile: any): Array<{
  field: string
  description: string
  impactScore: number
  priority: 'high' | 'medium' | 'low'
}> {
  const opportunities: Array<{
    field: string
    description: string
    impactScore: number
    priority: 'high' | 'medium' | 'low'
  }> = []

  if (!profile.title || profile.title.length < 10) {
    opportunities.push({
      field: 'title',
      description: 'Professional title could be more descriptive',
      impactScore: 15,
      priority: 'high' as const
    })
  }

  if (!profile.bio || profile.bio.length < 100) {
    opportunities.push({
      field: 'bio',
      description: 'Professional summary needs more detail',
      impactScore: 20,
      priority: 'high' as const
    })
  }

  if (profile.industries.length < 2) {
    opportunities.push({
      field: 'industries',
      description: 'Add more industry expertise areas',
      impactScore: 12,
      priority: 'medium' as const
    })
  }

  if (profile.technologies.length < 3) {
    opportunities.push({
      field: 'technologies',
      description: 'List more technical skills',
      impactScore: 10,
      priority: 'medium' as const
    })
  }

  if (!profile.yearsExperience) {
    opportunities.push({
      field: 'yearsExperience',
      description: 'Add years of experience for better matching',
      impactScore: 8,
      priority: 'low' as const
    })
  }

  if (profile.previousCompanies.length === 0) {
    opportunities.push({
      field: 'previousCompanies',
      description: 'Add work history for credibility',
      impactScore: 7,
      priority: 'low' as const
    })
  }

  return opportunities.sort((a, b) => b.impactScore - a.impactScore)
}

// Generate enrichment recommendations
function generateEnrichmentRecommendations(profile: any): string[] {
  const recommendations = []

  if (profile.profileCompleteness < 70) {
    recommendations.push('Complete basic profile information first before LinkedIn enrichment')
  }

  if (!profile.linkedinUrl) {
    recommendations.push('Add your LinkedIn URL to enable automatic enrichment')
  }

  if (profile.bio && profile.bio.length > 200) {
    recommendations.push('Your bio is comprehensive - LinkedIn enrichment may add work history details')
  }

  if (profile.technologies.length < 3) {
    recommendations.push('LinkedIn enrichment can automatically extract skills from your experience')
  }

  if (profile.role === 'mentor' && !profile.previousCompanies.length) {
    recommendations.push('Adding work history will help mentees understand your background')
  }

  return recommendations.slice(0, 4)
}
