// Reputation Engine - Multi-factor scoring with real-time updates
import { mockUsers } from '@/lib/mocks/users'
import { mockProfiles, MockReputationScore } from '@/lib/mocks/profiles'
import { mockMeetings, type MockMeeting } from '@/lib/mocks/meetings'
import { mockReputation } from '@/lib/mocks/reputation'
import { logAuditEvent, AuditAction, AuditResource } from '@/lib/auth/audit'

export interface ReputationUpdate {
  userId: string
  factor: ReputationFactor
  value: number
  weight: number
  reason: string
  metadata?: Record<string, unknown>
}

export interface ReputationCalculationParams {
  attendanceWeight: number      // Default: 40%
  responseTimeWeight: number    // Default: 30%
  engagementWeight: number      // Default: 30%
}

export interface ReputationTrend {
  userId: string
  period: 'daily' | 'weekly' | 'monthly'
  startDate: Date
  endDate: Date
  trendDirection: 'improving' | 'stable' | 'declining'
  trendStrength: number // 0-1, how strong the trend is
  scores: Array<{
    date: Date
    score: number
    factors: {
      attendance: number
      responseTime: number
      engagement: number
    }
  }>
}

export interface ReputationInsights {
  userId: string
  currentScore: number
  percentile: number
  strengths: string[]
  improvementAreas: string[]
  recommendations: string[]
  trendAnalysis: ReputationTrend
  accessLevel: 'basic' | 'premium' | 'elite'
  nextMilestone: {
    score: number
    description: string
    benefit: string
  }
}

export enum ReputationFactor {
  MEETING_ATTENDANCE = 'meeting_attendance',
  RESPONSE_TIME = 'response_time', 
  PROFILE_ENGAGEMENT = 'profile_engagement',
  PEER_FEEDBACK = 'peer_feedback',
  PLATFORM_ACTIVITY = 'platform_activity',
  CANCELLATION_RATE = 'cancellation_rate',
  MESSAGE_QUALITY = 'message_quality'
}

class ReputationEngine {
  private static instance: ReputationEngine

  private reputationHistory: Map<string, Array<{
    timestamp: Date
    score: number
    factors: Record<string, number>
    reason: string
  }>> = new Map()

  // Scoring weights configuration
  private defaultWeights: ReputationCalculationParams = {
    attendanceWeight: 0.4,
    responseTimeWeight: 0.3,
    engagementWeight: 0.3
  }

  constructor() {
    // Constructor simplified - using logAuditEvent function directly
  }

  static getInstance(): ReputationEngine {
    if (!ReputationEngine.instance) {
      ReputationEngine.instance = new ReputationEngine()
    }
    return ReputationEngine.instance
  }

  /**
   * Calculate comprehensive reputation score for a user
   */
  calculateUserReputation(userId: string, params?: Partial<ReputationCalculationParams>): MockReputationScore {
    const weights = { ...this.defaultWeights, ...params }
    const user = mockUsers.getUserById(userId)
    
    if (!user) {
      throw new Error(`User ${userId} not found`)
    }

    // Get user activity data
    const userMetrics = mockReputation.getLatestUserMetrics(userId)
    const utilization = user.role === 'mentor' ? mockReputation.getLatestUtilization(userId) : null
    const meetings = mockMeetings.getAllMeetings().filter(m => 
      m.mentorId === userId || m.menteeId === userId
    )

    // Calculate individual factor scores
    const attendanceScore = this.calculateAttendanceScore(userId, meetings)
    const responseTimeScore = this.calculateResponseTimeScore(userId, userMetrics)
    const engagementScore = this.calculateEngagementScore(userId, userMetrics, utilization)

    // Calculate weighted overall score (5.0-9.0 scale)
    const baseScore = (
      attendanceScore * weights.attendanceWeight +
      responseTimeScore * weights.responseTimeWeight +
      engagementScore * weights.engagementWeight
    )

    // Scale to 5.0-9.0 range
    const overallScore = 5.0 + (baseScore * 4.0)

    // Determine trend based on recent history
    const trend = this.calculateTrend(userId)

    // Calculate percentile
    const percentile = this.calculatePercentile(overallScore, user.role)

    const reputationScore: MockReputationScore = {
      userId,
      overallScore: Math.round(overallScore * 10) / 10,
      components: {
        attendanceRate: Math.round(attendanceScore * 100),
        averageRating: userMetrics?.metrics.averageRating || 4.0,
        responseTimeHours: userMetrics?.metrics.responseTime || 24,
        meetingsCompleted: userMetrics?.metrics.meetingsCompleted || 0,
        profileCompleteness: this.calculateProfileCompleteness(userId),
        peerEndorsements: this.calculatePeerEndorsements(userId)
      },
      trend: trend.trendDirection,
      percentile,
      lastCalculated: new Date(),
      history: this.getReputationHistory(userId, 30) // Last 30 days
    }

    // Store in history
    this.storeReputationUpdate(userId, reputationScore, 'periodic_calculation')

    // Log audit event
    logAuditEvent({
      user,
      action: AuditAction.REPUTATION_UPDATE,
      resource: AuditResource.REPUTATION,
      resourceId: userId,
      details: {
        newScore: overallScore,
        components: reputationScore.components,
        trend: trend.trendDirection
      }
    })

    return reputationScore
  }

