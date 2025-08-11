// Enhanced Mock Analytics and Reputation Data with Austin Tech Ecosystem Focus
import { faker } from '@faker-js/faker'
import { generateId } from './utils'
import { enhancedMockUsers } from './enhanced-users'
import { enhancedMockMeetings } from './enhanced-meetings'

export interface EnhancedAnalyticsData {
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
    austinEcosystemStats: {
      localCompaniesRepresented: number
      unicornMentors: number
      fundingRaised: number
      successfulExits: number
      averageResponseTime: number
    }
  }
  timeframe: {
    period: 'daily' | 'weekly' | 'monthly'
    data: Array<{
      date: Date
      newUsers: number
      activeSessions: number
      meetingsCompleted: number
      averageRating: number
      austinSpecificMetrics: {
        sxswAttendees: number
        capitalFactoryEvents: number
        techstarsConnections: number
        localNetworking: number
      }
    }>
  }
  engagement: {
    averageSessionsPerUser: number
    averageSessionDuration: number
    returnUserRate: number
    npsScore: number
    austinCommunityEngagement: {
      capitalFactoryParticipation: number
      austinStartupWeekAttendance: number
      localMeetupParticipation: number
      crossCompanyConnections: number
    }
  }
  matching: {
    averageMatchTime: number
    matchAcceptanceRate: number
    averageMatches: number
    austinLocalMatchPreference: number
    topMatchingFactors: Array<{
      factor: string
      importance: number
    }>
    industryBreakdown: Array<{
      industry: string
      mentorCount: number
      menteeCount: number
      averageRating: number
      successRate: number
    }>
  }
  economicImpact: {
    estimatedJobsCreated: number
    totalFundingInfluenced: number
    startupsSaved: number
    averageRevenueGrowth: number
    austinEconomicContribution: {
      localJobsCreated: number
      austinVCConnections: number
      corporatePartnerships: number
      ecosystemGrowthRate: number
    }
  }
}

export interface EnhancedUserMetrics {
  userId: string
  period: Date
  metrics: {
    profileViews: number
    matchRequests: number
    matchesAccepted: number
    meetingsScheduled: number
    meetingsCompleted: number
    averageRating: number
    responseTime: number
    activeHours: number
    messagesExchanged: number
    austinNetworkingScore: number
    ecosystemContributions: number
  }
  goals: {
    meetingsTarget: number
    ratingTarget: number
    responseTimeTarget: number
    networkGrowthTarget: number
  }
  achievements: Array<{
    id: string
    name: string
    description: string
    achievedAt: Date
    category: 'engagement' | 'mentoring' | 'networking' | 'knowledge' | 'austin-community'
    austinSpecific: boolean
  }>
  industryImpact: {
    menteeCompaniesHelped: string[]
    fundingInfluenced: number
    jobsCreatedInfluence: number
    austinEcosystemConnections: number
  }
}

export interface EnhancedReputationScore {
  userId: string
  overallScore: number
  components: {
    attendanceRate: number
    averageRating: number
    responseTimeHours: number
    meetingsCompleted: number
    profileCompleteness: number
    peerEndorsements: number
    austinCommunityScore: number
    industryExpertiseScore: number
  }
  trend: 'improving' | 'stable' | 'declining'
  percentile: number
  austinRanking: number
  industryRanking: number
  lastCalculated: Date
  history: Array<{
    date: Date
    score: number
    factors: string[]
  }>
  badges: Array<{
    id: string
    name: string
    description: string
    earnedAt: Date
    category: 'expertise' | 'community' | 'impact' | 'austin-specific'
  }>
}

