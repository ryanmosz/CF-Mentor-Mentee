// Profile Management Validation Schemas
import { z } from 'zod'

// Base profile schema matching the database structure
export const profileSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  role: z.enum(['mentor', 'mentee', 'admin']),
  firstName: z.string().min(1, 'First name is required').max(50),
  lastName: z.string().min(1, 'Last name is required').max(50),
  email: z.string().email('Invalid email format'),
  title: z.string().max(100).optional().nullable(),
  company: z.string().max(100).optional().nullable(),
  bio: z.string().max(1000).optional().nullable(),
  location: z.string().max(100).optional().nullable(),
  timezone: z.string().default('America/Chicago'),
  linkedinUrl: z.string().url('Invalid LinkedIn URL').optional().nullable(),
  profileImageUrl: z.string().url('Invalid image URL').optional().nullable(),
  stage: z.string().max(50).optional().nullable(),
  yearsExperience: z.number().int().min(0).max(50).optional().nullable(),
  industries: z.array(z.string()).default([]),
  previousCompanies: z.array(z.string()).default([]),
  expertiseAreas: z.array(z.string()).default([]),
  technologies: z.array(z.string()).default([]),
  isPublic: z.boolean().default(true),
  isAvailable: z.boolean().default(true),
  profileCompleteness: z.number().min(0).max(100).default(0),
  aiEmbedding: z.string().optional().nullable(),
  preferences: z.object({
    meetingFrequency: z.enum(['weekly', 'biweekly', 'monthly']).default('biweekly'),
    sessionDuration: z.number().refine(val => [30, 60, 90].includes(val)).default(60),
    communicationStyle: z.enum(['direct', 'collaborative', 'supportive']).default('collaborative'),
    topics: z.array(z.string()).default([]),
    maxMentees: z.number().int().min(1).max(20).optional(),
    preferredTimeSlots: z.array(z.string()).default([]),
    geographicPreference: z.enum(['local', 'national', 'global']).default('national')
  }).default({})
})

// Create profile schema (excludes id and calculated fields)
export const createProfileSchema = profileSchema.omit({
  id: true,
  profileCompleteness: true,
  aiEmbedding: true
})

// Update profile schema (all fields optional except id)
export const updateProfileSchema = profileSchema.partial().required({ id: true })

// Profile search/filter schema
export const profileSearchSchema = z.object({
  query: z.string().optional(),
  role: z.enum(['mentor', 'mentee', 'admin']).optional(),
  industries: z.array(z.string()).optional(),
  technologies: z.array(z.string()).optional(),
  expertiseAreas: z.array(z.string()).optional(),
  stage: z.string().optional(),
  location: z.string().optional(),
  minExperience: z.number().int().min(0).optional(),
  maxExperience: z.number().int().max(50).optional(),
  isAvailable: z.boolean().optional(),
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(20),
  sortBy: z.enum(['profileCompleteness', 'yearsExperience', 'joinedAt', 'lastActive']).default('lastActive'),
  sortOrder: z.enum(['asc', 'desc']).default('desc')
})

// Profile tag schema for skills/interests management
export const profileTagSchema = z.object({
  id: z.string().uuid(),
  profileId: z.string().uuid(),
  tag: z.string().min(1).max(50),
  category: z.enum(['skill', 'interest', 'industry', 'technology']),
  aiConfidence: z.number().min(0).max(1).default(1.0),
  isVerified: z.boolean().default(false)
})

export const createProfileTagSchema = profileTagSchema.omit({ id: true })

// LinkedIn enrichment schema
export const linkedinEnrichmentSchema = z.object({
  profileUrl: z.string().url('Invalid LinkedIn URL'),
  enrichmentType: z.enum(['basic', 'full']).default('basic')
})

// Profile analytics schema
export const profileAnalyticsSchema = z.object({
  profileId: z.string().uuid(),
  period: z.enum(['week', 'month', 'quarter', 'year']).default('month'),
  metrics: z.array(z.enum([
    'views', 'matches', 'connections', 'meetings', 
    'response_rate', 'availability_utilization'
  ])).default(['views', 'matches', 'connections'])
})

// Export types
export type Profile = z.infer<typeof profileSchema>
export type CreateProfile = z.infer<typeof createProfileSchema>
export type UpdateProfile = z.infer<typeof updateProfileSchema>
export type ProfileSearch = z.infer<typeof profileSearchSchema>
export type ProfileTag = z.infer<typeof profileTagSchema>
export type CreateProfileTag = z.infer<typeof createProfileTagSchema>
export type LinkedInEnrichment = z.infer<typeof linkedinEnrichmentSchema>
export type ProfileAnalytics = z.infer<typeof profileAnalyticsSchema>