  /**
   * Calculate meeting attendance score (0-1)
   */
  private calculateAttendanceScore(userId: string, meetings: MockMeeting[]): number {
    const userMeetings = meetings.filter(m => m.mentorId === userId || m.menteeId === userId)
    if (userMeetings.length === 0) return 0.7 // Default for new users

    const completedMeetings = userMeetings.filter(m => m.status === 'completed')
    const cancelledMeetings = userMeetings.filter(m => m.status === 'cancelled')
    
    const attendanceRate = completedMeetings.length / userMeetings.length
    const cancellationPenalty = (cancelledMeetings.length / userMeetings.length) * 0.5
    
    return Math.max(0, Math.min(1, attendanceRate - cancellationPenalty))
  }

  /**
   * Calculate response time score (0-1)
   */
  private calculateResponseTimeScore(userId: string, userMetrics: any): number {
    if (!userMetrics) return 0.7 // Default for new users

    const responseTimeHours = userMetrics.metrics.responseTime || 24
    
    // Score based on response time: excellent (<2h), good (<6h), fair (<24h), poor (>24h)
    if (responseTimeHours <= 2) return 1.0
    if (responseTimeHours <= 6) return 0.8
    if (responseTimeHours <= 24) return 0.6
    if (responseTimeHours <= 48) return 0.4
    return 0.2
  }

  /**
   * Calculate profile engagement score (0-1)
   */
  private calculateEngagementScore(userId: string, userMetrics: any, utilization: any): number {
    if (!userMetrics) return 0.5 // Default for new users

    const metrics = userMetrics.metrics
    let score = 0

    // Profile activity (30%)
    const profileViews = Math.min(metrics.profileViews / 20, 1) * 0.3
    
    // Message activity (25%)
    const messageScore = Math.min(metrics.messagesExchanged / 50, 1) * 0.25
    
    // Platform usage (25%)
    const activeHours = Math.min(metrics.activeHours / 40, 1) * 0.25
    
    // Match acceptance rate (20%)
    const matchAcceptanceRate = metrics.matchRequests > 0 ? 
      metrics.matchesAccepted / metrics.matchRequests : 0.5
    const matchScore = matchAcceptanceRate * 0.2

    score = profileViews + messageScore + activeHours + matchScore

    // Bonus for mentors with good utilization
    if (utilization) {
      const utilizationBonus = utilization.metrics.utilizationRate * 0.1
      score = Math.min(1, score + utilizationBonus)
    }

    return score
  }

  /**
   * Calculate profile completeness score
   */
  private calculateProfileCompleteness(userId: string): number {
    const user = mockUsers.getUserById(userId)
    if (!user) return 0

    let completeness = 0
    const _maxPoints = 100

    // Basic info (40 points)
    if (user.bio) completeness += 15
    if (user.location) completeness += 10
    if (user.company) completeness += 15

    // Skills & expertise (30 points)
    if (user.technologies?.length > 0) completeness += 15
    if (user.expertiseAreas?.length > 0) completeness += 15

    // Additional info (30 points)
    if (user.industries?.length > 0) completeness += 10
    if (user.yearsExperience && user.yearsExperience > 0) completeness += 10
    if (user.linkedinUrl) completeness += 10

    return Math.round(completeness)
  }

  /**
   * Calculate peer endorsements
   */
  private calculatePeerEndorsements(userId: string): number {
    // Mock calculation based on user activity
    const userMetrics = mockReputation.getLatestUserMetrics(userId)
    if (!userMetrics) return 0

    return Math.min(20, userMetrics.metrics.averageRating * 3)
  }