const AUSTIN_ACHIEVEMENTS = {
  community: [
    {
      name: 'Austin Tech Ambassador',
      description: 'Connected 10+ startups with Austin ecosystem resources',
      category: 'austin-community',
      austinSpecific: true
    },
    {
      name: 'Capital Factory Champion',
      description: 'Actively mentored Capital Factory portfolio companies',
      category: 'austin-community',
      austinSpecific: true
    },
    {
      name: 'SXSW Connector',
      description: 'Facilitated meaningful connections during SXSW',
      category: 'networking',
      austinSpecific: true
    },
    {
      name: 'Austin Startup Week Leader',
      description: 'Spoke or organized events during Austin Startup Week',
      category: 'austin-community',
      austinSpecific: true
    }
  ],
  
  impact: [
    {
      name: 'Unicorn Maker',
      description: 'Mentored startup that achieved unicorn status',
      category: 'mentoring',
      austinSpecific: false
    },
    {
      name: 'Exit Engineer',
      description: 'Guided startup through successful acquisition',
      category: 'mentoring',
      austinSpecific: false
    },
    {
      name: 'Funding Facilitator',
      description: 'Helped mentee raise $1M+ in funding',
      category: 'mentoring',
      austinSpecific: false
    },
    {
      name: 'Austin Success Story',
      description: 'Mentored Austin startup to major milestone',
      category: 'mentoring',
      austinSpecific: true
    }
  ],
  
  expertise: [
    {
      name: 'Domain Expert',
      description: 'Recognized specialist in specific technology/industry',
      category: 'expertise',
      austinSpecific: false
    },
    {
      name: 'Technical Architect',
      description: 'Helped design systems scaling to millions of users',
      category: 'expertise',
      austinSpecific: false
    },
    {
      name: 'Growth Hacker',
      description: 'Achieved 10x+ growth in key metrics',
      category: 'expertise',
      austinSpecific: false
    },
    {
      name: 'Austin Innovation Leader',
      description: 'Recognized as thought leader in Austin tech community',
      category: 'expertise',
      austinSpecific: true
    }
  ]
}

const AUSTIN_INDUSTRY_BREAKDOWN = [
  { industry: 'SaaS', mentorCount: 45, menteeCount: 67, averageRating: 4.4, successRate: 0.87 },
  { industry: 'Artificial Intelligence', mentorCount: 32, menteeCount: 45, averageRating: 4.5, successRate: 0.89 },
  { industry: 'Cybersecurity', mentorCount: 28, menteeCount: 34, averageRating: 4.3, successRate: 0.84 },
  { industry: 'Financial Services', mentorCount: 25, menteeCount: 39, averageRating: 4.2, successRate: 0.82 },
  { industry: 'Healthcare', mentorCount: 22, menteeCount: 31, averageRating: 4.4, successRate: 0.85 },
  { industry: 'E-commerce', mentorCount: 20, menteeCount: 28, averageRating: 4.1, successRate: 0.79 },
  { industry: 'Real Estate Technology', mentorCount: 18, menteeCount: 42, averageRating: 4.3, successRate: 0.81 },
  { industry: 'Climate Tech', mentorCount: 15, menteeCount: 29, averageRating: 4.6, successRate: 0.91 },
  { industry: 'Creator Economy', mentorCount: 12, menteeCount: 35, averageRating: 4.2, successRate: 0.78 },
  { industry: 'Supply Chain', mentorCount: 10, menteeCount: 18, averageRating: 4.4, successRate: 0.86 }
]

class EnhancedAnalyticsGenerator {
  private static instance: EnhancedAnalyticsGenerator
  private analyticsData: EnhancedAnalyticsData | null = null
  private userMetrics: Map<string, EnhancedUserMetrics[]> = new Map()
  private reputationScores: Map<string, EnhancedReputationScore> = new Map()

  static getInstance(): EnhancedAnalyticsGenerator {
    if (!EnhancedAnalyticsGenerator.instance) {
      EnhancedAnalyticsGenerator.instance = new EnhancedAnalyticsGenerator()
      EnhancedAnalyticsGenerator.instance.generateAnalyticsData()
    }
    return EnhancedAnalyticsGenerator.instance
  }

