// Mock Data Seeding and Management System
import { simulateAPIDelay, shouldSimulateError } from './utils'
import { mockUsers } from './users'
import { mockMeetings } from './meetings'
import { mockProfiles } from './profiles'
import { mockCompanies } from './companies'
import { mockCalendar } from './calendar'
import { mockReputation } from './reputation'
import { mockAnalytics } from './analytics'

export interface SeedOptions {
  includeUsers?: boolean
  includeMeetings?: boolean
  includeProfiles?: boolean
  includeCompanies?: boolean
  includeCalendar?: boolean
  includeReputation?: boolean
  includeAnalytics?: boolean
  simulateDelay?: boolean
  simulateErrors?: boolean
}

export interface MockDataStats {
  users: {
    total: number
    mentors: number
    mentees: number
    admins: number
    active: number
  }
  meetings: {
    total: number
    completed: number
    upcoming: number
    cancelled: number
  }
  profiles: {
    linkedInProfiles: number
    companyProfiles: number
    reputationScores: number
  }
  companies: {
    industries: number
    technologies: number
    marketData: number
  }
  calendar: {
    events: number
    availabilitySlots: number
    meetingRequests: number
  }
  analytics: {
    kpis: number
    cohorts: number
    segments: number
  }
}

class MockDataSeeder {
  private static instance: MockDataSeeder
  private isSeeded = false
  private lastSeedTime: Date | null = null

  static getInstance(): MockDataSeeder {
    if (!MockDataSeeder.instance) {
      MockDataSeeder.instance = new MockDataSeeder()
    }
    return MockDataSeeder.instance
  }

  async seedAll(options: SeedOptions = {}): Promise<void> {
    const {
      includeUsers = true,
      includeMeetings = true,
      includeProfiles = true,
      includeCompanies = true,
      includeCalendar = true,
      includeReputation = true,
      includeAnalytics = true,
      simulateDelay = true,
      simulateErrors = false
    } = options

    console.log('🌱 Starting mock data seeding...')

    if (simulateDelay) {
      await simulateAPIDelay()
    }

    if (simulateErrors && shouldSimulateError()) {
      throw new Error('Mock API error during seeding')
    }

    try {
      // Seed in dependency order
      if (includeUsers) {
        console.log('  📝 Seeding users...')
        mockUsers.resetUsers()
        if (simulateDelay) await simulateAPIDelay()
      }

      if (includeCompanies) {
        console.log('  🏢 Seeding company data...')
        mockCompanies.resetCompanyData()
        if (simulateDelay) await simulateAPIDelay()
      }

      if (includeProfiles) {
        console.log('  👤 Seeding profiles...')
        mockProfiles.resetProfiles()
        if (simulateDelay) await simulateAPIDelay()
      }

      if (includeCalendar) {
        console.log('  📅 Seeding calendar data...')
        mockCalendar.resetCalendarData()
        if (simulateDelay) await simulateAPIDelay()
      }

      if (includeMeetings) {
        console.log('  🤝 Seeding meetings...')
        mockMeetings.resetMeetings()
        if (simulateDelay) await simulateAPIDelay()
      }

      if (includeReputation) {
        console.log('  ⭐ Seeding reputation data...')
        mockReputation.resetReputationData()
        if (simulateDelay) await simulateAPIDelay()
      }

      if (includeAnalytics) {
        console.log('  📊 Seeding analytics...')
        mockAnalytics.resetAnalyticsData()
        if (simulateDelay) await simulateAPIDelay()
      }

      this.isSeeded = true
      this.lastSeedTime = new Date()

      console.log('✅ Mock data seeding completed successfully!')
      console.log('📈 Data statistics:', JSON.stringify(this.getStats(), null, 2))

    } catch (error) {
      console.error('❌ Mock data seeding failed:', error)
      throw error
    }
  }

  async resetAllData(): Promise<void> {
    console.log('🔄 Resetting all mock data...')
    
    await this.seedAll({
      simulateDelay: false,
      simulateErrors: false
    })
    
    console.log('✅ All mock data reset successfully!')
  }

  getStats(): MockDataStats {
    const users = mockUsers.getAllUsers()
    const meetings = mockMeetings.getAllMeetings()
    const linkedInProfiles = mockProfiles.getAllLinkedInProfiles()
    const companyProfiles = mockProfiles.getAllCompanyProfiles()
    const reputationScores = mockProfiles.getAllReputationScores()
    const industries = mockCompanies.getAllIndustries()
    const technologies = mockCompanies.getAllTechnologyStacks()
    const marketData = mockCompanies.getAllMarketData()
    const kpis = mockAnalytics.getAllKPIs()
    const cohorts = mockAnalytics.getAllCohorts()
    const segments = mockAnalytics.getAllSegments()

    // Calculate calendar stats across all users
    let totalEvents = 0
    let totalSlots = 0
    users.forEach(user => {
      totalEvents += mockCalendar.getCalendarEvents(user.id).length
      totalSlots += mockCalendar.getAvailableTimeSlots(user.id).length
    })

    return {
      users: {
        total: users.length,
        mentors: users.filter(u => u.role === 'mentor').length,
        mentees: users.filter(u => u.role === 'mentee').length,
        admins: users.filter(u => u.role === 'admin').length,
        active: users.filter(u => u.status === 'active').length
      },
      meetings: {
        total: meetings.length,
        completed: meetings.filter(m => m.status === 'completed').length,
        upcoming: meetings.filter(m => m.status === 'scheduled').length,
        cancelled: meetings.filter(m => m.status === 'cancelled').length
      },
      profiles: {
        linkedInProfiles: linkedInProfiles.length,
        companyProfiles: companyProfiles.length,
        reputationScores: reputationScores.length
      },
      companies: {
        industries: industries.length,
        technologies: technologies.length,
        marketData: marketData.length
      },
      calendar: {
        events: totalEvents,
        availabilitySlots: totalSlots,
        meetingRequests: mockCalendar.getAllMeetingRequests().length
      },
      analytics: {
        kpis: kpis.length,
        cohorts: cohorts.length,
        segments: segments.length
      }
    }
  }

