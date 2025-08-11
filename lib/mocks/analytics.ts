// Mock Analytics and KPI Data
import { faker } from '@faker-js/faker'
import { generateId, getRandomElement } from './utils'
import { mockUsers } from './users'
import { mockMeetings } from './meetings'
import { mockReputation } from './reputation'

export interface MockKPIData {
  id: string
  name: string
  value: number
  target: number
  unit: string
  trend: 'up' | 'down' | 'stable'
  changePercent: number
  period: 'daily' | 'weekly' | 'monthly' | 'quarterly'
  category: 'engagement' | 'growth' | 'satisfaction' | 'retention' | 'quality'
  lastUpdated: Date
  history: Array<{
    date: Date
    value: number
  }>
}

export interface MockCohortAnalysis {
  cohortId: string
  name: string
  startDate: Date
  size: number
  retention: Array<{
    week: number
    activeUsers: number
    retentionRate: number
  }>
  meetingCompletion: Array<{
    week: number
    averageMeetings: number
    completionRate: number
  }>
  satisfaction: Array<{
    week: number
    averageRating: number
    npsScore: number
  }>
  demographics: {
    mentorMenteeRatio: number
    industryDistribution: Record<string, number>
    experienceLevels: Record<string, number>
    geographicDistribution: Record<string, number>
  }
}

export interface MockFunnelData {
  stage: string
  count: number
  conversionRate: number
  dropoffReasons?: Array<{
    reason: string
    percentage: number
  }>
}

export interface MockSegmentAnalysis {
  segmentId: string
  name: string
  criteria: string
  size: number
  characteristics: {
    averageSessionsPerWeek: number
    averageSessionDuration: number
    averageRating: number
    retentionRate: number
    lifetimeValue: number
  }
  trends: Array<{
    metric: string
    trend: 'improving' | 'stable' | 'declining'
    changePercent: number
  }>
}

class MockAnalyticsGenerator {
  private static instance: MockAnalyticsGenerator
  private kpiData: MockKPIData[] = []
  private cohortAnalysis: MockCohortAnalysis[] = []
  private funnelData: MockFunnelData[] = []
  private segmentAnalysis: MockSegmentAnalysis[] = []

  static getInstance(): MockAnalyticsGenerator {
    if (!MockAnalyticsGenerator.instance) {
      MockAnalyticsGenerator.instance = new MockAnalyticsGenerator()
      MockAnalyticsGenerator.instance.generateAnalyticsData()
    }
    return MockAnalyticsGenerator.instance
  }

