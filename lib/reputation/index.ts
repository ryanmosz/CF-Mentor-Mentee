// Reputation System - Main exports
export { reputationEngine } from './engine'
export { reputationAnalytics } from './analytics'
export { reputationAccessControl } from './access-control'

export type {
  ReputationUpdate,
  ReputationCalculationParams,
  ReputationTrend,
  ReputationInsights,
  ReputationFactor
} from './engine'

export type {
  ReputationAnalytics,
  ReputationMetrics,
  ReputationAlert
} from './analytics'

export type {
  AccessLevel,
  PremiumFeatures,
  ReputationGate
} from './access-control'

// Utility functions for easy access
import { reputationEngine } from './engine'
import { reputationAnalytics } from './analytics'
import { reputationAccessControl } from './access-control'

/**
 * Quick access to user's current reputation score
 */
export function getUserReputationScore(userId: string): number {
  const reputation = reputationEngine.calculateUserReputation(userId)
  return reputation.overallScore
}

/**
 * Check if user meets minimum reputation requirement
 */
export function meetsReputationRequirement(userId: string, minimumScore: number): boolean {
  const score = getUserReputationScore(userId)
  return score >= minimumScore
}

/**
 * Get user's access tier (basic/premium/elite)
 */
export function getUserAccessTier(userId: string): 'basic' | 'premium' | 'elite' {
  const accessLevel = reputationAccessControl.getUserAccessLevel(userId)
  return accessLevel.tier
}

/**
 * Initialize reputation system with bulk calculation
 */
export async function initializeReputationSystem(): Promise<void> {
  console.log('🔧 Initializing Reputation System...')
  
  try {
    // Bulk recalculate all user reputations
    const results = await reputationEngine.bulkRecalculateReputation()
    console.log(`✅ Calculated reputation for ${results.size} users`)
    
    // Generate initial analytics
    const analytics = reputationAnalytics.generatePlatformAnalytics()
    console.log(`📊 Generated analytics for ${analytics.overview.totalUsers} users`)
    
    console.log('🎉 Reputation System initialized successfully')
    
  } catch (error) {
    console.error('❌ Failed to initialize reputation system:', error)
    throw error
  }
}

/**
 * Process a meeting completion and update reputation
 */
export async function processMeetingCompletion(
  mentorId: string,
  menteeId: string,
  meetingId: string,
  completed: boolean,
  rating?: number
): Promise<void> {
  const { ReputationFactor } = await import('./engine')
  
  if (completed) {
    // Update attendance for both users
    await reputationEngine.processReputationUpdate({
      userId: mentorId,
      factor: ReputationFactor.MEETING_ATTENDANCE,
      value: 1.0,
      weight: 1.0,
      reason: `Meeting ${meetingId} completed`,
      metadata: { meetingId, partner: menteeId }
    })

    await reputationEngine.processReputationUpdate({
      userId: menteeId,
      factor: ReputationFactor.MEETING_ATTENDANCE,
      value: 1.0,
      weight: 1.0,
      reason: `Meeting ${meetingId} completed`,
      metadata: { meetingId, partner: mentorId }
    })
  } else {
    // Penalize for cancellation
    await reputationEngine.processReputationUpdate({
      userId: mentorId,
      factor: ReputationFactor.CANCELLATION_RATE,
      value: 0.0,
      weight: 0.5,
      reason: `Meeting ${meetingId} cancelled`,
      metadata: { meetingId, partner: menteeId }
    })
  }

  // Process rating if provided
  if (rating && completed) {
    const ratingValue = (rating - 1) / 4 // Convert 1-5 to 0-1 scale
    
    await reputationEngine.processReputationUpdate({
      userId: mentorId,
      factor: ReputationFactor.PEER_FEEDBACK,
      value: ratingValue,
      weight: 1.0,
      reason: `Received ${rating}/5 rating from mentee`,
      metadata: { meetingId, rating, ratedBy: menteeId }
    })
  }
}

/**
 * Process message response time update
 */
export async function processMessageResponse(
  userId: string,
  responseTimeHours: number
): Promise<void> {
  const { ReputationFactor } = await import('./engine')
  
  // Convert response time to score (0-1, where faster = higher score)
  const responseScore = Math.max(0, Math.min(1, 1 - (responseTimeHours / 48)))
  
  await reputationEngine.processReputationUpdate({
    userId,
    factor: ReputationFactor.RESPONSE_TIME,
    value: responseScore,
    weight: 1.0,
    reason: `Message response time: ${responseTimeHours} hours`,
    metadata: { responseTimeHours }
  })
}

/**
 * Process profile engagement activity
 */
export async function processProfileEngagement(
  userId: string,
  activity: 'profile_view' | 'profile_update' | 'skill_add' | 'bio_update'
): Promise<void> {
  const { ReputationFactor } = await import('./engine')
  
  let value = 0.1 // Small positive impact
  let reason = 'Profile engagement activity'
  
  switch (activity) {
    case 'profile_update':
      value = 0.3
      reason = 'Profile updated'
      break
    case 'skill_add':
      value = 0.2
      reason = 'Skills added to profile'
      break
    case 'bio_update':
      value = 0.25
      reason = 'Bio updated'
      break
    case 'profile_view':
      value = 0.05
      reason = 'Profile viewed'
      break
  }
  
  await reputationEngine.processReputationUpdate({
    userId,
    factor: ReputationFactor.PROFILE_ENGAGEMENT,
    value,
    weight: 0.5, // Lower weight for engagement activities
    reason,
    metadata: { activity }
  })
}

const reputationSystem = {
  reputationEngine,
  reputationAnalytics,
  reputationAccessControl,
  getUserReputationScore,
  meetsReputationRequirement,
  getUserAccessTier,
  initializeReputationSystem,
  processMeetingCompletion,
  processMessageResponse,
  processProfileEngagement
}

export default reputationSystem