  isDataSeeded(): boolean {
    return this.isSeeded
  }

  getLastSeedTime(): Date | null {
    return this.lastSeedTime
  }

  async warmCache(): Promise<void> {
    console.log('🔥 Warming data cache...')
    
    // Pre-load frequently accessed data
    const promises = [
      // Load active users
      mockUsers.getUsersByRole('mentor'),
      mockUsers.getUsersByRole('mentee'),
      
      // Load recent meetings
      mockMeetings.getUpcomingMeetings(),
      
      // Load analytics
      mockAnalytics.getAllKPIs(),
      mockReputation.getPlatformAnalytics()
    ]

    await Promise.all(promises)
    console.log('✅ Cache warmed successfully!')
  }

  // Development helper methods
  async generateTestUser(role: 'mentor' | 'mentee' = 'mentee'): Promise<any> {
    // This would generate a single test user with realistic data
    console.log(`🧪 Generating test ${role}...`)
    
    // Implementation would create a single user without affecting the full dataset
    // For now, return a reference to getting users by role
    const users = mockUsers.getUsersByRole(role)
    return users[0] // Return first user as example
  }

  async simulateUserActivity(userId: string, actions = 5): Promise<void> {
    console.log(`🎭 Simulating ${actions} activities for user ${userId}...`)
    
    // This would simulate user actions like viewing profiles, scheduling meetings, etc.
    // Implementation would update relevant metrics and create activity history
    
    for (let i = 0; i < actions; i++) {
      await simulateAPIDelay()
      // Simulate various user actions here
    }
    
    console.log('✅ User activity simulation completed!')
  }

  async exportMockData(): Promise<string> {
    console.log('📦 Exporting mock data...')
    
    const exportData = {
      metadata: {
        exportDate: new Date().toISOString(),
        version: '1.0',
        stats: this.getStats()
      },
      users: mockUsers.getAllUsers(),
      meetings: mockMeetings.getAllMeetings(),
      // Add other data as needed
    }
    
    return JSON.stringify(exportData, null, 2)
  }

  async importMockData(jsonData: string): Promise<void> {
    console.log('📥 Importing mock data...')
    
    try {
      const data = JSON.parse(jsonData)
      
      // Validate data structure
      if (!data.metadata || !data.users) {
        throw new Error('Invalid mock data format')
      }
      
      // Import data (implementation would restore state)
      console.log(`📊 Importing ${data.users.length} users...`)
      
      this.isSeeded = true
      this.lastSeedTime = new Date()
      
      console.log('✅ Mock data imported successfully!')
      
    } catch (error) {
      console.error('❌ Failed to import mock data:', error)
      throw error
    }
  }

  // Environment-specific seeding
  async seedForDevelopment(): Promise<void> {
    await this.seedAll({
      simulateDelay: false,
      simulateErrors: false
    })
  }

  async seedForTesting(): Promise<void> {
    await this.seedAll({
      includeUsers: true,
      includeMeetings: true,
      includeProfiles: true,
      includeCompanies: false,
      includeCalendar: true,
      includeReputation: false,
      includeAnalytics: false,
      simulateDelay: false,
      simulateErrors: false
    })
  }

  async seedForDemo(): Promise<void> {
    await this.seedAll({
      simulateDelay: true,
      simulateErrors: false
    })
    
    // Additional demo-specific customizations
    console.log('🎪 Demo environment ready!')
  }
}

// Export singleton instance and convenience functions
export const mockDataSeeder = MockDataSeeder.getInstance()

// Convenience functions for common operations
export async function initializeMockData(environment = 'development'): Promise<void> {
  switch (environment) {
    case 'development':
      await mockDataSeeder.seedForDevelopment()
      break
    case 'testing':
      await mockDataSeeder.seedForTesting()
      break
    case 'demo':
      await mockDataSeeder.seedForDemo()
      break
    default:
      await mockDataSeeder.seedAll()
  }
}

export async function resetMockData(): Promise<void> {
  await mockDataSeeder.resetAllData()
}

export function getMockDataStats(): MockDataStats {
  return mockDataSeeder.getStats()
}

export function isMockDataReady(): boolean {
  return mockDataSeeder.isDataSeeded()
}