  private generateKPIs(): void {
    const kpiDefinitions = [
      // Engagement KPIs
      {
        name: 'Daily Active Users',
        target: 150,
        unit: 'users',
        category: 'engagement',
        period: 'daily',
        baseValue: 135
      },
      {
        name: 'Weekly Meeting Sessions',
        target: 80,
        unit: 'sessions',
        category: 'engagement', 
        period: 'weekly',
        baseValue: 73
      },
      {
        name: 'Average Session Duration',
        target: 60,
        unit: 'minutes',
        category: 'engagement',
        period: 'weekly',
        baseValue: 57
      },
      
      // Growth KPIs
      {
        name: 'New User Signups',
        target: 25,
        unit: 'users',
        category: 'growth',
        period: 'weekly',
        baseValue: 22
      },
      {
        name: 'Mentor-Mentee Match Rate',
        target: 85,
        unit: '%',
        category: 'growth',
        period: 'weekly',
        baseValue: 78
      },
      {
        name: 'Platform Growth Rate',
        target: 15,
        unit: '%',
        category: 'growth',
        period: 'monthly',
        baseValue: 12
      },
      
      // Satisfaction KPIs
      {
        name: 'Average Meeting Rating',
        target: 4.5,
        unit: 'stars',
        category: 'satisfaction',
        period: 'weekly',
        baseValue: 4.3
      },
      {
        name: 'Net Promoter Score',
        target: 70,
        unit: 'points',
        category: 'satisfaction',
        period: 'monthly',
        baseValue: 67
      },
      {
        name: 'Support Ticket Resolution',
        target: 95,
        unit: '%',
        category: 'satisfaction',
        period: 'weekly',
        baseValue: 91
      },
      
      // Retention KPIs
      {
        name: '30-Day User Retention',
        target: 75,
        unit: '%',
        category: 'retention',
        period: 'monthly',
        baseValue: 71
      },
      {
        name: 'Mentor Retention Rate',
        target: 85,
        unit: '%',
        category: 'retention',
        period: 'quarterly',
        baseValue: 82
      },
      {
        name: 'Repeat Session Rate',
        target: 60,
        unit: '%',
        category: 'retention',
        period: 'monthly',
        baseValue: 56
      },
      
      // Quality KPIs
      {
        name: 'Session Completion Rate',
        target: 90,
        unit: '%',
        category: 'quality',
        period: 'weekly',
        baseValue: 87
      },
      {
        name: 'Mentor Response Time',
        target: 4,
        unit: 'hours',
        category: 'quality',
        period: 'weekly',
        baseValue: 6
      },
      {
        name: 'Profile Completeness',
        target: 85,
        unit: '%',
        category: 'quality',
        period: 'weekly',
        baseValue: 78
      }
    ]

    this.kpiData = kpiDefinitions.map(kpi => {
      const history = this.generateKPIHistory(kpi.baseValue, 30)
      const latestValue = history[history.length - 1].value
      const previousValue = history[history.length - 8]?.value || latestValue // Week-over-week
      
      let trend: 'up' | 'down' | 'stable' = 'stable'
      const changePercent = ((latestValue - previousValue) / previousValue) * 100
      
      if (Math.abs(changePercent) < 2) {
        trend = 'stable'
      } else if (changePercent > 0) {
        trend = kpi.name === 'Mentor Response Time' ? 'down' : 'up' // Lower response time is better
      } else {
        trend = kpi.name === 'Mentor Response Time' ? 'up' : 'down'
      }

      return {
        id: generateId('kpi'),
        name: kpi.name,
        value: latestValue,
        target: kpi.target,
        unit: kpi.unit,
        trend,
        changePercent: Math.abs(changePercent),
        period: kpi.period as 'daily' | 'weekly' | 'monthly' | 'quarterly',
        category: kpi.category as 'engagement' | 'growth' | 'satisfaction' | 'retention' | 'quality',
        lastUpdated: new Date(),
        history
      }
    })
  }

  private generateKPIHistory(baseValue: number, days: number): Array<{ date: Date; value: number }> {
    const history = []
    let currentValue = baseValue
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      
      // Add some realistic variation
      const variation = faker.number.float({ min: -0.1, max: 0.1 })
      currentValue = Math.max(0, currentValue * (1 + variation))
      
      history.push({
        date: new Date(date),
        value: Math.round(currentValue * 100) / 100
      })
    }
    
