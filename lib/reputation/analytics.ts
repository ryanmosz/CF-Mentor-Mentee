// Reputation Analytics and Real-time Updates
import { reputationEngine, ReputationInsights } from './engine'
import { mockUsers } from '@/lib/mocks/users'
import { mockProfiles } from '@/lib/mocks/profiles'

export interface ReputationAnalytics {
  overview: {
    totalUsers: number
    averageScore: number
    scoreDistribution: Record<string, number>
    topPerformers: Array<{
      userId: string
      name: string
      score: number
      role: string
    }>
    improvementOpportunities: Array<{
      userId: string
      name: string
      score: number
      mainIssue: string
    }>
  }
  trends: {
    scoreChanges: {
      improving: number
      stable: number
      declining: number
    }
    factorAnalysis: {
      attendance: { average: number; trend: 'up' | 'down' | 'stable' }
      responseTime: { average: number; trend: 'up' | 'down' | 'stable' }
      engagement: { average: number; trend: 'up' | 'down' | 'stable' }
    }
  }
  cohortAnalysis: {
    mentors: {
      averageScore: number
      distribution: Record<string, number>
      topIssues: string[]
    }
    mentees: {
      averageScore: number
      distribution: Record<string, number>
      topIssues: string[]
    }
  }
  predictions: {
    usersAtRisk: Array<{
      userId: string
      name: string
      currentScore: number
      predictedScore: number
      riskFactors: string[]
    }>
    risingStars: Array<{
      userId: string
      name: string
      currentScore: number
      predictedScore: number
      strengthFactors: string[]
    }>
  }
}

export interface ReputationMetrics {
  userId: string
  timestamp: Date
  metrics: {
    overallScore: number
    components: {
      attendance: number
      responseTime: number
      engagement: number
    }
    rank: number
    percentile: number
    trend: 'improving' | 'stable' | 'declining'
  }
}

export interface ReputationAlert {
  id: string
  userId: string
  type: 'improvement' | 'decline' | 'milestone' | 'risk'
  severity: 'low' | 'medium' | 'high'
  title: string
  message: string
  actionRequired: boolean
  metadata: Record<string, unknown>
  createdAt: Date
}

class ReputationAnalyticsEngine {
  private static instance: ReputationAnalyticsEngine
  private metricsHistory: Map<string, ReputationMetrics[]> = new Map()
  private activeAlerts: Map<string, ReputationAlert[]> = new Map()
  private realtimeSubscribers: Map<string, Function[]> = new Map()

  static getInstance(): ReputationAnalyticsEngine {
    if (!ReputationAnalyticsEngine.instance) {
      ReputationAnalyticsEngine.instance = new ReputationAnalyticsEngine()
    }
    return ReputationAnalyticsEngine.instance
  }

  /**
   * Generate comprehensive platform reputation analytics
   */
  generatePlatformAnalytics(): ReputationAnalytics {
    const allUsers = mockUsers.getAllUsers().filter(u => u.status === 'active')
    const allScores = allUsers.map(user => {
      const reputation = mockProfiles.getReputationScore(user.id)
      return {
        userId: user.id,
        name: `${user.firstName} ${user.lastName}`,
        role: user.role,
        score: reputation?.overallScore || 5.0,
        reputation
      }
    })

    // Overview analytics
    const totalUsers = allUsers.length
    const averageScore = allScores.reduce((sum, u) => sum + u.score, 0) / totalUsers
    
    // Score distribution
    const scoreDistribution = {
      '5.0-6.0': 0,
      '6.0-7.0': 0,
      '7.0-8.0': 0,
      '8.0-9.0': 0
    }
    
    allScores.forEach(user => {
      if (user.score < 6.0) scoreDistribution['5.0-6.0']++
      else if (user.score < 7.0) scoreDistribution['6.0-7.0']++
      else if (user.score < 8.0) scoreDistribution['7.0-8.0']++
      else scoreDistribution['8.0-9.0']++
    })

    // Top performers
    const topPerformers = allScores
      .sort((a, b) => b.score - a.score)
      .slice(0, 10)
      .map(user => ({
        userId: user.userId,
        name: user.name,
        score: user.score,
        role: user.role
      }))

    // Improvement opportunities
    const improvementOpportunities = allScores
      .filter(user => user.score < 6.5)
      .sort((a, b) => a.score - b.score)
      .slice(0, 10)
      .map(user => ({
        userId: user.userId,
        name: user.name,
        score: user.score,
        mainIssue: this.identifyMainIssue(user.reputation)
      }))

    // Trend analysis
    const trendsData = this.analyzeTrends(allScores)
    
    // Cohort analysis
    const mentors = allScores.filter(u => u.role === 'mentor')
    const mentees = allScores.filter(u => u.role === 'mentee')

    const cohortAnalysis = {
      mentors: this.analyzeCohort(mentors),
      mentees: this.analyzeCohort(mentees)
    }

    // Predictions
    const predictions = this.generatePredictions(allScores)

    return {
      overview: {
        totalUsers,
        averageScore: Math.round(averageScore * 10) / 10,
        scoreDistribution,
        topPerformers,
        improvementOpportunities
      },
      trends: trendsData,
      cohortAnalysis,
      predictions
    }
  }

