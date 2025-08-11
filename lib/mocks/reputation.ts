// Mock Reputation and Analytics Data - Enhanced with Austin Tech Ecosystem
import { faker } from '@faker-js/faker'
import { generateId, MOCK_CONFIG } from './utils'
import { mockUsers } from './users'
import { mockMeetings } from './meetings'
import { enhancedAnalytics, EnhancedAnalyticsData, EnhancedUserMetrics, EnhancedReputationScore } from './enhanced-analytics'

export interface MockAnalyticsData {
  platform: {
    totalUsers: number
    activeUsers: number
    totalMentors: number
    totalMentees: number
    totalMeetings: number
    completedMeetings: number
    averageRating: number
    totalMatchesMade: number
    successRate: number
  }
  timeframe: {
    period: 'daily' | 'weekly' | 'monthly'
    data: Array<{
      date: Date
      newUsers: number
      activeSessions: number
      meetingsCompleted: number
      averageRating: number
    }>
  }
  engagement: {
    averageSessionsPerUser: number
    averageSessionDuration: number
    returnUserRate: number
    npsScore: number
  }
  matching: {
    averageMatchTime: number // hours
    matchAcceptanceRate: number
    averageMatches: number
    topMatchingFactors: Array<{
      factor: string
      importance: number
    }>
  }
}

export interface MockUserMetrics {
  userId: string
  period: Date
  metrics: {
    profileViews: number
    matchRequests: number
    matchesAccepted: number
    meetingsScheduled: number
    meetingsCompleted: number
    averageRating: number
    responseTime: number // hours
    activeHours: number
    messagesExchanged: number
  }
  goals: {
    meetingsTarget: number
    ratingTarget: number
    responseTimeTarget: number
  }
  achievements: Array<{
    id: string
    name: string
    description: string
    achievedAt: Date
    category: 'engagement' | 'mentoring' | 'networking' | 'knowledge'
  }>
}

export interface MockUtilizationData {
  mentorId: string
  period: 'weekly' | 'monthly'
  metrics: {
    slotsOffered: number
    slotsBooked: number
    slotsCompleted: number
    utilizationRate: number
    averageBookingLeadTime: number // hours
    peakBookingDays: number[] // 0-6 (Sun-Sat)
    peakBookingHours: number[] // 0-23
  }
  burnoutIndicators: {
    decliningAvailability: boolean
    increasingCancellations: boolean
    decreasingRatings: boolean
    riskScore: number // 0-100
  }
  recommendations: string[]
}

export interface MockMatchQuality {
  matchId: string
  mentorId: string
  menteeId: string
  qualityScore: number // 0-100
  factors: {
    industryAlignment: number
    stageRelevance: number
    skillsMatch: number
    experienceGap: number
    personalityFit: number
    availabilitySync: number
    geographicProximity: number
  }
  predictedSuccess: number // 0-100
  confidence: number // 0-100
  recommendations: string[]
  createdAt: Date
}

class MockReputationGenerator {
  private static instance: MockReputationGenerator
  private analyticsData: MockAnalyticsData | null = null
  private userMetrics: Map<string, MockUserMetrics[]> = new Map()
  private utilizationData: Map<string, MockUtilizationData[]> = new Map()
  private matchQuality: Map<string, MockMatchQuality> = new Map()

  static getInstance(): MockReputationGenerator {
    if (!MockReputationGenerator.instance) {
      MockReputationGenerator.instance = new MockReputationGenerator()
      MockReputationGenerator.instance.generateReputationData()
    }
    return MockReputationGenerator.instance
  }