    return history
  }

  private generateCohortAnalysis(): void {
    const cohorts = [
      { name: 'Q1 2024 Cohort', startDate: new Date('2024-01-01'), size: 85 },
      { name: 'Q2 2024 Cohort', startDate: new Date('2024-04-01'), size: 92 },
      { name: 'Q3 2024 Cohort', startDate: new Date('2024-07-01'), size: 78 },
      { name: 'Q4 2024 Cohort', startDate: new Date('2024-10-01'), size: 104 }
    ]

    this.cohortAnalysis = cohorts.map(cohort => {
      const weeksActive = Math.min(12, Math.floor((Date.now() - cohort.startDate.getTime()) / (7 * 24 * 60 * 60 * 1000)))
      
      const retention = []
      const meetingCompletion = []
      const satisfaction = []
      
      let activeUsers = cohort.size
      
      for (let week = 1; week <= weeksActive; week++) {
        // Simulate retention decay
        const retentionRate = Math.max(0.3, 1 - (week * 0.05) + faker.number.float({ min: -0.05, max: 0.05 }))
        activeUsers = Math.floor(cohort.size * retentionRate)
        
        retention.push({
          week,
          activeUsers,
          retentionRate: retentionRate * 100
        })
        
        // Meeting completion typically starts low and improves
        const baseCompletion = Math.min(0.85, 0.4 + (week * 0.03))
        meetingCompletion.push({
          week,
          averageMeetings: faker.number.float({ min: 1.5, max: 4.5, fractionDigits: 1 }),
          completionRate: (baseCompletion + faker.number.float({ min: -0.1, max: 0.1 })) * 100
        })
        
        // Satisfaction tends to improve as users get comfortable
        const baseSatisfaction = Math.min(4.8, 3.8 + (week * 0.05))
        satisfaction.push({
          week,
          averageRating: baseSatisfaction + faker.number.float({ min: -0.2, max: 0.2 }),
          npsScore: faker.number.int({ min: 50, max: 80 })
        })
      }

      // Generate demographics
      const users = mockUsers.getAllUsers()
      const mentors = users.filter(u => u.role === 'mentor').length
      const mentees = users.filter(u => u.role === 'mentee').length
      
      return {
        cohortId: generateId('cohort'),
        name: cohort.name,
        startDate: cohort.startDate,
        size: cohort.size,
        retention,
        meetingCompletion,
        satisfaction,
        demographics: {
          mentorMenteeRatio: mentors / mentees,
          industryDistribution: this.generateDistribution(['SaaS', 'Healthcare', 'FinTech', 'E-commerce', 'AI/ML']),
          experienceLevels: this.generateDistribution(['0-2 years', '3-5 years', '6-10 years', '10+ years']),
          geographicDistribution: this.generateDistribution(['Texas', 'California', 'New York', 'Other'])
        }
      }
    })
  }

  private generateFunnelData(): void {
    const funnelStages = [
      { stage: 'Website Visitors', baseCount: 1000 },
      { stage: 'Sign-up Started', baseCount: 350 },
      { stage: 'Profile Created', baseCount: 280 },
      { stage: 'Profile Completed', baseCount: 220 },
      { stage: 'First Match Request', baseCount: 180 },
      { stage: 'First Meeting Scheduled', baseCount: 140 },
      { stage: 'First Meeting Completed', baseCount: 120 },
      { stage: 'Second Meeting Scheduled', baseCount: 85 },
      { stage: 'Active User (3+ meetings)', baseCount: 65 }
    ]

    this.funnelData = funnelStages.map((stage, index) => {
      const count = stage.baseCount + faker.number.int({ min: -50, max: 50 })
      const previousCount = index > 0 ? funnelStages[index - 1].baseCount : count
      const conversionRate = (count / previousCount) * 100

      const dropoffReasons = index > 0 ? [
        { reason: 'Incomplete Information', percentage: faker.number.int({ min: 25, max: 35 }) },
        { reason: 'No Suitable Matches', percentage: faker.number.int({ min: 20, max: 30 }) },
        { reason: 'Time Constraints', percentage: faker.number.int({ min: 15, max: 25 }) },
        { reason: 'Technical Issues', percentage: faker.number.int({ min: 5, max: 15 }) },
        { reason: 'Other', percentage: faker.number.int({ min: 10, max: 20 }) }
      ] : undefined

      return {
        stage: stage.stage,
        count,
        conversionRate: Math.round(conversionRate * 100) / 100,
        dropoffReasons
      }
    })
  }

  private generateSegmentAnalysis(): void {
    const segments = [
      {
        name: 'Highly Engaged Mentors',
        criteria: 'Mentors with 8+ meetings/month and 4.5+ rating',
        size: 45
      },
      {
        name: 'New Mentees',
        criteria: 'Mentees joined in last 30 days',
        size: 28
      },
      {
        name: 'At-Risk Users',
        criteria: 'Users with declining engagement over 3 weeks',
        size: 17
      },
      {
        name: 'Technical Mentors',
        criteria: 'Mentors with engineering/technical backgrounds',
        size: 89
      },
      {
        name: 'Early-Stage Founders',
        criteria: 'Mentees at pre-seed or seed stage',
        size: 156
      },
      {
        name: 'Repeat Users',
        criteria: 'Users with 10+ completed sessions',
        size: 73
      }
    ]

    this.segmentAnalysis = segments.map(segment => {
      const trends = [
        { metric: 'Session Frequency', trend: getRandomElement(['improving', 'stable', 'declining']) as 'improving' | 'stable' | 'declining', changePercent: faker.number.int({ min: 1, max: 25 }) },
        { metric: 'Session Quality', trend: getRandomElement(['improving', 'stable', 'declining']) as 'improving' | 'stable' | 'declining', changePercent: faker.number.int({ min: 1, max: 15 }) },
        { metric: 'Platform Engagement', trend: getRandomElement(['improving', 'stable', 'declining']) as 'improving' | 'stable' | 'declining', changePercent: faker.number.int({ min: 1, max: 30 }) }
      ]

      return {
        segmentId: generateId('segment'),
        name: segment.name,
        criteria: segment.criteria,
        size: segment.size,
        characteristics: {
          averageSessionsPerWeek: faker.number.float({ min: 0.5, max: 3.5, fractionDigits: 1 }),
          averageSessionDuration: faker.number.int({ min: 35, max: 85 }),
          averageRating: faker.number.float({ min: 3.8, max: 4.9, fractionDigits: 1 }),
          retentionRate: faker.number.float({ min: 0.6, max: 0.95, fractionDigits: 2 }),
          lifetimeValue: faker.number.int({ min: 150, max: 800 })
        },
        trends
      }
    })
  }

  private generateDistribution(categories: string[]): Record<string, number> {
    const total = 100
    const distribution: Record<string, number> = {}
    
    let remaining = total
    categories.forEach((category, index) => {
      if (index === categories.length - 1) {
        distribution[category] = remaining
      } else {
        const value = faker.number.int({ min: 10, max: Math.min(40, remaining - (categories.length - index - 1) * 10) })
        distribution[category] = value
        remaining -= value
      }
    })
    
    return distribution
  }

  private generateAnalyticsData(): void {
    this.generateKPIs()
    this.generateCohortAnalysis()
    this.generateFunnelData()
    this.generateSegmentAnalysis()
  }

  getAllKPIs(): MockKPIData[] {
    return [...this.kpiData]
  }

  getKPIsByCategory(category: string): MockKPIData[] {
    return this.kpiData.filter(kpi => kpi.category === category)
  }

  getKPIById(id: string): MockKPIData | null {
    return this.kpiData.find(kpi => kpi.id === id) || null
  }

  getKPIByName(name: string): MockKPIData | null {
    return this.kpiData.find(kpi => kpi.name === name) || null
  }

  getAllCohorts(): MockCohortAnalysis[] {
    return [...this.cohortAnalysis]
  }

  getCohortById(cohortId: string): MockCohortAnalysis | null {
    return this.cohortAnalysis.find(cohort => cohort.cohortId === cohortId) || null
  }

  getFunnelData(): MockFunnelData[] {
    return [...this.funnelData]
  }

  getAllSegments(): MockSegmentAnalysis[] {
    return [...this.segmentAnalysis]
  }

  getSegmentById(segmentId: string): MockSegmentAnalysis | null {
    return this.segmentAnalysis.find(segment => segment.segmentId === segmentId) || null
  }

  getTopPerformingKPIs(limit = 5): MockKPIData[] {
    return this.kpiData
      .filter(kpi => kpi.value >= kpi.target * 0.9) // Within 90% of target
      .sort((a, b) => (b.value / b.target) - (a.value / a.target))
      .slice(0, limit)
  }

  getUnderperformingKPIs(limit = 5): MockKPIData[] {
    return this.kpiData
      .filter(kpi => kpi.value < kpi.target * 0.8) // Below 80% of target
      .sort((a, b) => (a.value / a.target) - (b.value / b.target))
      .slice(0, limit)
  }

  getConversionBottlenecks(): MockFunnelData[] {
    return this.funnelData
      .filter(stage => stage.conversionRate < 60) // Less than 60% conversion
      .sort((a, b) => a.conversionRate - b.conversionRate)
  }

  getGrowingSegments(): MockSegmentAnalysis[] {
    return this.segmentAnalysis.filter(segment =>
      segment.trends.some(trend => trend.trend === 'improving' && trend.changePercent > 10)
    )
  }

  getAtRiskSegments(): MockSegmentAnalysis[] {
    return this.segmentAnalysis.filter(segment =>
      segment.trends.some(trend => trend.trend === 'declining' && trend.changePercent > 15)
    )
  }

  updateKPI(id: string, newValue: number): MockKPIData | null {
    const kpi = this.kpiData.find(k => k.id === id)
    if (!kpi) return null

    // Add to history
    kpi.history.push({
      date: new Date(),
      value: newValue
    })

    // Update current value and trend
    const previousValue = kpi.value
    kpi.value = newValue
    kpi.lastUpdated = new Date()

    const changePercent = ((newValue - previousValue) / previousValue) * 100
    kpi.changePercent = Math.abs(changePercent)

    if (Math.abs(changePercent) < 2) {
      kpi.trend = 'stable'
    } else if (changePercent > 0) {
      kpi.trend = kpi.name === 'Mentor Response Time' ? 'down' : 'up'
    } else {
      kpi.trend = kpi.name === 'Mentor Response Time' ? 'up' : 'down'
    }

    // Keep only last 90 days of history
    kpi.history = kpi.history.slice(-90)

    return kpi
  }

  resetAnalyticsData(): void {
    this.kpiData = []
    this.cohortAnalysis = []
    this.funnelData = []
    this.segmentAnalysis = []
    this.generateAnalyticsData()
  }
}

// Export singleton instance
export const mockAnalytics = MockAnalyticsGenerator.getInstance()