  /**
   * Analyze trends across the platform
   */
  private analyzeTrends(allScores: unknown[]): ReputationAnalytics['trends'] {
    const scoreChanges = {
      improving: 0,
      stable: 0,
      declining: 0
    }

    allScores.forEach((user: any) => {
      const trend = user.reputation?.trend || 'stable'
      if (trend in scoreChanges) {
        scoreChanges[trend as keyof typeof scoreChanges]++
      }
    })

    // Mock factor analysis (in production, this would analyze historical data)
    const factorAnalysis = {
      attendance: { average: 85, trend: 'stable' as const },
      responseTime: { average: 18, trend: 'up' as const },
      engagement: { average: 78, trend: 'up' as const }
    }

    return {
      scoreChanges,
      factorAnalysis
    }
  }

  /**
   * Analyze a specific cohort (mentors or mentees)
   */
  private analyzeCohort(cohort: Array<{ score: number; [key: string]: unknown }>): {
    averageScore: number
    distribution: Record<string, number>
    topIssues: string[]
  } {
    const averageScore = cohort.reduce((sum, u) => sum + u.score, 0) / cohort.length

    const distribution = {
      'Excellent (8.0+)': cohort.filter(u => u.score >= 8.0).length,
      'Good (7.0-7.9)': cohort.filter(u => u.score >= 7.0 && u.score < 8.0).length,
      'Fair (6.0-6.9)': cohort.filter(u => u.score >= 6.0 && u.score < 7.0).length,
      'Needs Improvement (<6.0)': cohort.filter(u => u.score < 6.0).length
    }

    // Identify top issues by analyzing low-scoring users
    const topIssues = this.identifyTopIssues(cohort.filter(u => u.score < 7.0))

    return {
      averageScore: Math.round(averageScore * 10) / 10,
      distribution,
      topIssues
    }
  }

  /**
   * Generate predictive insights
   */
  private generatePredictions(allScores: Array<{ score: number; userId: string; name: string; reputation?: any; [key: string]: unknown }>): ReputationAnalytics['predictions'] {
    // Users at risk (declining trends, low engagement)
    const usersAtRisk = allScores
      .filter(user => {
        const rep = user.reputation
        return rep?.trend === 'declining' || 
               rep?.components.attendanceRate < 70 ||
               rep?.components.responseTimeHours > 48
      })
      .slice(0, 10)
      .map(user => ({
        userId: user.userId,
        name: user.name,
        currentScore: user.score,
        predictedScore: Math.max(5.0, user.score - 0.5),
        riskFactors: this.identifyRiskFactors(user.reputation)
      }))

    // Rising stars (improving trends, high engagement)
    const risingStars = allScores
      .filter(user => {
        const rep = user.reputation
        return rep?.trend === 'improving' &&
               rep?.components.attendanceRate > 85 &&
               rep?.components.responseTimeHours < 12
      })
      .slice(0, 10)
      .map(user => ({
        userId: user.userId,
        name: user.name,
        currentScore: user.score,
        predictedScore: Math.min(9.0, user.score + 0.3),
        strengthFactors: this.identifyStrengthFactors(user.reputation)
      }))

    return {
      usersAtRisk,
      risingStars
    }
  }

  /**
   * Identify main issue for a user
   */
  private identifyMainIssue(reputation: any): string {
    if (!reputation) return 'No reputation data'
    
    const { components } = reputation
    if (components.attendanceRate < 70) return 'Poor meeting attendance'
    if (components.responseTimeHours > 48) return 'Slow response times'
    if (components.profileCompleteness < 50) return 'Incomplete profile'
    if (components.averageRating < 3.5) return 'Low peer ratings'
    
    return 'Multiple factors'
  }

  /**
   * Identify top issues across a cohort
   */
  private identifyTopIssues(lowScoringUsers: Array<{ reputation?: unknown; [key: string]: unknown }>): string[] {
    const issueCount = new Map<string, number>()
    
    lowScoringUsers.forEach(user => {
      const issue = this.identifyMainIssue(user.reputation)
      issueCount.set(issue, (issueCount.get(issue) || 0) + 1)
    })

    return Array.from(issueCount.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([issue]) => issue)
  }

  /**
   * Identify risk factors for predictions
   */
  private identifyRiskFactors(reputation: any): string[] {
    const factors = []
    if (!reputation) return ['No reputation data']

    const { components } = reputation
    if (components.attendanceRate < 80) factors.push('Low attendance rate')
    if (components.responseTimeHours > 24) factors.push('Slow response times')
    if (components.averageRating < 4.0) factors.push('Declining peer ratings')
    if (reputation.trend === 'declining') factors.push('Negative trend')

    return factors
  }

  /**
   * Identify strength factors for rising stars
   */
  private identifyStrengthFactors(reputation: any): string[] {
    const factors = []
    if (!reputation) return []

    const { components } = reputation
    if (components.attendanceRate > 90) factors.push('Excellent attendance')
    if (components.responseTimeHours < 6) factors.push('Very responsive')
    if (components.averageRating > 4.5) factors.push('Highly rated')
    if (reputation.trend === 'improving') factors.push('Positive momentum')

    return factors
  }

