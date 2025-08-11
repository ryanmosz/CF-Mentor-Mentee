#!/usr/bin/env tsx
// Mock Data Seeding Script
import { initializeMockData, getMockDataStats, isMockDataReady } from '../lib/mocks/seed'

async function main() {
  console.log('🌱 Capital Factory Mock Data Seeder')
  console.log('==================================')
  
  const environment = process.env.NODE_ENV || 'development'
  console.log(`Environment: ${environment}`)
  
  try {
    // Initialize mock data
    await initializeMockData(environment)
    
    // Verify data was seeded
    if (isMockDataReady()) {
      console.log('\n✅ Mock data seeding completed successfully!')
      
      // Display statistics
      const stats = getMockDataStats()
      console.log('\n📊 Data Summary:')
      console.log(`   Users: ${stats.users.total} (${stats.users.mentors} mentors, ${stats.users.mentees} mentees)`)
      console.log(`   Meetings: ${stats.meetings.total} (${stats.meetings.completed} completed)`)
      console.log(`   Profiles: ${stats.profiles.linkedInProfiles} LinkedIn profiles`)
      console.log(`   Companies: ${stats.companies.industries} industries, ${stats.companies.technologies} technologies`)
      console.log(`   Analytics: ${stats.analytics.kpis} KPIs, ${stats.analytics.cohorts} cohorts`)
      
      console.log('\n🚀 Ready to start development server with: npm run dev')
    } else {
      throw new Error('Mock data seeding verification failed')
    }
    
  } catch (error) {
    console.error('\n❌ Mock data seeding failed:', error)
    process.exit(1)
  }
}

// Run the seeder
if (require.main === module) {
  main()
}

export default main