  /**
   * Calculate user's percentile ranking
   */
  private calculatePercentile(score: number, role: string): number {
    const allScores = mockProfiles.getAllReputationScores()
      .filter(r => {
        const user = mockUsers.getUserById(r.userId)
        return user?.role === role
      })
      .map(r => r.overallScore)

    if (allScores.length === 0) return 50

    const lowerScores = allScores.filter(s => s < score).length
    return Math.round((lowerScores / allScores.length) * 100)
  }

  /**
   * Calculate reputation trend
   */
  private calculateTrend(userId: string): ReputationTrend {
    const history = this.getReputationHistory(userId, 30)
    
    if (history.length < 3) {
      return {
        userId,
        period: 'monthly',
        startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        endDate: new Date(),
        trendDirection: 'stable',
        trendStrength: 0,
        scores: history.map(h => ({
          date: h.date,
          score: h.score,
          factors: {
            attendance: 0.8,
            responseTime: 0.7,
            engagement: 0.6
          }
        }))
      }
    }

    const recent = history.slice(-7) // Last 7 data points
    const older = history.slice(0, Math.max(1, history.length - 7))
    
    const recentAvg = recent.reduce((sum, h) => sum + h.score, 0) / recent.length
    const olderAvg = older.reduce((sum, h) => sum + h.score, 0) / older.length
    
    const change = recentAvg - olderAvg
    const changePercent = Math.abs(change) / olderAvg

    let trendDirection: 'improving' | 'stable' | 'declining'
    if (change > 0.1) trendDirection = 'improving'
    else if (change < -0.1) trendDirection = 'declining'
    else trendDirection = 'stable'

    return {
      userId,
      period: 'monthly',
      startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      endDate: new Date(),
      trendDirection,
      trendStrength: changePercent,
      scores: history.map(h => ({
        date: h.date,
        score: h.score,
        factors: {
          attendance: 0.8,
          responseTime: 0.7,
          engagement: 0.6
        }
      }))
    }
  }

  /**
   * Get reputation history for a user
   */
  private getReputationHistory(userId: string, days: number): Array<{ date: Date; score: number }> {
    const existingReputation = mockProfiles.getReputationScore(userId)
    if (!existingReputation?.history) {
      // Generate some mock history for demonstration
      const history = []
      for (let i = days; i >= 0; i -= 3) {
        const date = new Date()
        date.setDate(date.getDate() - i)
        history.push({
          date,
          score: 5.0 + Math.random() * 3.5 + (Math.random() - 0.5) * 0.5
        })
      }
      return history
    }
    
    return existingReputation.history
  }

  /**
   * Store reputation update in history
   */
  private storeReputationUpdate(userId: string, reputation: MockReputationScore, reason: string): void {
    const userHistory = this.reputationHistory.get(userId) || []
    
    userHistory.push({
      timestamp: new Date(),
      score: reputation.overallScore,
      factors: {
        attendance: reputation.components.attendanceRate / 100,
        responseTime: reputation.components.responseTimeHours,
        engagement: reputation.components.profileCompleteness / 100
      },
      reason
    })

    // Keep only last 100 entries
    if (userHistory.length > 100) {
      userHistory.splice(0, userHistory.length - 100)
    }

    this.reputationHistory.set(userId, userHistory)
  }

  /**
   * Process real-time reputation update
   */
  async processReputationUpdate(update: ReputationUpdate): Promise<MockReputationScore> {
    const { userId, factor, value, weight, reason, metadata } = update
    const user = mockUsers.getUserById(userId)
    
    if (!user) {
      throw new Error(`User ${userId} not found`)
    }

    // Log the update
    logAuditEvent({
      user,
      action: AuditAction.REPUTATION_UPDATE,
      resource: AuditResource.REPUTATION,
      resourceId: userId,
      details: {
        factor,
        value,
        weight,
        reason,
        metadata
      }
    })

    // Recalculate reputation with the new data
    const newReputation = this.calculateUserReputation(userId)

    // Update the profiles mock with new reputation
    mockProfiles.updateReputationScore(userId, newReputation)

    return newReputation
  }

