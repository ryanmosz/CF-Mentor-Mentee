// Mock Data Utilities
import { faker } from '@faker-js/faker'

// Set consistent seed for reproducible mock data
faker.seed(2024)

// Helper function for decimal rounding
export function roundTo(value: number, decimals: number): number {
  return Math.round(value * Math.pow(10, decimals)) / Math.pow(10, decimals)
}

export const MOCK_CONFIG = {
  TOTAL_USERS: 500,
  TOTAL_MENTORS: 200,
  TOTAL_MENTEES: 280,
  TOTAL_ADMINS: 15,
  TOTAL_COORDINATORS: 5,
  MEETINGS_HISTORY_MONTHS: 12,
  DEFAULT_TIMEZONE: 'America/Chicago'
}

export const TAXONOMIES = {
  industries: [
    'Advertising', 'Aerospace', 'Agriculture & Food Supply', 'Artificial Intelligence',
    'Automotive', 'Business Services', 'Cannabis', 'Cleantech & Renewable Energy',
    'Computing & Developer Tools', 'Consumer Goods', 'Cybersecurity', 'E-commerce',
    'Education', 'Entertainment & Media', 'Financial Services', 'Gaming',
    'Healthcare', 'Insurance', 'Legal Tech', 'Logistics', 'Manufacturing',
    'Real Estate', 'Retail', 'SaaS', 'Social Impact', 'Sports Tech', 'Travel & Hospitality'
  ],
  
  technologies: [
    '3D Printing', 'Advanced Materials', 'Artificial Intelligence', 'Big Data & Analytics',
    'Biotechnology', 'Blockchain', 'Cloud Software & Infrastructure', 'Computer Vision',
    'Cryptocurrency', 'Cybersecurity', 'DevOps', 'Edge Computing', 'IoT',
    'Machine Learning', 'Natural Language Processing', 'Quantum Computing',
    'Robotics', 'Virtual Reality', 'Augmented Reality'
  ],
  
  stages: ['Pre-seed', 'Seed', 'Series A', 'Series B', 'Series C+', 'Growth', 'IPO'],
  
  expertiseAreas: [
    'Fundraising', 'Product Development', 'Marketing & Growth', 'Sales Strategy',
    'Team Building', 'Technical Architecture', 'Business Model', 'Financial Planning',
    'Legal & Compliance', 'International Expansion', 'M&A', 'Board Management'
  ],
  
  meetingTypes: [
    'General Mentoring', 'Fundraising Strategy', 'Product Feedback', 'Technical Review',
    'Market Entry', 'Team Scaling', 'Customer Development', 'Partnership Strategy'
  ],
  
  timeZones: [
    'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles',
    'Europe/London', 'Europe/Berlin', 'Asia/Tokyo', 'Australia/Sydney'
  ]
}

// Utility functions for consistent data generation
export function getRandomElement<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)]
}

export function getRandomElements<T>(array: T[], count: number): T[] {
  const shuffled = [...array].sort(() => 0.5 - Math.random())
  return shuffled.slice(0, count)
}

export function generateId(prefix = 'id'): string {
  return `${prefix}-${faker.string.uuid().substring(0, 8)}`
}

export function simulateAPIDelay(): Promise<void> {
  const delay = faker.number.int({ min: 50, max: 150 })
  return new Promise(resolve => setTimeout(resolve, delay))
}

export function shouldSimulateError(errorRate = 0.02): boolean {
  return Math.random() < errorRate
}

export function generateConsistentHash(input: string): number {
  let hash = 0
  for (let i = 0; i < input.length; i++) {
    const char = input.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash // Convert to 32-bit integer
  }
  return Math.abs(hash)
}

export function getProfileImageUrl(userId: string): string {
  const hash = generateConsistentHash(userId)
  return `https://i.pravatar.cc/300?u=${hash}`
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount)
}

export function formatDateTime(date: Date): string {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}
