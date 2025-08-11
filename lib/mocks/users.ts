// Mock User Data Generation - Enhanced with Austin Tech Ecosystem
import { faker } from '@faker-js/faker'
import { User } from '../auth/helpers'
import { MOCK_CONFIG, TAXONOMIES, generateId, getRandomElements, getRandomElement, getProfileImageUrl } from './utils'
import { enhancedMockUsers, EnhancedMockUserProfile } from './enhanced-users'

export interface MockUserProfile extends User {
  company?: string
  title?: string
  bio?: string
  location?: string
  timezone: string
  linkedinUrl?: string
  profileImageUrl: string
  status: 'active' | 'inactive' | 'pending'
  profileCompleteness: number
  joinedAt: Date
  lastActive: Date
  industries: string[]
  technologies: string[]
  expertiseAreas: string[]
  stage?: string // For mentees
  yearsExperience?: number // For mentors
  previousCompanies?: string[]
  education?: Array<{
    school: string
    degree: string
    field: string
    graduationYear: number
  }>
  // Notification-related fields
  phoneNumber?: string
  pushToken?: string
  preferences: {
    meetingFrequency: 'weekly' | 'biweekly' | 'monthly'
    sessionDuration: 30 | 60 | 90
    communicationStyle: 'direct' | 'collaborative' | 'supportive'
    topics: string[]
    bufferTimeMinutes?: number // For mentors only
  }
}

class MockUserGenerator {
  private static instance: MockUserGenerator
  private users: MockUserProfile[] = []
  private usersById: Map<string, MockUserProfile> = new Map()
  private usersByEmail: Map<string, MockUserProfile> = new Map()

  static getInstance(): MockUserGenerator {
    if (!MockUserGenerator.instance) {
      MockUserGenerator.instance = new MockUserGenerator()
      MockUserGenerator.instance.generateUsers()
    }
    return MockUserGenerator.instance
  }

  private generateMentor(): MockUserProfile {
    const firstName = faker.person.firstName()
    const lastName = faker.person.lastName()
    const company = faker.company.name()
    const domain = faker.internet.domainName()
    const id = generateId('user')

    return {
      id,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${domain}`,
      role: 'mentor',
      firstName,
      lastName,
      company,
      title: getRandomElement([
        'CEO', 'CTO', 'VP Engineering', 'Head of Product', 'Head of Growth',
        'VP Marketing', 'Chief Revenue Officer', 'Head of Operations',
        'VP Sales', 'Chief Data Officer', 'Head of Design'
      ]),
      bio: faker.lorem.paragraphs(2),
      location: `${faker.location.city()}, ${faker.location.state()}`,
      timezone: getRandomElement(TAXONOMIES.timeZones),
      linkedinUrl: `https://linkedin.com/in/${firstName.toLowerCase()}-${lastName.toLowerCase()}`,
      profileImageUrl: getProfileImageUrl(id),
      status: faker.helpers.weightedArrayElement([
        { weight: 85, value: 'active' },
        { weight: 10, value: 'inactive' },
        { weight: 5, value: 'pending' }
      ]),
      profileCompleteness: faker.number.int({ min: 75, max: 100 }),
      joinedAt: faker.date.between({ from: '2022-01-01', to: '2024-01-01' }),
      lastActive: faker.date.recent({ days: 7 }),
      industries: getRandomElements(TAXONOMIES.industries, faker.number.int({ min: 1, max: 3 })),
      technologies: getRandomElements(TAXONOMIES.technologies, faker.number.int({ min: 2, max: 5 })),
      expertiseAreas: getRandomElements(TAXONOMIES.expertiseAreas, faker.number.int({ min: 2, max: 4 })),
      yearsExperience: faker.number.int({ min: 5, max: 25 }),
      previousCompanies: Array.from({ length: faker.number.int({ min: 1, max: 4 }) }, () => faker.company.name()),
      education: [{
        school: faker.helpers.arrayElement([
          'Stanford University', 'MIT', 'Harvard University', 'UC Berkeley',
          'University of Texas at Austin', 'Carnegie Mellon', 'Yale University'
        ]),
        degree: getRandomElement(['BS', 'MS', 'MBA', 'PhD']),
        field: getRandomElement([
          'Computer Science', 'Engineering', 'Business Administration',
          'Economics', 'Marketing', 'Finance'
        ]),
        graduationYear: faker.number.int({ min: 1995, max: 2020 })
      }],
      preferences: {
        meetingFrequency: getRandomElement(['weekly', 'biweekly', 'monthly']),
        sessionDuration: getRandomElement([30, 60, 90]),
        communicationStyle: getRandomElement(['direct', 'collaborative', 'supportive']),
        topics: getRandomElements(TAXONOMIES.expertiseAreas, faker.number.int({ min: 2, max: 4 })),
        bufferTimeMinutes: getRandomElement([0, 5, 10, 15])
      }
    }
  }