  /**
   * Record reputation metrics for historical tracking
   */
  recordMetrics(userId: string, metrics: ReputationMetrics): void {
    const userHistory = this.metricsHistory.get(userId) || []
    userHistory.push(metrics)

    // Keep only last 90 days of metrics
    const cutoffDate = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
    const filteredHistory = userHistory.filter(m => m.timestamp > cutoffDate)

    this.metricsHistory.set(userId, filteredHistory)

    // Check for alerts
    this.checkForAlerts(userId, metrics)

    // Notify real-time subscribers
    this.notifySubscribers(userId, metrics)
  }

  /**
   * Check for reputation alerts
   */
  private checkForAlerts(userId: string, metrics: ReputationMetrics): void {
    const alerts: ReputationAlert[] = []
    const user = mockUsers.getUserById(userId)
    
    if (!user) return

    // Score decline alert
    if (metrics.metrics.trend === 'declining' && metrics.metrics.overallScore < 6.0) {
      alerts.push({
        id: `${userId}-decline-${Date.now()}`,
        userId,
        type: 'decline',
        severity: 'high',
        title: 'Reputation Score Declining',
        message: `Your reputation has dropped to ${metrics.metrics.overallScore}. Take action to improve your standing.`,
        actionRequired: true,
        metadata: { score: metrics.metrics.overallScore },
        createdAt: new Date()
      })
    }

    // Milestone achievement
    if (metrics.metrics.overallScore >= 8.0 && metrics.metrics.percentile >= 90) {
      alerts.push({
        id: `${userId}-milestone-${Date.now()}`,
        userId,
        type: 'milestone',
        severity: 'low',
        title: 'Elite Status Achieved!',
        message: `Congratulations! You've reached elite status with a ${metrics.metrics.overallScore} reputation score.`,
        actionRequired: false,
        metadata: { score: metrics.metrics.overallScore, percentile: metrics.metrics.percentile },
        createdAt: new Date()
      })
    }

    // Store alerts
    if (alerts.length > 0) {
      const userAlerts = this.activeAlerts.get(userId) || []
      userAlerts.push(...alerts)
      this.activeAlerts.set(userId, userAlerts)
    }
  }

  /**
   * Subscribe to real-time reputation updates
   */
  subscribe(userId: string, callback: Function): () => void {
    const subscribers = this.realtimeSubscribers.get(userId) || []
    subscribers.push(callback)
    this.realtimeSubscribers.set(userId, subscribers)

    // Return unsubscribe function
    return () => {
      const updatedSubscribers = this.realtimeSubscribers.get(userId) || []
      const index = updatedSubscribers.indexOf(callback)
      if (index > -1) {
        updatedSubscribers.splice(index, 1)
        this.realtimeSubscribers.set(userId, updatedSubscribers)
      }
    }
  }

  /**
   * Notify subscribers of updates
   */
  private notifySubscribers(userId: string, metrics: ReputationMetrics): void {
    const subscribers = this.realtimeSubscribers.get(userId) || []
    subscribers.forEach(callback => {
      try {
        callback(metrics)
      } catch (error) {
        console.error('Error notifying reputation subscriber:', error)
      }
    })
  }

  /**
   * Get user's reputation alerts
   */
  getAlerts(userId: string): ReputationAlert[] {
    return this.activeAlerts.get(userId) || []
  }

  /**
   * Dismiss an alert
   */
  dismissAlert(userId: string, alertId: string): boolean {
    const userAlerts = this.activeAlerts.get(userId) || []
    const index = userAlerts.findIndex(alert => alert.id === alertId)
    
    if (index > -1) {
      userAlerts.splice(index, 1)
      this.activeAlerts.set(userId, userAlerts)
      return true
    }
    
    return false
  }

  /**
   * Get reputation metrics history
   */
  getMetricsHistory(userId: string, days = 30): ReputationMetrics[] {
    const history = this.metricsHistory.get(userId) || []
    const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000)
    
    return history.filter(m => m.timestamp > cutoffDate)
  }

  /**
   * Generate reputation report for a user
   */
  generateUserReport(userId: string): {
    insights: ReputationInsights
    metrics: ReputationMetrics[]
    alerts: ReputationAlert[]
    recommendations: string[]
  } {
    const insights = reputationEngine.generateInsights(userId)
    const metrics = this.getMetricsHistory(userId, 30)
    const alerts = this.getAlerts(userId)
    
    const recommendations = [
      ...insights.recommendations,
      'Schedule regular check-ins to maintain engagement',
      'Complete your profile to improve discoverability',
      'Respond to messages within 6 hours for better matching'
    ]

    return {
      insights,
      metrics,
      alerts,
      recommendations
    }
  }

  /**
   * Reset analytics data
   */
  reset(): void {
    this.metricsHistory.clear()
    this.activeAlerts.clear()
    this.realtimeSubscribers.clear()
    console.log('✅ Reputation analytics reset')
  }
}

export const reputationAnalytics = ReputationAnalyticsEngine.getInstance()
