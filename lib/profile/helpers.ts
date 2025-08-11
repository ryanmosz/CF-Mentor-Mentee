// Profile Management Helper Functions
import { MockUserProfile } from '../mocks/users'
import { Profile, ProfileTag, ProfileAnalytics } from './schemas'

// Profile completeness calculation
export function calculateProfileCompleteness(profile: Partial<Profile>): number {
  const weights = {
    // Required fields (40%)
    firstName: 10,
    lastName: 10,
    email: 10,
    role: 10,
    
    // Professional info (35%)
    title: 8,
    company: 8,
    bio: 10,
    yearsExperience: 9,
    
    // Additional details (25%)
    location: 5,
    linkedinUrl: 5,
    profileImageUrl: 5,
    industries: 5,
    expertiseAreas: 5
  }
  
  let score = 0
  let maxScore = 0
  
  Object.entries(weights).forEach(([field, weight]) => {
    maxScore += weight
    const value = profile[field as keyof Profile]
    
    if (value) {
      if (Array.isArray(value)) {
        score += value.length > 0 ? weight : 0
      } else if (typeof value === 'string') {
        score += value.trim().length > 0 ? weight : 0
      } else {
        score += weight
      }
    }
  })
  
  return Math.round((score / maxScore) * 100)
}

// AI-powered tag suggestions based on profile content
export function generateTagSuggestions(profile: Partial<Profile>): ProfileTag[] {
  const suggestions: ProfileTag[] = []
  const profileId = profile.id || 'temp-id'
  
  // Analyze bio for skill extraction
  if (profile.bio) {
    const bio = profile.bio.toLowerCase()
    const skillKeywords = {
      'leadership': ['lead', 'manage', 'director', 'vp', 'ceo', 'head of'],
      'product-management': ['product', 'roadmap', 'feature', 'user experience'],
      'engineering': ['develop', 'code', 'software', 'technical', 'architecture'],
      'sales': ['sales', 'revenue', 'client', 'customer acquisition'],
      'marketing': ['marketing', 'brand', 'campaign', 'growth'],
      'fundraising': ['funding', 'investor', 'capital', 'raise', 'venture'],
      'scaling': ['scale', 'growth', 'expansion', 'team building'],
      'data-analysis': ['data', 'analytics', 'metrics', 'insights']
    }
    
    Object.entries(skillKeywords).forEach(([tag, keywords]) => {
      const matches = keywords.filter(keyword => bio.includes(keyword))
      if (matches.length > 0) {
        suggestions.push({
          id: generateId(),
          profileId,
          tag,
          category: 'skill',
          aiConfidence: Math.min(0.9, matches.length * 0.3),
          isVerified: false
        })
      }
    })
  }
  
  // Industry-based technology suggestions
  if (profile.industries) {
    const industryTechMapping: Record<string, string[]> = {
      'SaaS': ['cloud-computing', 'api-development', 'microservices'],
      'Artificial Intelligence': ['machine-learning', 'deep-learning', 'neural-networks'],
      'FinTech': ['blockchain', 'payments', 'risk-management'],
      'HealthTech': ['regulatory-compliance', 'data-privacy', 'clinical-workflows'],
      'E-commerce': ['conversion-optimization', 'inventory-management', 'payment-processing']
    }
    
    profile.industries.forEach(industry => {
      const techs = industryTechMapping[industry] || []
      techs.forEach(tech => {
        suggestions.push({
          id: generateId(),
          profileId,
          tag: tech,
          category: 'technology',
          aiConfidence: 0.7,
          isVerified: false
        })
      })
    })
  }
  
  // Role-based expertise suggestions
  if (profile.role && profile.title) {
    const roleExpertise: Record<string, string[]> = {
      'mentor': ['mentorship', 'strategic-planning', 'executive-coaching'],
      'mentee': ['startup-fundamentals', 'business-development', 'learning-agility']
    }
    
    const expertise = roleExpertise[profile.role] || []
    expertise.forEach(area => {
      suggestions.push({
        id: generateId(),
        profileId,
        tag: area,
        category: 'skill',
        aiConfidence: 0.8,
        isVerified: false
      })
    })
  }
  
  return suggestions.slice(0, 10) // Limit to top 10 suggestions
}