  private generateMentee(): MockUserProfile {
    const firstName = faker.person.firstName()
    const lastName = faker.person.lastName()
    const company = faker.company.name()
    const domain = faker.internet.domainName()
    const id = generateId('user')

    return {
      id,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${domain}`,
      role: 'mentee',
      firstName,
      lastName,
      company,
      title: getRandomElement([
        'Founder', 'Co-founder', 'CEO', 'CTO', 'VP Product',
        'Head of Engineering', 'Product Manager', 'Head of Marketing',
        'VP Operations', 'Chief Strategy Officer'
      ]),
      bio: faker.lorem.paragraphs(2),
      location: `${faker.location.city()}, ${faker.location.state()}`,
      timezone: getRandomElement(TAXONOMIES.timeZones),
      linkedinUrl: `https://linkedin.com/in/${firstName.toLowerCase()}-${lastName.toLowerCase()}`,
      profileImageUrl: getProfileImageUrl(id),
      status: faker.helpers.weightedArrayElement([
        { weight: 90, value: 'active' },
        { weight: 7, value: 'inactive' },
        { weight: 3, value: 'pending' }
      ]),
      profileCompleteness: faker.number.int({ min: 60, max: 95 }),
      joinedAt: faker.date.between({ from: '2023-01-01', to: '2024-12-01' }),
      lastActive: faker.date.recent({ days: 3 }),
      industries: getRandomElements(TAXONOMIES.industries, faker.number.int({ min: 1, max: 2 })),
      technologies: getRandomElements(TAXONOMIES.technologies, faker.number.int({ min: 1, max: 4 })),
      expertiseAreas: getRandomElements(TAXONOMIES.expertiseAreas, faker.number.int({ min: 1, max: 3 })),
      stage: getRandomElement(TAXONOMIES.stages),
      yearsExperience: faker.number.int({ min: 0, max: 10 }),
      previousCompanies: Array.from({ length: faker.number.int({ min: 0, max: 3 }) }, () => faker.company.name()),
      education: [{
        school: faker.helpers.arrayElement([
          'University of Texas at Austin', 'Rice University', 'Texas A&M University',
          'Stanford University', 'MIT', 'Harvard University', 'UC Berkeley'
        ]),
        degree: getRandomElement(['BS', 'MS', 'MBA']),
        field: getRandomElement([
          'Computer Science', 'Engineering', 'Business Administration',
          'Economics', 'Marketing', 'Design'
        ]),
        graduationYear: faker.number.int({ min: 2010, max: 2024 })
      }],
      phoneNumber: '+1512' + faker.string.numeric(7),
      pushToken: `push_${faker.string.alphanumeric(64)}`,
      preferences: {
        meetingFrequency: getRandomElement(['weekly', 'biweekly', 'monthly']),
        sessionDuration: getRandomElement([30, 60, 90]),
        communicationStyle: getRandomElement(['direct', 'collaborative', 'supportive']),
        topics: getRandomElements(TAXONOMIES.expertiseAreas, faker.number.int({ min: 1, max: 3 }))
      }
    }
  }

