// Profile Management Module
export * from './schemas'
export * from './helpers'

// Re-export mock data for easy access
export { mockProfiles } from '../mocks/profiles'
export { mockUsers } from '../mocks/users'
export type { MockUserProfile } from '../mocks/users'
export type { MockLinkedInProfile, MockCompanyProfile, MockReputationScore } from '../mocks/profiles'

// Export reputation system
export * from '../reputation'