  private generatePlatformAnalytics(): void {
    const users = mockUsers.getAllUsers()
    const meetings = mockMeetings.getAllMeetings()
    const completedMeetings = meetings.filter(m => m.status === 'completed')

    // Generate timeframe data for the last 30 days
    const timeframeData = []
    for (let i = 29; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      
      timeframeData.push({
        date: new Date(date),
        newUsers: faker.number.int({ min: 0, max: 5 }),
        activeSessions: faker.number.int({ min: 10, max: 50 }),
        meetingsCompleted: faker.number.int({ min: 2, max: 15 }),
        averageRating: faker.number.float({ min: 4.0, max: 5.0, fractionDigits: 1 })
      })
    }

    this.analyticsData = {
      platform: {
        totalUsers: users.length,
        activeUsers: users.filter(u => u.status === 'active').length,
        totalMentors: users.filter(u => u.role === 'mentor').length,
        totalMentees: users.filter(u => u.role === 'mentee').length,
        totalMeetings: meetings.length,
        completedMeetings: completedMeetings.length,
        averageRating: 4.3,
        totalMatchesMade: faker.number.int({ min: 800, max: 1200 }),
        successRate: 0.85
      },
      timeframe: {
        period: 'daily',
        data: timeframeData
      },
      engagement: {
        averageSessionsPerUser: faker.number.float({ min: 2.5, max: 4.5, fractionDigits: 1 }),
        averageSessionDuration: faker.number.int({ min: 45, max: 75 }), // minutes
        returnUserRate: 0.78,
        npsScore: faker.number.int({ min: 65, max: 85 })
      },
      matching: {
        averageMatchTime: faker.number.float({ min: 2.5, max: 8.0, fractionDigits: 1 }),
        matchAcceptanceRate: 0.73,
        averageMatches: faker.number.float({ min: 3.2, max: 5.8, fractionDigits: 1 }),
        topMatchingFactors: [
          { factor: 'Industry Experience', importance: 0.35 },
          { factor: 'Stage Relevance', importance: 0.25 },
          { factor: 'Skills Overlap', importance: 0.20 },
          { factor: 'Availability Match', importance: 0.15 },
          { factor: 'Geographic Proximity', importance: 0.05 }
        ]
      }
    }
  }

  private generateUserMetrics(): void {
    const users = mockUsers.getAllUsers().filter(u => u.status === 'active')
    
    users.forEach(user => {
      const metrics: MockUserMetrics[] = []
      
      // Generate 6 months of metrics
      for (let i = 5; i >= 0; i--) {
        const period = new Date()
        period.setMonth(period.getMonth() - i)
        period.setDate(1) // First day of month
        
        const isActivePeriod = faker.datatype.boolean(0.8) // 80% chance of activity
        
        const userMetric: MockUserMetrics = {
          userId: user.id,
          period,
          metrics: {
            profileViews: isActivePeriod ? faker.number.int({ min: 5, max: 50 }) : 0,
            matchRequests: isActivePeriod ? faker.number.int({ min: 0, max: 8 }) : 0,
            matchesAccepted: isActivePeriod ? faker.number.int({ min: 0, max: 5 }) : 0,
            meetingsScheduled: isActivePeriod ? faker.number.int({ min: 1, max: 8 }) : 0,
            meetingsCompleted: isActivePeriod ? faker.number.int({ min: 0, max: 6 }) : 0,
            averageRating: isActivePeriod ? faker.number.float({ min: 3.5, max: 5.0, fractionDigits: 1 }) : 0,
            responseTime: isActivePeriod ? faker.number.int({ min: 1, max: 24 }) : 0,
            activeHours: isActivePeriod ? faker.number.int({ min: 10, max: 80 }) : 0,
            messagesExchanged: isActivePeriod ? faker.number.int({ min: 5, max: 100 }) : 0
          },
          goals: {
            meetingsTarget: user.role === 'mentor' ? 8 : 4,
            ratingTarget: 4.5,
            responseTimeTarget: 6
          },
          achievements: this.generateAchievements(user.id, period)
        }
        
        metrics.push(userMetric)
      }
      
      this.userMetrics.set(user.id, metrics)
    })
  }

