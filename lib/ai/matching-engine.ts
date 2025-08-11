// AI-Powered Matching Engine
import { mockUsers, MockUserProfile } from '@/lib/mocks/users'
import { mockProfiles } from '@/lib/mocks/profiles'
import { aiEmbeddings } from './embeddings'
import { MatchingCache } from '../matching/cache'
import { GeographicMatcher } from '../matching/geographic'
import { generateId } from '@/lib/mocks/utils'

export interface MatchPreferences {
  tags?: string[]
  industries?: string[]
  stages?: string[]
  geographicPreference?: 'local' | 'national' | 'any'
  maxDistance?: number
  limit?: number
  includeExplanation?: boolean
}

export interface MatchResult {
  id: string
  user: MockUserProfile
  score: number
  breakdown: {
    tagOverlap: number      // 40% weight
    stageRelevance: number  // 25% weight
    reputation: number      // 20% weight
    availability: number    // 15% weight
    geographic?: number     // Optional bonus
  }
  explanation?: string
  semanticSimilarity?: number
  distanceKm?: number
  status: 'suggested' | 'interested' | 'connected' | 'declined'
  createdAt: Date
  lastUpdated: Date
}

export interface UserMatches {
  data: MatchResult[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

class AIMatchingEngine {
  private static instance: AIMatchingEngine
  private cache: MatchingCache
  private geoMatcher: GeographicMatcher
  private storedMatches: Map<string, MatchResult[]> = new Map()

  constructor() {
    this.cache = new MatchingCache()
    this.geoMatcher = new GeographicMatcher()
  }

  static getInstance(): AIMatchingEngine {
    if (!AIMatchingEngine.instance) {
      AIMatchingEngine.instance = new AIMatchingEngine()
    }
    return AIMatchingEngine.instance
  }

  async findMatches(userId: string, preferences: MatchPreferences = {}): Promise<MatchResult[]> {
    const cacheKey = this.generateCacheKey(userId, preferences)
    
    // Check cache first
    const cached = this.cache.get<MatchResult[]>(cacheKey)
    if (cached) {
      return cached
    }

    const user = mockUsers.getUserById(userId)
    if (!user) {
      throw new Error('User not found')
    }

    // Get potential matches (opposite role)
    const targetRole = user.role === 'mentor' ? 'mentee' : 'mentor'
    const candidates = mockUsers.getUsersByRole(targetRole)
      .filter(candidate => 
        candidate.status === 'active' && 
        candidate.id !== userId
      )

    // Generate matches with AI scoring
    const matches = await Promise.all(
      candidates.map(candidate => this.calculateMatch(user, candidate, preferences))
    )

    // Filter and sort matches
    const filteredMatches = matches
      .filter(match => match.score >= 0.3) // Minimum threshold
      .sort((a, b) => b.score - a.score)
      .slice(0, preferences.limit || 10)

    // Cache results for 30 minutes
    this.cache.set(cacheKey, filteredMatches, 30 * 60 * 1000)

    return filteredMatches
  }

  private async calculateMatch(
    user: MockUserProfile, 
    candidate: MockUserProfile, 
    preferences: MatchPreferences
  ): Promise<MatchResult> {
    // 1. Tag Overlap Score (40% weight)
    const tagOverlap = this.calculateTagOverlap(user, candidate, preferences.tags)
    
    // 2. Stage Relevance Score (25% weight)
    const stageRelevance = this.calculateStageRelevance(user, candidate)
    
    // 3. Reputation Score (20% weight)
    const reputation = this.calculateReputationScore(candidate)
    
    // 4. Availability Score (15% weight)
    const availability = this.calculateAvailabilityScore(user, candidate)
    
    // 5. Geographic Score (bonus)
    const geographic = await this.calculateGeographicScore(user, candidate, preferences)
    
    // 6. Semantic Similarity (AI-powered)
    const semanticSimilarity = await this.calculateSemanticSimilarity(user, candidate)

    // Calculate weighted final score
    const baseScore = (
      tagOverlap * 0.4 +
      stageRelevance * 0.25 +
      reputation * 0.2 +
      availability * 0.15
    )

    // Apply geographic and semantic bonuses
    const finalScore = Math.min(1.0, 
      baseScore + 
      (geographic.score * 0.1) + 
      (semanticSimilarity * 0.05)
    )

    const breakdown = {
      tagOverlap,
      stageRelevance,
      reputation,
      availability,
      geographic: geographic.score
    }

    const explanation = preferences.includeExplanation ? 
      this.generateExplanation(user, candidate, breakdown, semanticSimilarity) : undefined

    return {
      id: generateId('match'),
      user: candidate,
      score: finalScore,
      breakdown,
      explanation,
      semanticSimilarity,
      distanceKm: geographic.distance,
      status: 'suggested',
      createdAt: new Date(),
      lastUpdated: new Date()
    }
  }

  private calculateTagOverlap(
    user: MockUserProfile, 
    candidate: MockUserProfile, 
    preferredTags?: string[]
  ): number {
    const userTags = new Set([
      ...user.technologies,
      ...user.industries,
      ...user.expertiseAreas,
      ...(preferredTags || [])
    ])
    
    const candidateTags = new Set([
      ...candidate.technologies,
      ...candidate.industries,
      ...candidate.expertiseAreas
    ])

    const intersection = new Set([...userTags].filter(tag => candidateTags.has(tag)))
    const union = new Set([...userTags, ...candidateTags])

    if (union.size === 0) return 0
    
    const jaccardIndex = intersection.size / union.size
    
    // Boost score if there are direct technology matches
    const techMatches = user.technologies.filter(tech => 
      candidate.technologies.includes(tech)
    ).length
    
    const techBonus = Math.min(0.3, techMatches * 0.1)
    
    return Math.min(1.0, jaccardIndex + techBonus)
  }

  private calculateStageRelevance(user: MockUserProfile, candidate: MockUserProfile): number {
    if (user.role === 'mentor' && candidate.role === 'mentee') {
      // Mentor experience should align with mentee's stage
      const mentorExp = user.yearsExperience || 0
      const menteeStage = candidate.stage
      
      const stageExperienceMap: Record<string, number[]> = {
        'Pre-seed': [3, 8],
        'Seed': [5, 12],
        'Series A': [8, 15],
        'Series B': [10, 20],
        'Series C+': [12, 25],
        'Growth': [15, 25],
        'IPO': [18, 25]
      }
      
      const [minExp, maxExp] = stageExperienceMap[menteeStage || 'Seed'] || [5, 15]
      
      if (mentorExp >= minExp && mentorExp <= maxExp) {
        return 1.0
      } else if (mentorExp >= minExp - 2 && mentorExp <= maxExp + 3) {
        return 0.8
      } else if (mentorExp >= minExp - 5 && mentorExp <= maxExp + 5) {
        return 0.6
      } else {
        return 0.3
      }
    } else if (user.role === 'mentee' && candidate.role === 'mentor') {
      // Reverse calculation
      return this.calculateStageRelevance(candidate, user)
    }
    
    return 0.5 // Default for same-role matches
  }

  private calculateReputationScore(candidate: MockUserProfile): number {
    // Use the new reputation engine for more accurate scoring
    try {
      const { reputationEngine } = require('@/lib/reputation/engine')
      const reputation = reputationEngine.calculateUserReputation(candidate.id)
      
      if (!reputation) {
        return 0.5 // Default for users without reputation data
      }

      // Normalize score from 5.0-9.0 range to 0.0-1.0 range
      const normalizedScore = (reputation.overallScore - 5.0) / 4.0
      
      // Apply trend adjustment with enhanced weighting
      const trendAdjustment = ({
        'improving': 0.15,  // Increased bonus for improving users
        'stable': 0.0,
        'declining': -0.15  // Increased penalty for declining users
      } as any)[reputation.trend] || 0
      
      // Apply access control bonus for premium users
      const { reputationAccessControl } = require('@/lib/reputation/access-control')
      const accessLevel = reputationAccessControl.getUserAccessLevel(candidate.id)
      const tierBonus = {
        'basic': 0.0,
        'premium': 0.05,
        'elite': 0.1
      } as Record<string, number>
      const bonus = tierBonus[accessLevel.tier] || 0
      
      return Math.max(0, Math.min(1.0, normalizedScore + trendAdjustment + bonus))
    } catch (error) {
      // Fallback to original implementation if reputation engine fails
      const reputation = mockProfiles.getReputationScore(candidate.id)
      
      if (!reputation) {
        return 0.5
      }

      const normalizedScore = (reputation.overallScore - 5.0) / 4.0
      const trendAdjustment = {
        'improving': 0.1,
        'stable': 0.0,
        'declining': -0.1
      }[reputation.trend]
      
      return Math.max(0, Math.min(1.0, normalizedScore + trendAdjustment))
    }
  }

  private calculateAvailabilityScore(user: MockUserProfile, candidate: MockUserProfile): number {
    const userFreq = user.preferences.meetingFrequency
    const candidateFreq = candidate.preferences.meetingFrequency
    
    const userDuration = user.preferences.sessionDuration
    const candidateDuration = candidate.preferences.sessionDuration
    
    // Frequency compatibility
    const freqCompatibility = userFreq === candidateFreq ? 1.0 : 
      (userFreq === 'biweekly' && ['weekly', 'monthly'].includes(candidateFreq)) ? 0.8 :
      (candidateFreq === 'biweekly' && ['weekly', 'monthly'].includes(userFreq)) ? 0.8 :
      0.6
    
    // Duration compatibility  
    const durationDiff = Math.abs(userDuration - candidateDuration)
    const durationCompatibility = durationDiff === 0 ? 1.0 :
      durationDiff <= 30 ? 0.8 : 0.6
    
    // Communication style compatibility
    const userStyle = user.preferences.communicationStyle
    const candidateStyle = candidate.preferences.communicationStyle
    const styleCompatibility = userStyle === candidateStyle ? 1.0 : 0.8
    
    return (freqCompatibility + durationCompatibility + styleCompatibility) / 3
  }

  private async calculateGeographicScore(
    user: MockUserProfile, 
    candidate: MockUserProfile, 
    preferences: MatchPreferences
  ): Promise<{ score: number; distance: number }> {
    if (preferences.geographicPreference === 'any') {
      return { score: 0, distance: 0 }
    }
    
    const distance = await this.geoMatcher.calculateDistance(
      user.location || '',
      candidate.location || ''
    )
    
    if (preferences.geographicPreference === 'local') {
      const maxDistance = preferences.maxDistance || 50 // 50km default
      if (distance <= maxDistance) {
        return { score: 1.0 - (distance / maxDistance) * 0.5, distance }
      } else {
        return { score: 0, distance }
      }
    }
    
    // National preference - same country bonus
    const userCountry = this.extractCountry(user.location || '')
    const candidateCountry = this.extractCountry(candidate.location || '')
    
    if (userCountry === candidateCountry) {
      return { score: 0.3, distance }
    }
    
    return { score: 0, distance }
  }

  private async calculateSemanticSimilarity(
    user: MockUserProfile, 
    candidate: MockUserProfile
  ): Promise<number> {
    const userText = this.createUserEmbeddingText(user)
    const candidateText = this.createUserEmbeddingText(candidate)
    
    return await aiEmbeddings.calculateSimilarity(userText, candidateText)
  }

  private createUserEmbeddingText(user: MockUserProfile): string {
    return [
      user.bio || '',
      user.title || '',
      user.industries.join(' '),
      user.technologies.join(' '),
      user.expertiseAreas.join(' '),
      user.preferences.topics.join(' ')
    ].filter(Boolean).join(' ')
  }

  private extractCountry(location: string): string {
    // Simple country extraction - in production, use a proper geocoding service
    if (location.includes('US') || location.includes('USA') || 
        location.includes('Texas') || location.includes('Austin') ||
        location.includes('California') || location.includes('New York')) {
      return 'United States'
    }
    return 'Unknown'
  }

  private generateExplanation(
    user: MockUserProfile,
    candidate: MockUserProfile,
    breakdown: any,
    semanticSimilarity: number
  ): string {
    const reasons = []
    
    if (breakdown.tagOverlap > 0.7) {
      const commonTags = user.technologies.filter(tech => 
        candidate.technologies.includes(tech)
      )
      if (commonTags.length > 0) {
        reasons.push(`Strong technology alignment (${commonTags.slice(0, 2).join(', ')})`)
      }
    }
    
    if (breakdown.stageRelevance > 0.8) {
      reasons.push(`Excellent experience-stage fit`)
    }
    
    if (breakdown.reputation > 0.8) {
      reasons.push(`High reputation score`)
    }
    
    if (breakdown.availability > 0.8) {
      reasons.push(`Compatible schedules and preferences`)
    }
    
    if (semanticSimilarity > 0.7) {
      reasons.push(`Similar interests and goals`)
    }
    
    if (reasons.length === 0) {
      reasons.push(`Complementary skills and experience`)
    }
    
    return reasons.join('. ')
  }

  private generateCacheKey(userId: string, preferences: MatchPreferences): string {
    const prefStr = JSON.stringify(preferences)
    return `matches:${userId}:${Buffer.from(prefStr).toString('base64')}`
  }

  async updateMatchStatus(
    matchId: string, 
    userId: string, 
    status: 'interested' | 'connected' | 'declined'
  ): Promise<MatchResult | null> {
    const userMatches = this.storedMatches.get(userId) || []
    const matchIndex = userMatches.findIndex(match => match.id === matchId)
    
    if (matchIndex === -1) {
      return null
    }
    
    userMatches[matchIndex].status = status
    userMatches[matchIndex].lastUpdated = new Date()
    
    this.storedMatches.set(userId, userMatches)
    
    // Clear cache for this user
    this.cache.clearUserCache(userId)
    
    return userMatches[matchIndex]
  }

  async getUserMatches(userId: string, options: {
    status?: string
    page?: number
    limit?: number
  } = {}): Promise<UserMatches> {
    const { status, page = 1, limit = 10 } = options
    
    let matches = this.storedMatches.get(userId) || []
    
    if (status && status !== 'all') {
      matches = matches.filter(match => match.status === status)
    }
    
    const total = matches.length
    const totalPages = Math.ceil(total / limit)
    const startIndex = (page - 1) * limit
    const endIndex = startIndex + limit
    
    const paginatedMatches = matches
      .sort((a, b) => b.lastUpdated.getTime() - a.lastUpdated.getTime())
      .slice(startIndex, endIndex)
    
    return {
      data: paginatedMatches,
      pagination: {
        page,
        limit,
        total,
        totalPages
      }
    }
  }

  // Store matches for a user (called after findMatches)
  async storeMatches(userId: string, matches: MatchResult[]): Promise<void> {
    const existing = this.storedMatches.get(userId) || []
    const existingIds = new Set(existing.map(m => m.id))
    
    const newMatches = matches.filter(match => !existingIds.has(match.id))
    const updated = [...existing, ...newMatches]
    
    this.storedMatches.set(userId, updated)
  }

  // Clear all data (for testing)
  clearAll(): void {
    this.cache.clear()
    this.storedMatches.clear()
  }
}

export const aiMatchingEngine = AIMatchingEngine.getInstance()