// LinkedIn data enrichment (mock implementation)
export async function enrichFromLinkedIn(linkedinUrl: string): Promise<Partial<Profile>> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000))
  
  // Extract profile identifier from URL
  const profileMatch = linkedinUrl.match(/linkedin\.com\/in\/([^\/]+)/)
  if (!profileMatch) {
    throw new Error('Invalid LinkedIn URL format')
  }
  
  // Mock enriched data based on URL pattern
  const enrichedData: Partial<Profile> = {
    title: 'Senior Product Manager',
    company: 'Tech Solutions Inc',
    location: 'Austin, TX',
    industries: ['SaaS', 'Enterprise Software'],
    technologies: ['Product Management', 'Agile', 'Data Analytics'],
    expertiseAreas: ['Product Strategy', 'User Experience', 'Market Research'],
    yearsExperience: 8,
    previousCompanies: ['Microsoft', 'Salesforce']
  }
  
  return enrichedData
}

// Profile analytics calculation
export function calculateProfileAnalytics(profileId: string, period: string): ProfileAnalytics {
  // Mock analytics data
  const baseMetrics = {
    views: Math.floor(Math.random() * 100) + 20,
    matches: Math.floor(Math.random() * 15) + 3,
    connections: Math.floor(Math.random() * 8) + 1,
    meetings: Math.floor(Math.random() * 5) + 1,
    response_rate: Math.random() * 0.4 + 0.6, // 60-100%
    availability_utilization: Math.random() * 0.5 + 0.3 // 30-80%
  }
  
  // Note: periodMultipliers and multiplier are available for future use if needed
  // const periodMultipliers = {
  //   week: 0.25,
  //   month: 1,
  //   quarter: 3,
  //   year: 12
  // }
  // const multiplier = periodMultipliers[period as keyof typeof periodMultipliers] || 1
  
  return {
    profileId,
    period: period as "year" | "week" | "month" | "quarter",
    metrics: Object.keys(baseMetrics) as ("connections" | "matches" | "meetings" | "views" | "response_rate" | "availability_utilization")[]
  }
}

// Convert MockUserProfile to Profile format
export function convertMockUserToProfile(mockUser: MockUserProfile): Profile {
  return {
    id: mockUser.id,
    userId: mockUser.id,
    role: mockUser.role,
    firstName: mockUser.firstName,
    lastName: mockUser.lastName,
    email: mockUser.email,
    title: mockUser.title || null,
    company: mockUser.company || null,
    bio: mockUser.bio || null,
    location: mockUser.location || null,
    timezone: mockUser.timezone,
    linkedinUrl: mockUser.linkedinUrl || null,
    profileImageUrl: mockUser.profileImageUrl,
    stage: mockUser.stage || null,
    yearsExperience: mockUser.yearsExperience || null,
    industries: mockUser.industries,
    previousCompanies: mockUser.previousCompanies || [],
    expertiseAreas: mockUser.expertiseAreas,
    technologies: mockUser.technologies,
    isPublic: true,
    isAvailable: mockUser.status === 'active',
    profileCompleteness: mockUser.profileCompleteness,
    aiEmbedding: null,
    preferences: {
      meetingFrequency: mockUser.preferences.meetingFrequency,
      sessionDuration: mockUser.preferences.sessionDuration as 30 | 60 | 90,
      communicationStyle: mockUser.preferences.communicationStyle,
      topics: mockUser.preferences.topics,
      maxMentees: mockUser.role === 'mentor' ? 5 : undefined,
      preferredTimeSlots: [],
      geographicPreference: 'national'
    }
  }
}