  /**
   * Generate comprehensive reputation insights
   */
  generateInsights(userId: string): ReputationInsights {
    const reputation = mockProfiles.getReputationScore(userId)
    const user = mockUsers.getUserById(userId)
    
    if (!reputation || !user) {
      throw new Error(`User ${userId} not found or no reputation data`)
    }

    const trend = this.calculateTrend(userId)
    const percentile = this.calculatePercentile(reputation.overallScore, user.role)

    // Determine access level
    let accessLevel: 'basic' | 'premium' | 'elite'
    if (reputation.overallScore >= 8.5) accessLevel = 'elite'
    else if (reputation.overallScore >= 7.5) accessLevel = 'premium'
    else accessLevel = 'basic'

    // Generate strengths
    const strengths = []
    if (reputation.components.attendanceRate >= 90) strengths.push('Excellent meeting attendance')
    if (reputation.components.responseTimeHours <= 6) strengths.push('Very responsive communication')
    if (reputation.components.profileCompleteness >= 90) strengths.push('Comprehensive profile')
    if (reputation.components.averageRating >= 4.5) strengths.push('Highly rated by peers')

    // Generate improvement areas
    const improvementAreas = []
    if (reputation.components.attendanceRate < 80) improvementAreas.push('Meeting attendance consistency')
    if (reputation.components.responseTimeHours > 24) improvementAreas.push('Response time speed')
    if (reputation.components.profileCompleteness < 70) improvementAreas.push('Profile completeness')
    if (reputation.components.averageRating < 4.0) improvementAreas.push('Session quality and feedback')

    // Generate recommendations
    const recommendations = []
    if (reputation.components.attendanceRate < 85) {
      recommendations.push('Maintain consistent meeting attendance to boost reputation')
    }
    if (reputation.components.responseTimeHours > 12) {
      recommendations.push('Respond to messages within 6 hours for better matching')
    }
    if (reputation.components.profileCompleteness < 80) {
      recommendations.push('Complete your profile to attract better matches')
    }

    // Next milestone
    let nextMilestone
    if (reputation.overallScore < 7.5) {
      nextMilestone = {
        score: 7.5,
        description: 'Premium Member Status',
        benefit: 'Access to premium mentor features and priority matching'
      }
    } else if (reputation.overallScore < 8.5) {
      nextMilestone = {
        score: 8.5,
        description: 'Elite Member Status',
        benefit: 'Exclusive access to top-tier mentors and advanced features'
      }
    } else {
      nextMilestone = {
        score: 9.0,
        description: 'Platform Ambassador',
        benefit: 'Recognition as a platform leader and mentoring opportunities'
      }
    }

    return {
      userId,
      currentScore: reputation.overallScore,
      percentile,
      strengths,
      improvementAreas,
      recommendations,
      trendAnalysis: trend,
      accessLevel,
      nextMilestone
    }
  }

  /**
   * Bulk recalculate reputation for all users
   */
  async bulkRecalculateReputation(userIds?: string[]): Promise<Map<string, MockReputationScore>> {
    const users = userIds ? 
      userIds.map(id => mockUsers.getUserById(id)).filter(Boolean) :
      mockUsers.getAllUsers()

    const results = new Map<string, MockReputationScore>()

    for (const user of users) {
      if (!user) continue
      try {
        const reputation = this.calculateUserReputation(user.id)
        mockProfiles.updateReputationScore(user.id, reputation)
        results.set(user.id, reputation)
      } catch (error) {
        console.error(`Failed to calculate reputation for user ${user.id}:`, error)
      }
    }

    console.log(`✅ Bulk recalculated reputation for ${results.size} users`)
    return results
  }

  /**
   * Get reputation-based access controls
   */
  getAccessControls(userId: string): {
    canAccessPremiumMentors: boolean
    canSetMinimumRequirements: boolean
    maxDailyMatches: number
    priorityMatching: boolean
  } {
    const reputation = mockProfiles.getReputationScore(userId)
    const user = mockUsers.getUserById(userId)
    
    if (!reputation || !user) {
      return {
        canAccessPremiumMentors: false,
        canSetMinimumRequirements: false,
        maxDailyMatches: 5,
        priorityMatching: false
      }
    }

    return {
      canAccessPremiumMentors: reputation.overallScore >= 7.0,
      canSetMinimumRequirements: user.role === 'mentor' && reputation.overallScore >= 8.0,
      maxDailyMatches: reputation.overallScore >= 8.5 ? 20 : reputation.overallScore >= 7.5 ? 15 : 10,
      priorityMatching: reputation.overallScore >= 8.0
    }
  }

  /**
   * Reset reputation engine data
   */
  reset(): void {
    this.reputationHistory.clear()
    console.log('✅ Reputation engine reset')
  }
}

export const reputationEngine = ReputationEngine.getInstance()
