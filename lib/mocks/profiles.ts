// Mock Profile Data
import { faker } from '@faker-js/faker'
import { generateId, getRandomElement, getRandomElements, TAXONOMIES } from './utils'
import { mockUsers, MockUserProfile } from './users'

export interface MockLinkedInProfile {
  id: string
  userId: string
  publicUrl: string
  headline: string
  summary: string
  location: {
    city: string
    state: string
    country: string
  }
  experience: Array<{
    title: string
    company: string
    duration: string
    startDate: Date
    endDate: Date | null
    description: string
    isCurrent: boolean
  }>
  education: Array<{
    school: string
    degree: string
    field: string
    graduationYear: number
  }>
  skills: Array<{
    name: string
    endorsements: number
  }>
  connections: number
  profileImageUrl: string
}

export interface MockCompanyProfile {
  id: string
  name: string
  website: string
  description: string
  industry: string
  stage: string
  foundedYear: number
  employeeCount: string
  location: string
  fundingRounds: Array<{
    roundType: string
    amount: number
    date: Date
    leadInvestor: string
    valuation?: number
  }>
  metrics: {
    monthlyRevenue: number
    customerCount: number
    growthRate: number
    burnRate: number
  }
  socialMedia: {
    twitter?: string
    linkedin?: string
    facebook?: string
  }
  technologies: string[]
  competitors: string[]
}

export interface MockReputationScore {
  userId: string
  overallScore: number // 5.0-9.0
  components: {
    attendanceRate: number
    averageRating: number
    responseTimeHours: number
    meetingsCompleted: number
    profileCompleteness: number
    peerEndorsements: number
  }
  trend: 'improving' | 'stable' | 'declining'
  percentile: number
  lastCalculated: Date
  history: Array<{
    date: Date
    score: number
  }>
}

class MockProfileGenerator {
  private static instance: MockProfileGenerator
  private linkedInProfiles: Map<string, MockLinkedInProfile> = new Map()
  private companyProfiles: Map<string, MockCompanyProfile> = new Map()
  private reputationScores: Map<string, MockReputationScore> = new Map()

  static getInstance(): MockProfileGenerator {
    if (!MockProfileGenerator.instance) {
      MockProfileGenerator.instance = new MockProfileGenerator()
      MockProfileGenerator.instance.generateProfiles()
    }
    return MockProfileGenerator.instance
  }

  private generateLinkedInProfile(user: MockUserProfile): MockLinkedInProfile {
    const experienceCount = faker.number.int({ min: 2, max: 5 })
    const experience = []
    
    for (let i = 0; i < experienceCount; i++) {
      const startDate = faker.date.between({ 
        from: new Date(2015, 0, 1), 
        to: new Date(2024, 0, 1) 
      })
      const isCurrent = i === 0 && faker.datatype.boolean(0.4)
      const endDate = isCurrent ? null : faker.date.between({ 
        from: startDate, 
        to: new Date() 
      })
      
      experience.push({
        title: user.title || faker.person.jobTitle(),
        company: i === 0 ? (user.company || faker.company.name()) : faker.company.name(),
        duration: this.calculateDuration(startDate, endDate),
        startDate,
        endDate,
        description: faker.lorem.paragraph(),
        isCurrent
      })
    }

    const skills = getRandomElements(user.technologies, faker.number.int({ min: 5, max: 10 }))
      .map(tech => ({
        name: tech,
        endorsements: faker.number.int({ min: 5, max: 99 })
      }))

    return {
      id: generateId('linkedin'),
      userId: user.id,
      publicUrl: user.linkedinUrl || `https://linkedin.com/in/${user.firstName.toLowerCase()}-${user.lastName.toLowerCase()}`,
      headline: `${user.title} at ${user.company}`,
      summary: user.bio || faker.lorem.paragraphs(2),
      location: {
        city: user.location?.split(', ')[0] || faker.location.city(),
        state: user.location?.split(', ')[1] || faker.location.state(),
        country: 'United States'
      },
      experience,
      education: user.education || [{
        school: faker.helpers.arrayElement([
          'University of Texas at Austin', 'Rice University', 'Texas A&M University',
          'Stanford University', 'MIT', 'Harvard University'
        ]),
        degree: getRandomElement(['BS', 'MS', 'MBA']),
        field: getRandomElement(['Computer Science', 'Engineering', 'Business']),
        graduationYear: faker.number.int({ min: 2005, max: 2022 })
      }],
      skills,
      connections: faker.number.int({ min: 100, max: 5000 }),
      profileImageUrl: user.profileImageUrl
    }
  }

