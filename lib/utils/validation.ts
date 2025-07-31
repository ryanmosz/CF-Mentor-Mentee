import { z } from 'zod'

// Email validation schema
export const emailSchema = z
  .string()
  .email('Please enter a valid email address')
  .toLowerCase()
  .trim()

// Password validation schema
export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters long')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number')

// Name validation schemas
export const nameSchema = z
  .string()
  .min(1, 'Name is required')
  .max(50, 'Name must be less than 50 characters')
  .trim()

export const firstNameSchema = nameSchema
export const lastNameSchema = nameSchema

// Phone number validation
export const phoneSchema = z
  .string()
  .regex(/^\+?[\d\s\-\(\)]+$/, 'Please enter a valid phone number')
  .optional()

// URL validation
export const urlSchema = z
  .string()
  .url('Please enter a valid URL')
  .optional()
  .or(z.literal(''))

// LinkedIn URL validation
export const linkedinSchema = z
  .string()
  .url('Please enter a valid LinkedIn URL')
  .refine(
    (url) => url.includes('linkedin.com'),
    'Please enter a valid LinkedIn URL'
  )
  .optional()
  .or(z.literal(''))

// Role validation
export const roleSchema = z.enum(['mentor', 'mentee', 'admin'])

// Company schema
export const companySchema = z
  .string()
  .min(1, 'Company name is required')
  .max(100, 'Company name must be less than 100 characters')
  .trim()
  .optional()

// Title schema
export const titleSchema = z
  .string()
  .min(1, 'Job title is required')
  .max(100, 'Job title must be less than 100 characters')
  .trim()
  .optional()

// Bio schema
export const bioSchema = z
  .string()
  .max(500, 'Bio must be less than 500 characters')
  .trim()
  .optional()

// Tags schema
export const tagsSchema = z
  .array(z.string().min(1).max(30))
  .max(10, 'Maximum 10 tags allowed')
  .optional()

// Date schemas
export const dateSchema = z.coerce.date()
export const futureDateSchema = z.coerce
  .date()
  .refine((date) => date > new Date(), 'Date must be in the future')

// UUID schema
export const uuidSchema = z.string().uuid('Please provide a valid ID')

// Pagination schemas
export const pageSchema = z.coerce.number().int().min(1).default(1)
export const limitSchema = z.coerce.number().int().min(1).max(100).default(20)

export const paginationSchema = z.object({
  page: pageSchema,
  limit: limitSchema,
})

// Search schema
export const searchSchema = z
  .string()
  .min(1, 'Search query must be at least 1 character')
  .max(100, 'Search query must be less than 100 characters')
  .trim()
  .optional()

// Sorting schemas
export const sortOrderSchema = z.enum(['asc', 'desc']).default('desc')
export const sortBySchema = z.string().min(1)

export const sortingSchema = z.object({
  sortBy: sortBySchema.optional(),
  sortOrder: sortOrderSchema,
})

// Combined common query schema
export const querySchema = z.object({
  ...paginationSchema.shape,
  ...sortingSchema.shape,
  search: searchSchema,
})

// File upload validation
export const fileTypeSchema = z.enum([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
])

export const fileSizeSchema = z.number().max(10 * 1024 * 1024) // 10MB max

// Timezone schema
export const timezoneSchema = z
  .string()
  .min(1, 'Timezone is required')
  .default('America/Chicago')

// Meeting duration schema (in minutes)
export const durationSchema = z
  .number()
  .int()
  .min(15, 'Meeting must be at least 15 minutes')
  .max(180, 'Meeting cannot exceed 3 hours')
  .default(60)

// Status schemas
export const userStatusSchema = z.enum(['active', 'inactive', 'pending'])
export const bookingStatusSchema = z.enum([
  'scheduled',
  'completed',
  'cancelled',
  'no-show',
])
export const matchStatusSchema = z.enum([
  'pending',
  'accepted',
  'declined',
  'expired',
])

// Validation utility functions
export function validateEmail(email: string): boolean {
  try {
    emailSchema.parse(email)
    return true
  } catch {
    return false
  }
}

export function validatePassword(password: string): boolean {
  try {
    passwordSchema.parse(password)
    return true
  } catch {
    return false
  }
}

export function sanitizeString(input: string): string {
  return input
    .trim()
    .replace(/[<>]/g, '') // Remove potential HTML tags
    .slice(0, 1000) // Limit length
}

export function normalizeEmail(email: string): string {
  return email.toLowerCase().trim()
}