// Search and filter profiles
export function searchProfiles(
  profiles: Profile[], 
  searchParams: {
    query?: string
    role?: string
    industries?: string[]
    technologies?: string[]
    expertiseAreas?: string[]
    stage?: string
    location?: string
    minExperience?: number
    maxExperience?: number
    isAvailable?: boolean
  }
): Profile[] {
  let filtered = [...profiles]
  
  // Text search
  if (searchParams.query) {
    const query = searchParams.query.toLowerCase()
    filtered = filtered.filter(profile =>
      profile.firstName.toLowerCase().includes(query) ||
      profile.lastName.toLowerCase().includes(query) ||
      profile.email.toLowerCase().includes(query) ||
      profile.company?.toLowerCase().includes(query) ||
      profile.bio?.toLowerCase().includes(query) ||
      profile.industries.some(industry => industry.toLowerCase().includes(query)) ||
      profile.technologies.some(tech => tech.toLowerCase().includes(query)) ||
      profile.expertiseAreas.some(area => area.toLowerCase().includes(query))
    )
  }
  
  // Filter by role
  if (searchParams.role) {
    filtered = filtered.filter(profile => profile.role === searchParams.role)
  }
  
  // Filter by industries
  if (searchParams.industries?.length) {
    filtered = filtered.filter(profile =>
      searchParams.industries!.some(industry =>
        profile.industries.includes(industry)
      )
    )
  }
  
  // Filter by technologies
  if (searchParams.technologies?.length) {
    filtered = filtered.filter(profile =>
      searchParams.technologies!.some(tech =>
        profile.technologies.includes(tech)
      )
    )
  }
  
  // Filter by expertise areas
  if (searchParams.expertiseAreas?.length) {
    filtered = filtered.filter(profile =>
      searchParams.expertiseAreas!.some(area =>
        profile.expertiseAreas.includes(area)
      )
    )
  }
  
  // Filter by stage
  if (searchParams.stage) {
    filtered = filtered.filter(profile => profile.stage === searchParams.stage)
  }
  
  // Filter by location
  if (searchParams.location) {
    filtered = filtered.filter(profile =>
      profile.location?.toLowerCase().includes(searchParams.location!.toLowerCase())
    )
  }
  
  // Filter by experience range
  if (searchParams.minExperience !== undefined) {
    filtered = filtered.filter(profile =>
      profile.yearsExperience !== null && profile.yearsExperience !== undefined && profile.yearsExperience >= searchParams.minExperience!
    )
  }
  
  if (searchParams.maxExperience !== undefined) {
    filtered = filtered.filter(profile =>
      profile.yearsExperience !== null && profile.yearsExperience !== undefined && profile.yearsExperience <= searchParams.maxExperience!
    )
  }
  
  // Filter by availability
  if (searchParams.isAvailable !== undefined) {
    filtered = filtered.filter(profile => profile.isAvailable === searchParams.isAvailable)
  }
  
  return filtered
}

// Utility function to generate IDs
function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
}

// Profile engagement scoring
export function calculateEngagementScore(profile: Profile, analytics: any): number {
  const weights = {
    profileCompleteness: 0.3,
    responseRate: 0.25,
    availabilityUtilization: 0.2,
    recentActivity: 0.15,
    peerRatings: 0.1
  }
  
  const scores = {
    profileCompleteness: profile.profileCompleteness / 100,
    responseRate: analytics?.response_rate || 0.8,
    availabilityUtilization: analytics?.availability_utilization || 0.5,
    recentActivity: 0.8, // Mock: based on last activity
    peerRatings: 0.85 // Mock: average peer rating
  }
  
  const engagementScore = Object.entries(weights).reduce((total, [metric, weight]) => {
    return total + (scores[metric as keyof typeof scores] * weight)
  }, 0)
  
  return Math.round(engagementScore * 100)
}