  private generateCompanyProfile(user: MockUserProfile): MockCompanyProfile | null {
    if (!user.company) return null

    const foundedYear = faker.number.int({ min: 2015, max: 2023 })
    const stage = user.stage || getRandomElement(TAXONOMIES.stages)
    
    // Generate funding rounds based on stage
    const fundingRounds = this.generateFundingRounds(stage, foundedYear)
    
    return {
      id: generateId('company'),
      name: user.company,
      website: `https://${user.company.toLowerCase().replace(/\s+/g, '')}.com`,
      description: faker.company.catchPhrase() + '. ' + faker.lorem.paragraphs(2),
      industry: getRandomElement(user.industries),
      stage,
      foundedYear,
      employeeCount: this.getEmployeeCountByStage(stage),
      location: user.location || 'Austin, TX',
      fundingRounds,
      metrics: this.generateMetricsByStage(stage),
      socialMedia: {
        twitter: `@${user.company.toLowerCase().replace(/\s+/g, '')}`,
        linkedin: `https://linkedin.com/company/${user.company.toLowerCase().replace(/\s+/g, '-')}`,
      },
      technologies: user.technologies.slice(0, 3),
      competitors: Array.from({ length: 3 }, () => faker.company.name())
    }
  }

  private generateReputationScore(user: MockUserProfile): MockReputationScore {
    const baseScore = user.role === 'mentor' ? 
      faker.number.float({ min: 6.5, max: 9.0, fractionDigits: 1 }) :
      faker.number.float({ min: 5.0, max: 8.5, fractionDigits: 1 })

    const attendanceRate = faker.number.float({ min: 0.7, max: 1.0, fractionDigits: 2 })
    const averageRating = faker.number.float({ min: 3.5, max: 5.0, fractionDigits: 1 })
    const responseTimeHours = faker.number.int({ min: 1, max: 48 })
    const meetingsCompleted = faker.number.int({ min: 5, max: 50 })
    const profileCompleteness = user.profileCompleteness / 100
    const peerEndorsements = faker.number.int({ min: 0, max: 25 })

    // Generate 6 months of score history
    const history = []
    const now = new Date()
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const score = baseScore + faker.number.float({ min: -0.3, max: 0.3, fractionDigits: 1 })
      history.push({ date, score: Math.max(5.0, Math.min(9.0, score)) })
    }

    const trend = this.determineTrend(history)
    const percentile = Math.floor((baseScore - 5.0) / 4.0 * 100)