  private generateUtilizationData(): void {
    const mentors = mockUsers.getUsersByRole('mentor').filter(m => m.status === 'active')
    
    mentors.forEach(mentor => {
      const utilizationHistory: MockUtilizationData[] = []
      
      // Generate 12 weeks of utilization data
      for (let i = 11; i >= 0; i--) {
        const weekStart = new Date()
        weekStart.setDate(weekStart.getDate() - (i * 7))
        
        const slotsOffered = faker.number.int({ min: 8, max: 20 })
        const slotsBooked = faker.number.int({ min: 3, max: slotsOffered })
        const slotsCompleted = faker.number.int({ min: Math.floor(slotsBooked * 0.8), max: slotsBooked })
        
        const riskFactors = {
          decliningAvailability: faker.datatype.boolean(0.1),
          increasingCancellations: faker.datatype.boolean(0.15),
          decreasingRatings: faker.datatype.boolean(0.05)
        }
        
        const riskScore = Object.values(riskFactors).filter(Boolean).length * 25
        
        const utilization: MockUtilizationData = {
          mentorId: mentor.id,
          period: 'weekly',
          metrics: {
            slotsOffered,
            slotsBooked,
            slotsCompleted,
            utilizationRate: slotsOffered > 0 ? slotsBooked / slotsOffered : 0,
            averageBookingLeadTime: faker.number.int({ min: 12, max: 168 }), // 12 hours to 1 week
            peakBookingDays: [2, 3, 4], // Tuesday, Wednesday, Thursday
            peakBookingHours: [10, 11, 14, 15] // 10-11 AM, 2-3 PM
          },
          burnoutIndicators: {
            ...riskFactors,
            riskScore
          },
          recommendations: this.generateUtilizationRecommendations(riskScore, riskFactors)
        }
        
        utilizationHistory.push(utilization)
      }
      
      this.utilizationData.set(mentor.id, utilizationHistory)
    })
  }

  private generateMatchQuality(): void {
    const mentors = mockUsers.getUsersByRole('mentor')
    const mentees = mockUsers.getUsersByRole('mentee')
    
    // Generate 100 sample match quality assessments
    for (let i = 0; i < 100; i++) {
      const mentor = faker.helpers.arrayElement(mentors)
      const mentee = faker.helpers.arrayElement(mentees)
      const matchId = generateId('match')
      
      // Calculate alignment factors
      const industryAlignment = this.calculateIndustryAlignment(mentor, mentee)
      const stageRelevance = mentor.yearsExperience ? Math.min(100, mentor.yearsExperience * 10) : 50
      const skillsMatch = this.calculateSkillsMatch(mentor.technologies, mentee.technologies)
      const experienceGap = faker.number.int({ min: 60, max: 95 })
      const personalityFit = faker.number.int({ min: 40, max: 90 })
      const availabilitySync = faker.number.int({ min: 30, max: 85 })
      const geographicProximity = this.calculateGeographicProximity(mentor.location, mentee.location)
      
      const factors = {
        industryAlignment,
        stageRelevance,
        skillsMatch,
        experienceGap,
        personalityFit,
        availabilitySync,
        geographicProximity
      }
      
      // Calculate overall quality score (weighted average)
      const qualityScore = Math.round(
        industryAlignment * 0.25 +
        stageRelevance * 0.20 +
        skillsMatch * 0.20 +
        experienceGap * 0.15 +
        personalityFit * 0.10 +
        availabilitySync * 0.05 +
        geographicProximity * 0.05
      )
      
      const matchQuality: MockMatchQuality = {
        matchId,
        mentorId: mentor.id,
        menteeId: mentee.id,
        qualityScore,
        factors,
        predictedSuccess: Math.min(100, qualityScore + faker.number.int({ min: -10, max: 15 })),
        confidence: faker.number.int({ min: 65, max: 95 }),
        recommendations: this.generateMatchRecommendations(factors),
        createdAt: faker.date.recent({ days: 30 })
      }
      
      this.matchQuality.set(matchId, matchQuality)
    }
  }

  private calculateIndustryAlignment(mentor: any, mentee: any): number {
    const mentorIndustries = new Set(mentor.industries)
    const menteeIndustries = new Set(mentee.industries)
    const intersection = new Set([...mentorIndustries].filter(x => menteeIndustries.has(x)))
    const union = new Set([...mentorIndustries, ...menteeIndustries])
    
    return Math.round((intersection.size / union.size) * 100)
  }

  private calculateSkillsMatch(mentorTech: string[], menteeTech: string[]): number {
    const mentorSkills = new Set(mentorTech)
    const menteeSkills = new Set(menteeTech)
    const intersection = new Set([...mentorSkills].filter(x => menteeSkills.has(x)))
    const union = new Set([...mentorSkills, ...menteeSkills])
    
    return Math.round((intersection.size / union.size) * 100)
  }