  private generateAdmin(): MockUserProfile {
    const firstName = faker.person.firstName()
    const lastName = faker.person.lastName()
    const id = generateId('admin')

    return {
      id,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@capitalfactory.com`,
      role: 'admin',
      firstName,
      lastName,
      company: 'Capital Factory',
      title: getRandomElement(['Platform Admin', 'Community Manager', 'Operations Manager']),
      bio: faker.lorem.paragraph(),
      location: 'Austin, TX',
      timezone: 'America/Chicago',
      profileImageUrl: getProfileImageUrl(id),
      status: 'active',
      profileCompleteness: 100,
      joinedAt: faker.date.between({ from: '2020-01-01', to: '2023-01-01' }),
      lastActive: faker.date.recent({ days: 1 }),
      industries: ['Business Services'],
      technologies: ['Cloud Software & Infrastructure'],
      expertiseAreas: ['Team Building', 'Business Model'],
      phoneNumber: '+1512' + faker.string.numeric(7),
      pushToken: `push_${faker.string.alphanumeric(64)}`,
      preferences: {
        meetingFrequency: 'monthly',
        sessionDuration: 30,
        communicationStyle: 'supportive',
        topics: ['Team Building']
      }
    }
  }

  private generateUsers(): void {
    // Generate predefined users from auth tokens
    const predefinedUsers: MockUserProfile[] = [
      {
        id: '550e8400-e29b-41d4-a716-446655440001',
        email: 'sarah.chen@techstartup.com',
        role: 'mentor',
        firstName: 'Sarah',
        lastName: 'Chen',
        company: 'TechStartup Inc',
        title: 'VP Engineering',
        bio: 'Experienced engineering leader with 12+ years building scalable platforms. Passionate about helping early-stage startups navigate technical challenges and build strong engineering cultures.',
        location: 'Austin, TX',
        timezone: 'America/Chicago',
        linkedinUrl: 'https://linkedin.com/in/sarah-chen',
        profileImageUrl: getProfileImageUrl('550e8400-e29b-41d4-a716-446655440001'),
        status: 'active',
        profileCompleteness: 95,
        joinedAt: new Date('2022-03-15'),
        lastActive: new Date(),
        industries: ['SaaS', 'Artificial Intelligence'],
        technologies: ['Cloud Software & Infrastructure', 'Machine Learning', 'DevOps'],
        expertiseAreas: ['Technical Architecture', 'Team Building', 'Product Development'],
        yearsExperience: 12,
        previousCompanies: ['Google', 'Stripe', 'Atlassian'],
        education: [{
          school: 'Stanford University',
          degree: 'MS',
          field: 'Computer Science',
          graduationYear: 2012
        }],
        phoneNumber: '+15125551234',
        pushToken: 'push_sarah_chen_test_token_abc123',
        preferences: {
          meetingFrequency: 'biweekly',
          sessionDuration: 60,
          communicationStyle: 'collaborative',
          topics: ['Technical Architecture', 'Team Building'],
          bufferTimeMinutes: 10
        }
      }
      // Add other predefined users as needed...
    ]

    // Generate additional users
    const mentors = Array.from({ length: MOCK_CONFIG.TOTAL_MENTORS - 1 }, () => this.generateMentor())
    const mentees = Array.from({ length: MOCK_CONFIG.TOTAL_MENTEES }, () => this.generateMentee())
    const admins = Array.from({ length: MOCK_CONFIG.TOTAL_ADMINS }, () => this.generateAdmin())

    this.users = [...predefinedUsers, ...mentors, ...mentees, ...admins]

    // Create lookup maps
    this.users.forEach(user => {
      this.usersById.set(user.id, user)
      this.usersByEmail.set(user.email.toLowerCase(), user)
    })
  }

  getAllUsers(): MockUserProfile[] {
    return [...this.users]
  }

  getUserById(id: string): MockUserProfile | null {
    return this.usersById.get(id) || null
  }

  getUserByEmail(email: string): MockUserProfile | null {
    return this.usersByEmail.get(email.toLowerCase()) || null
  }

  getUsersByRole(role: User['role']): MockUserProfile[] {
    return this.users.filter(user => user.role === role)
  }

  searchUsers(query: string): MockUserProfile[] {
    const searchTerm = query.toLowerCase()
    return this.users.filter(user =>
      user.firstName.toLowerCase().includes(searchTerm) ||
      user.lastName.toLowerCase().includes(searchTerm) ||
      user.email.toLowerCase().includes(searchTerm) ||
      user.company?.toLowerCase().includes(searchTerm) ||
      user.industries.some(industry => industry.toLowerCase().includes(searchTerm)) ||
      user.technologies.some(tech => tech.toLowerCase().includes(searchTerm))
    )
  }

  resetUsers(): void {
    this.users = []
    this.usersById.clear()
    this.usersByEmail.clear()
    this.generateUsers()
  }
}

// Export singleton instance (backward compatibility wrapper)
const originalMockUsers = MockUserGenerator.getInstance()

// Enhanced mock users with Austin tech ecosystem data
export const mockUsers = {
  getAllUsers(): MockUserProfile[] {
    return enhancedMockUsers.getAllUsers() as MockUserProfile[]
  },
  
  getUserById(id: string): MockUserProfile | null {
    return enhancedMockUsers.getUserById(id) as MockUserProfile | null
  },
  
  getUserByEmail(email: string): MockUserProfile | null {
    return enhancedMockUsers.getUserByEmail(email) as MockUserProfile | null
  },
  
  getUsersByRole(role: User['role']): MockUserProfile[] {
    return enhancedMockUsers.getUsersByRole(role) as MockUserProfile[]
  },
  
  searchUsers(query: string): MockUserProfile[] {
    return enhancedMockUsers.searchUsers(query) as MockUserProfile[]
  },
  
  resetUsers(): void {
    enhancedMockUsers.resetUsers()
  }
}

// Also export the enhanced version directly
export { enhancedMockUsers }
export type { EnhancedMockUserProfile }