    return {
      userId: user.id,
      overallScore: baseScore,
      components: {
        attendanceRate,
        averageRating,
        responseTimeHours,
        meetingsCompleted,
        profileCompleteness,
        peerEndorsements
      },
      trend,
      percentile,
      lastCalculated: new Date(),
      history
    }
  }

  private calculateDuration(startDate: Date, endDate: Date | null): string {
    const end = endDate || new Date()
    const diffTime = Math.abs(end.getTime() - startDate.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    const months = Math.floor(diffDays / 30)
    const years = Math.floor(months / 12)
    const remainingMonths = months % 12

    if (years > 0) {
      return `${years} yr${years > 1 ? 's' : ''} ${remainingMonths} mo${remainingMonths !== 1 ? 's' : ''}`
    }
    return `${months} mo${months !== 1 ? 's' : ''}`
  }

  private generateFundingRounds(stage: string, foundedYear: number): Array<{ roundType: string; amount: number; date: Date; leadInvestor: string; valuation?: number }> {
    const rounds = []
    const stageOrder = ['Pre-seed', 'Seed', 'Series A', 'Series B', 'Series C+', 'Growth', 'IPO']
    const stageIndex = stageOrder.indexOf(stage)
    
    for (let i = 0; i <= stageIndex && i < 4; i++) {
      const roundType = stageOrder[i]
      const roundDate = new Date(foundedYear + i, faker.number.int({ min: 0, max: 11 }), 1)
      
      const amountRanges: Record<string, number[]> = {
        'Pre-seed': [50000, 500000],
        'Seed': [500000, 3000000],
        'Series A': [3000000, 15000000],
        'Series B': [15000000, 50000000],
        'Series C+': [50000000, 200000000]
      }
      
      const [min, max] = amountRanges[roundType] || [1000000, 10000000]
      
      rounds.push({
        roundType,
        amount: faker.number.int({ min, max }),
        date: roundDate,
        leadInvestor: faker.company.name() + ' Ventures',
        valuation: faker.number.int({ min: min * 4, max: max * 8 })
      })
    }
    
    return rounds
  }

  private getEmployeeCountByStage(stage: string): string {
    const ranges: Record<string, string> = {
      'Pre-seed': '1-10',
      'Seed': '11-50',
      'Series A': '51-200',
      'Series B': '201-500',
      'Series C+': '501-1000',
      'Growth': '1001-5000',
      'IPO': '5001+'
    }
    return ranges[stage] || '11-50'
  }

  private generateMetricsByStage(stage: string): any {
    const stageMultipliers: Record<string, number> = {
      'Pre-seed': 1,
      'Seed': 5,
      'Series A': 25,
      'Series B': 100,
      'Series C+': 500
    }
    
    const multiplier = stageMultipliers[stage] || 1
    
    return {
      monthlyRevenue: faker.number.int({ min: 1000 * multiplier, max: 50000 * multiplier }),
      customerCount: faker.number.int({ min: 10 * multiplier, max: 1000 * multiplier }),
      growthRate: faker.number.float({ min: 0.05, max: 0.5, fractionDigits: 2 }),
      burnRate: faker.number.int({ min: 5000 * multiplier, max: 100000 * multiplier })
    }
  }

  private determineTrend(history: Array<{ date: Date; score: number }>): 'improving' | 'stable' | 'declining' {
    if (history.length < 2) return 'stable'
    
    const first = history[0].score
    const last = history[history.length - 1].score
    const difference = last - first
    
    if (difference > 0.3) return 'improving'
    if (difference < -0.3) return 'declining'
    return 'stable'
  }

  private generateProfiles(): void {
    const users = mockUsers.getAllUsers()
    
    users.forEach(user => {
      // Generate LinkedIn profile for all users
      const linkedInProfile = this.generateLinkedInProfile(user)
      this.linkedInProfiles.set(user.id, linkedInProfile)
      
      // Generate company profile for mentees and some mentors
      if (user.role === 'mentee' || (user.role === 'mentor' && faker.datatype.boolean(0.3))) {
        const companyProfile = this.generateCompanyProfile(user)
        if (companyProfile && user.company) {
          this.companyProfiles.set(user.company, companyProfile)
        }
      }
      
      // Generate reputation score for all active users
      if (user.status === 'active') {
        const reputationScore = this.generateReputationScore(user)
        this.reputationScores.set(user.id, reputationScore)
      }
    })
  }

  getLinkedInProfile(userId: string): MockLinkedInProfile | null {
    return this.linkedInProfiles.get(userId) || null
  }

  getCompanyProfile(companyName: string): MockCompanyProfile | null {
    return this.companyProfiles.get(companyName) || null
  }

  getReputationScore(userId: string): MockReputationScore | null {
    return this.reputationScores.get(userId) || null
  }

  getAllLinkedInProfiles(): MockLinkedInProfile[] {
    return Array.from(this.linkedInProfiles.values())
  }

  getAllCompanyProfiles(): MockCompanyProfile[] {
    return Array.from(this.companyProfiles.values())
  }

  getAllReputationScores(): MockReputationScore[] {
    return Array.from(this.reputationScores.values())
  }

  updateReputationScore(userId: string, newScore: Partial<MockReputationScore>): MockReputationScore | null {
    const existing = this.reputationScores.get(userId)
    if (!existing) return null

    const updated = {
      ...existing,
      ...newScore,
      lastCalculated: new Date()
    }

    this.reputationScores.set(userId, updated)
    return updated
  }

  resetProfiles(): void {
    this.linkedInProfiles.clear()
    this.companyProfiles.clear()
    this.reputationScores.clear()
    this.generateProfiles()
  }
}

// Export singleton instance
export const mockProfiles = MockProfileGenerator.getInstance()