  private calculateGeographicProximity(mentorLocation?: string, menteeLocation?: string): number {
    if (!mentorLocation || !menteeLocation) return 50
    
    const mentorState = mentorLocation.split(', ')[1]
    const menteeState = menteeLocation.split(', ')[1]
    
    if (mentorState === menteeState) return 90
    if (mentorLocation === menteeLocation) return 100
    
    return faker.number.int({ min: 20, max: 70 })
  }

  private generateAchievements(userId: string, period: Date): { id: string; name: string; description: string; achievedAt: Date; category: "engagement" | "mentoring" | "networking" | "knowledge"; }[] {
    const achievements: { id: string; name: string; description: string; achievedAt: Date; category: "engagement" | "mentoring" | "networking" | "knowledge"; }[] = []
    const achievementTypes: { name: string; description: string; category: "engagement" | "mentoring" | "networking" | "knowledge"; }[] = [
      { name: 'First Meeting', description: 'Completed your first mentoring session', category: 'engagement' },
      { name: 'Consistent Mentor', description: '5 consecutive weeks of mentoring', category: 'mentoring' },
      { name: 'Highly Rated', description: 'Achieved 4.8+ average rating', category: 'mentoring' },
      { name: 'Quick Responder', description: 'Average response time under 2 hours', category: 'engagement' },
      { name: 'Knowledge Sharer', description: 'Shared 10+ resources with mentees', category: 'knowledge' },
      { name: 'Network Builder', description: 'Connected 5+ mentees with other mentors', category: 'networking' }
    ]
    
    // 30% chance of earning an achievement each period
    if (faker.datatype.boolean(0.3)) {
      const achievement = faker.helpers.arrayElement(achievementTypes)
      achievements.push({
        id: generateId('achievement'),
        ...achievement,
        achievedAt: faker.date.between({ from: period, to: new Date() })
      })
    }
    
    return achievements
  }

  private generateUtilizationRecommendations(riskScore: number, factors: any): string[] {
    const recommendations = []
    
    if (riskScore > 50) {
      recommendations.push('Consider reducing weekly availability to prevent burnout')
    }
    
    if (factors.decliningAvailability) {
      recommendations.push('Your availability has decreased - consider setting consistent weekly slots')
    }
    
    if (factors.increasingCancellations) {
      recommendations.push('High cancellation rate detected - ensure sufficient buffer time between meetings')
    }
    
    if (factors.decreasingRatings) {
      recommendations.push('Rating trend declining - consider asking for feedback from recent mentees')
    }
    
    if (riskScore <= 25) {
      recommendations.push('Great job maintaining consistent mentoring quality!')
    }
    
    return recommendations
  }

  private generateMatchRecommendations(factors: any): string[] {
    const recommendations = []
    
    if (factors.industryAlignment > 80) {
      recommendations.push('Strong industry alignment - leverage shared experiences')
    }
    
    if (factors.skillsMatch > 75) {
      recommendations.push('High technical overlap - focus on advanced skill development')
    }
    
    if (factors.experienceGap < 40) {
      recommendations.push('Consider pairing with a more senior mentor for this mentee')
    }
    
    if (factors.availabilitySync < 50) {
      recommendations.push('Schedule conflicts detected - consider asynchronous communication tools')
    }
    
    if (factors.personalityFit > 85) {
      recommendations.push('Excellent personality match - expect strong rapport building')
    }
    
    return recommendations
  }

  private generateReputationData(): void {
    this.generatePlatformAnalytics()
    this.generateUserMetrics()
    this.generateUtilizationData()
    this.generateMatchQuality()
  }

  getPlatformAnalytics(): MockAnalyticsData {
    return this.analyticsData!
  }

  getUserMetrics(userId: string): MockUserMetrics[] {
    return this.userMetrics.get(userId) || []
  }

  getLatestUserMetrics(userId: string): MockUserMetrics | null {
    const metrics = this.userMetrics.get(userId) || []
    return metrics.length > 0 ? metrics[metrics.length - 1] : null
  }

  getUtilizationData(mentorId: string): MockUtilizationData[] {
    return this.utilizationData.get(mentorId) || []
  }