  private generatePlatformAnalytics(): void {
    const users = enhancedMockUsers.getAllUsers()
    const meetings = enhancedMockMeetings.getAllMeetings()
    const completedMeetings = meetings.filter(m => m.status === 'completed')
    
    // Calculate Austin-specific metrics
    const austinUsers = users.filter(u => u.location?.includes('TX'))
    const unicornCompanies = ['Bumble', 'HomeAway', 'RetailMeNot', 'SolarWinds', 'Bazaarvoice', 'BigCommerce']
    const unicornMentors = users.filter(u => 
      u.role === 'mentor' && unicornCompanies.some(company => u.company?.includes(company))
    ).length

    // Generate timeframe data for the last 90 days with Austin-specific events
    const timeframeData = []
    for (let i = 89; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      
      // SXSW spike in March
      const isSXSW = date.getMonth() === 2 && date.getDate() >= 10 && date.getDate() <= 17
      // Austin Startup Week in November
      const isStartupWeek = date.getMonth() === 10 && date.getDate() >= 14 && date.getDate() <= 18
      
      const baseActivity = faker.number.int({ min: 15, max: 45 })
      const eventMultiplier = isSXSW ? 3.5 : isStartupWeek ? 2.2 : 1
      
      timeframeData.push({
        date: new Date(date),
        newUsers: Math.round(faker.number.int({ min: 1, max: 8 }) * eventMultiplier),
        activeSessions: Math.round(baseActivity * eventMultiplier),
        meetingsCompleted: Math.round(faker.number.int({ min: 5, max: 20 }) * eventMultiplier),
        averageRating: faker.number.float({ min: 4.1, max: 4.8, fractionDigits: 1 }),
        austinSpecificMetrics: {
          sxswAttendees: isSXSW ? faker.number.int({ min: 50, max: 150 }) : 0,
          capitalFactoryEvents: faker.number.int({ min: 0, max: 3 }),
          techstarsConnections: faker.number.int({ min: 0, max: 5 }),
          localNetworking: Math.round(faker.number.int({ min: 2, max: 12 }) * eventMultiplier)
        }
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
        averageRating: 4.35,
        totalMatchesMade: faker.number.int({ min: 1200, max: 1800 }),
        successRate: 0.87,
        austinEcosystemStats: {
          localCompaniesRepresented: 142,
          unicornMentors,
          fundingRaised: 285000000, // $285M influenced
          successfulExits: 23,
          averageResponseTime: 2.4 // hours
        }
      },
      timeframe: {
        period: 'daily',
        data: timeframeData
      },
      engagement: {
        averageSessionsPerUser: 3.7,
        averageSessionDuration: 58, // minutes
        returnUserRate: 0.82,
        npsScore: 73,
        austinCommunityEngagement: {
          capitalFactoryParticipation: 0.34, // 34% of users
          austinStartupWeekAttendance: 0.28,
          localMeetupParticipation: 0.51,
          crossCompanyConnections: 1247
        }
      },
      matching: {
        averageMatchTime: 4.2, // hours
        matchAcceptanceRate: 0.78,
        averageMatches: 4.6,
        austinLocalMatchPreference: 0.63, // 63% prefer local matches
        topMatchingFactors: [
          { factor: 'Industry Experience', importance: 0.32 },
          { factor: 'Austin Network', importance: 0.28 },
          { factor: 'Stage Relevance', importance: 0.22 },
          { factor: 'Technical Skills', importance: 0.18 }
        ],
        industryBreakdown: AUSTIN_INDUSTRY_BREAKDOWN
      },
      economicImpact: {
        estimatedJobsCreated: 1847,
        totalFundingInfluenced: 285000000,
        startupsSaved: 67,
        averageRevenueGrowth: 2.3, // 2.3x
        austinEconomicContribution: {
          localJobsCreated: 1124,
          austinVCConnections: 89,
          corporatePartnerships: 34,
          ecosystemGrowthRate: 0.24 // 24% annual growth
        }
      }
    }
  }

  private generateUserMetrics(): void {
    const users = enhancedMockUsers.getAllUsers().filter(u => u.status === 'active')
    
    users.forEach(user => {
      const metrics: EnhancedUserMetrics[] = []
      
      // Generate 6 months of metrics
      for (let i = 5; i >= 0; i--) {
        const period = new Date()
        period.setMonth(period.getMonth() - i)
        period.setDate(1)
        
        const isActivePeriod = faker.datatype.boolean(0.85)
        const isAustinUser = user.location?.includes('TX')
        const austinBonus = isAustinUser ? 1.3 : 1.0
        
        const userMetric: EnhancedUserMetrics = {
          userId: user.id,
          period,
          metrics: {
            profileViews: isActivePeriod ? Math.round(faker.number.int({ min: 8, max: 60 }) * austinBonus) : 0,
            matchRequests: isActivePeriod ? faker.number.int({ min: 0, max: 12 }) : 0,
            matchesAccepted: isActivePeriod ? faker.number.int({ min: 0, max: 8 }) : 0,
            meetingsScheduled: isActivePeriod ? faker.number.int({ min: 1, max: 10 }) : 0,
            meetingsCompleted: isActivePeriod ? faker.number.int({ min: 0, max: 8 }) : 0,
            averageRating: isActivePeriod ? faker.number.float({ min: 3.8, max: 5.0, fractionDigits: 1 }) : 0,
            responseTime: isActivePeriod ? faker.number.int({ min: 1, max: 18 }) : 0,
            activeHours: isActivePeriod ? faker.number.int({ min: 15, max: 90 }) : 0,
            messagesExchanged: isActivePeriod ? faker.number.int({ min: 10, max: 150 }) : 0,
            austinNetworkingScore: isAustinUser ? faker.number.int({ min: 60, max: 95 }) : faker.number.int({ min: 20, max: 70 }),
            ecosystemContributions: faker.number.int({ min: 0, max: 15 })
          },
          goals: {
            meetingsTarget: user.role === 'mentor' ? 8 : 4,
            ratingTarget: 4.5,
            responseTimeTarget: 4, // hours
            networkGrowthTarget: 25 // new connections per month
          },
          achievements: this.generateUserAchievements(user.id, period, isAustinUser || false),
          industryImpact: this.generateIndustryImpact(user)
        }
        
        metrics.push(userMetric)
      }
      
      this.userMetrics.set(user.id, metrics)
    })
  }

  private generateReputationScores(): void {
    const users = enhancedMockUsers.getAllUsers().filter(u => u.status === 'active')
    
    users.forEach(user => {
      const isAustinUser = user.location?.includes('TX')
      const isMentor = user.role === 'mentor'
      const isUnicornEmployee = ['Bumble', 'HomeAway', 'RetailMeNot', 'SolarWinds'].some(company => 
        user.company?.includes(company)
      )
      
      // Calculate component scores
      const baseScore = faker.number.float({ min: 6.5, max: 9.2, fractionDigits: 1 })
      const austinBonus = isAustinUser ? 0.3 : 0
      const mentorBonus = isMentor ? 0.2 : 0
      const unicornBonus = isUnicornEmployee ? 0.4 : 0
      
      const overallScore = Math.min(9.5, baseScore + austinBonus + mentorBonus + unicornBonus)
      
      const components = {
        attendanceRate: faker.number.float({ min: 85, max: 98, fractionDigits: 1 }),
        averageRating: faker.number.float({ min: 3.8, max: 5.0, fractionDigits: 1 }),
        responseTimeHours: faker.number.float({ min: 0.5, max: 12, fractionDigits: 1 }),
        meetingsCompleted: faker.number.int({ min: 5, max: 45 }),
        profileCompleteness: faker.number.int({ min: 75, max: 100 }),
        peerEndorsements: faker.number.int({ min: 2, max: 28 }),
        austinCommunityScore: isAustinUser ? faker.number.int({ min: 70, max: 95 }) : faker.number.int({ min: 20, max: 60 }),
        industryExpertiseScore: faker.number.int({ min: 60, max: 95 })
      }
      
      // Generate reputation history
      const history = []
      for (let i = 11; i >= 0; i--) {
        const date = new Date()
        date.setMonth(date.getMonth() - i)
        
        const historicalScore = overallScore + faker.number.float({ min: -0.5, max: 0.5, fractionDigits: 1 })
        const factors = faker.helpers.arrayElements([
          'Consistent meeting attendance',
          'High-quality feedback',
          'Quick response times',
          'Strong Austin network',
          'Industry expertise',
          'Community contributions'
        ], faker.number.int({ min: 2, max: 4 }))
        
        history.push({
          date,
          score: Math.max(6.0, Math.min(9.5, historicalScore)),
          factors
        })
      }
      
      const reputationScore: EnhancedReputationScore = {
        userId: user.id,
        overallScore,
        components,
        trend: faker.helpers.weightedArrayElement([
          { weight: 65, value: 'stable' },
          { weight: 25, value: 'improving' },
          { weight: 10, value: 'declining' }
        ]),
        percentile: Math.round((overallScore - 6.0) / (9.5 - 6.0) * 100),
        austinRanking: faker.number.int({ min: 1, max: 50 }),
        industryRanking: faker.number.int({ min: 1, max: 100 }),
        lastCalculated: new Date(),
        history,
        badges: this.generateUserBadges(user, isAustinUser || false, isUnicornEmployee || false)
      }
      
      this.reputationScores.set(user.id, reputationScore)
    })
  }

  private generateUserAchievements(userId: string, period: Date, isAustinUser: boolean): any[] {
    const achievements = []
    
    // Higher chance of achievements for Austin users
    const achievementChance = isAustinUser ? 0.4 : 0.25
    
    if (faker.datatype.boolean(achievementChance)) {
      const availableAchievements = [
        ...AUSTIN_ACHIEVEMENTS.community,
        ...AUSTIN_ACHIEVEMENTS.impact,
        ...AUSTIN_ACHIEVEMENTS.expertise
      ]
      
      // Austin users more likely to get Austin-specific achievements
      const filteredAchievements = isAustinUser 
        ? availableAchievements
        : availableAchievements.filter(a => !a.austinSpecific)
      
      const achievement = faker.helpers.arrayElement(filteredAchievements)
      achievements.push({
        id: generateId('achievement'),
        ...achievement,
        achievedAt: faker.date.between({ from: period, to: new Date() })
      })
    }
    
    return achievements
  }

  private generateIndustryImpact(user: any): any {
    const isMentor = user.role === 'mentor'
    
    if (!isMentor) {
      return {
        menteeCompaniesHelped: [],
        fundingInfluenced: 0,
        jobsCreatedInfluence: 0,
        austinEcosystemConnections: faker.number.int({ min: 5, max: 25 })
      }
    }
    
    const companiesHelped = []
    const numCompanies = faker.number.int({ min: 3, max: 12 })
    
    for (let i = 0; i < numCompanies; i++) {
      companiesHelped.push(`Austin Startup ${faker.number.int({ min: 1, max: 200 })}`)
    }
    
    return {
      menteeCompaniesHelped: companiesHelped,
      fundingInfluenced: faker.number.int({ min: 500000, max: 15000000 }),
      jobsCreatedInfluence: faker.number.int({ min: 15, max: 120 }),
      austinEcosystemConnections: faker.number.int({ min: 25, max: 85 })
    }
  }

  private generateUserBadges(user: any, isAustinUser: boolean, isUnicornEmployee: boolean): any[] {
    const badges = []
    
    // Base badges for all active users
    if (user.status === 'active') {
      badges.push({
        id: generateId('badge'),
        name: 'Active Community Member',
        description: 'Consistently engaged in mentoring activities',
        earnedAt: faker.date.past({ years: 1 }),
        category: 'community'
      })
    }
    
    // Austin-specific badges
    if (isAustinUser) {
      badges.push({
        id: generateId('badge'),
        name: 'Austin Tech Insider',
        description: 'Deep connections in Austin startup ecosystem',
        earnedAt: faker.date.past({ years: 2 }),
        category: 'austin-specific'
      })
      
      if (faker.datatype.boolean(0.3)) {
        badges.push({
          id: generateId('badge'),
          name: 'SXSW Connector',
          description: 'Facilitated meaningful connections during SXSW',
          earnedAt: faker.date.past({ years: 1 }),
          category: 'austin-specific'
        })
      }
    }
    
    // Unicorn company badges
    if (isUnicornEmployee) {
      badges.push({
        id: generateId('badge'),
        name: 'Unicorn Alumni',
        description: 'Experience at unicorn-status company',
        earnedAt: faker.date.past({ years: 3 }),
        category: 'expertise'
      })
    }
    
    // Role-specific badges
    if (user.role === 'mentor') {
      badges.push({
        id: generateId('badge'),
        name: 'Trusted Mentor',
        description: 'Consistently high ratings from mentees',
        earnedAt: faker.date.past({ years: 1 }),
        category: 'expertise'
      })
      
      if (faker.datatype.boolean(0.2)) {
        badges.push({
          id: generateId('badge'),
          name: 'Impact Maker',
          description: 'Helped mentee achieve significant milestone',
          earnedAt: faker.date.past({ years: 1 }),
          category: 'impact'
        })
      }
    }
    
    return badges
  }

  private generateAnalyticsData(): void {
    this.generatePlatformAnalytics()
    this.generateUserMetrics()
    this.generateReputationScores()
  }

  getPlatformAnalytics(): EnhancedAnalyticsData {
    return this.analyticsData!
  }

  getUserMetrics(userId: string): EnhancedUserMetrics[] {
    return this.userMetrics.get(userId) || []
  }

  getLatestUserMetrics(userId: string): EnhancedUserMetrics | null {
    const metrics = this.userMetrics.get(userId) || []
    return metrics.length > 0 ? metrics[metrics.length - 1] : null
  }

  getReputationScore(userId: string): EnhancedReputationScore | null {
    return this.reputationScores.get(userId) || null
  }

  getAllReputationScores(): EnhancedReputationScore[] {
    return Array.from(this.reputationScores.values())
  }

  getTopReputationScores(limit = 10): EnhancedReputationScore[] {
    return Array.from(this.reputationScores.values())
      .sort((a, b) => b.overallScore - a.overallScore)
      .slice(0, limit)
  }

  getAustinLeaderboard(limit = 20): EnhancedReputationScore[] {
    return Array.from(this.reputationScores.values())
      .filter(score => score.components.austinCommunityScore > 60)
      .sort((a, b) => b.components.austinCommunityScore - a.components.austinCommunityScore)
      .slice(0, limit)
  }

  getIndustryLeaders(industry: string, limit = 10): any[] {
    const users = enhancedMockUsers.getAllUsers()
    const relevantUsers = users.filter(u => 
      u.industries?.includes(industry) && u.status === 'active'
    )
    
    return relevantUsers
      .map(user => ({
        user,
        reputation: this.reputationScores.get(user.id)
      }))
      .filter(item => item.reputation)
      .sort((a, b) => b.reputation!.overallScore - a.reputation!.overallScore)
      .slice(0, limit)
  }

  resetAnalyticsData(): void {
    this.analyticsData = null
    this.userMetrics.clear()
    this.reputationScores.clear()
    this.generateAnalyticsData()
  }
}

// Export singleton instance
export const enhancedAnalytics = EnhancedAnalyticsGenerator.getInstance()

// Export the interfaces (already exported with interface declarations above)