  getLatestUtilization(mentorId: string): MockUtilizationData | null {
    const data = this.utilizationData.get(mentorId) || []
    return data.length > 0 ? data[data.length - 1] : null
  }

  getMatchQuality(matchId: string): MockMatchQuality | null {
    return this.matchQuality.get(matchId) || null
  }

  getAllMatchQualities(): MockMatchQuality[] {
    return Array.from(this.matchQuality.values())
  }

  getTopQualityMatches(limit = 10): MockMatchQuality[] {
    return Array.from(this.matchQuality.values())
      .sort((a, b) => b.qualityScore - a.qualityScore)
      .slice(0, limit)
  }

  getMentorUtilizationRisks(): MockUtilizationData[] {
    const allUtilization = Array.from(this.utilizationData.values()).flat()
    return allUtilization.filter(data => data.burnoutIndicators.riskScore > 50)
      .sort((a, b) => b.burnoutIndicators.riskScore - a.burnoutIndicators.riskScore)
  }

  resetReputationData(): void {
    this.analyticsData = null
    this.userMetrics.clear()
    this.utilizationData.clear()
    this.matchQuality.clear()
    this.generateReputationData()
  }
}

// Export singleton instance (backward compatibility wrapper)
const originalMockReputation = MockReputationGenerator.getInstance()

// Enhanced analytics with Austin tech ecosystem data
export const mockReputation = {
  getPlatformAnalytics(): MockAnalyticsData {
    const enhanced = enhancedAnalytics.getPlatformAnalytics()
    // Convert to original format for backward compatibility
    return {
      platform: enhanced.platform,
      timeframe: enhanced.timeframe,
      engagement: enhanced.engagement,
      matching: enhanced.matching
    } as MockAnalyticsData
  },
  
  getUserMetrics(userId: string): MockUserMetrics[] {
    const enhanced = enhancedAnalytics.getUserMetrics(userId)
    // Convert to original format
    return enhanced.map(metric => ({
      userId: metric.userId,
      period: metric.period,
      metrics: metric.metrics,
      goals: metric.goals,
      achievements: metric.achievements
        .filter(achievement => achievement.category !== 'austin-community')
        .map(achievement => ({
          id: achievement.id,
          name: achievement.name,
          description: achievement.description,
          achievedAt: achievement.achievedAt,
          category: achievement.category as "engagement" | "mentoring" | "networking" | "knowledge"
        }))
    }))
  },
  
  getLatestUserMetrics(userId: string): MockUserMetrics | null {
    const enhanced = enhancedAnalytics.getLatestUserMetrics(userId)
    if (!enhanced) return null
    
    return {
      userId: enhanced.userId,
      period: enhanced.period,
      metrics: enhanced.metrics,
      goals: enhanced.goals,
      achievements: enhanced.achievements
        .filter(achievement => achievement.category !== 'austin-community')
        .map(achievement => ({
          id: achievement.id,
          name: achievement.name,
          description: achievement.description,
          achievedAt: achievement.achievedAt,
          category: achievement.category as "engagement" | "mentoring" | "networking" | "knowledge"
        }))
    }
  },
  
  getUtilizationData(mentorId: string): MockUtilizationData[] {
    return originalMockReputation.getUtilizationData(mentorId)
  },
  
  getLatestUtilization(mentorId: string): MockUtilizationData | null {
    return originalMockReputation.getLatestUtilization(mentorId)
  },
  
  getMatchQuality(matchId: string): MockMatchQuality | null {
    return originalMockReputation.getMatchQuality(matchId)
  },
  
  getAllMatchQualities(): MockMatchQuality[] {
    return originalMockReputation.getAllMatchQualities()
  },
  
  getTopQualityMatches(limit = 10): MockMatchQuality[] {
    return originalMockReputation.getTopQualityMatches(limit)
  },
  
  getMentorUtilizationRisks(): MockUtilizationData[] {
    return originalMockReputation.getMentorUtilizationRisks()
  },
  
  resetReputationData(): void {
    enhancedAnalytics.resetAnalyticsData()
  }
}

// Also export the enhanced version directly
export { enhancedAnalytics }
export type { EnhancedAnalyticsData, EnhancedUserMetrics, EnhancedReputationScore }
