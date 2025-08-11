// Mock Meeting Data - Enhanced with Realistic Content
import { faker } from '@faker-js/faker'
import { generateId, getRandomElement, TAXONOMIES, MOCK_CONFIG } from './utils'
import { mockUsers } from './users'
import { enhancedMockMeetings, EnhancedMockMeeting } from './enhanced-meetings'

export interface MockMeeting {
  id: string
  mentorId: string
  menteeId: string
  title: string
  description?: string
  scheduledStartTime: Date
  scheduledEndTime: Date
  actualStartTime?: Date
  actualEndTime?: Date
  status: 'scheduled' | 'in-progress' | 'completed' | 'cancelled' | 'no-show'
  meetingType: string
  meetingUrl?: string
  agenda?: string
  notes?: string
  feedback?: {
    mentorRating?: number
    menteeRating?: number
    mentorComments?: string
    menteeComments?: string
    wouldRecommend?: boolean
  }
  cancellationReason?: string
  cancelledBy?: string
  followUpScheduled?: boolean
  topicsDiscussed?: string[]
  createdAt: Date
  updatedAt: Date
}

export interface MockAvailabilitySlot {
  id: string
  userId: string
  dayOfWeek: number // 0-6 (Sunday-Saturday)
  startTime: string // HH:MM format
  endTime: string // HH:MM format
  timezone: string
  isRecurring: boolean
  isAvailable: boolean
  createdAt: Date
}

export interface MockBooking {
  id: string
  mentorId: string
  menteeId: string
  slotId: string
  startTime: Date
  endTime: Date
  status: 'pending' | 'confirmed' | 'cancelled'
  agenda?: string
  meetingUrl?: string
  notes?: string
  cancelledBy?: string
  cancellationReason?: string
  location: 'online' | 'in-person' | 'custom'
  customLocation?: string
  createdAt: Date
  updatedAt: Date
}

class MockMeetingGenerator {
  private static instance: MockMeetingGenerator
  private meetings: MockMeeting[] = []
  private availabilitySlots: MockAvailabilitySlot[] = []
  private bookings: MockBooking[] = []

  static getInstance(): MockMeetingGenerator {
    if (!MockMeetingGenerator.instance) {
      MockMeetingGenerator.instance = new MockMeetingGenerator()
      MockMeetingGenerator.instance.generateMeetingData()
    }
    return MockMeetingGenerator.instance
  }

  private generateMeetingHistory(): void {
    const mentors = mockUsers.getUsersByRole('mentor')
    const mentees = mockUsers.getUsersByRole('mentee')
    
    // Generate meetings for the past 12 months
    const startDate = new Date()
    startDate.setMonth(startDate.getMonth() - MOCK_CONFIG.MEETINGS_HISTORY_MONTHS)
    
    const meetingsToGenerate = 2000 // Realistic number of historical meetings
    
    for (let i = 0; i < meetingsToGenerate; i++) {
      const mentor = getRandomElement(mentors)
      const mentee = getRandomElement(mentees)
      const meetingDate = faker.date.between({ from: startDate, to: new Date() })
      
      const duration = getRandomElement([30, 60, 90]) // minutes
      const endTime = new Date(meetingDate.getTime() + duration * 60 * 1000)
      
      const status = faker.helpers.weightedArrayElement([
        { weight: 85, value: 'completed' },
        { weight: 10, value: 'cancelled' },
        { weight: 5, value: 'no-show' }
      ])
      
      const meeting: MockMeeting = {
        id: generateId('meeting'),
        mentorId: mentor.id,
        menteeId: mentee.id,
        title: `${getRandomElement(TAXONOMIES.meetingTypes)} Session`,
        description: faker.lorem.paragraph(),
        scheduledStartTime: meetingDate,
        scheduledEndTime: endTime,
        status,
        meetingType: getRandomElement(TAXONOMIES.meetingTypes),
        meetingUrl: `https://meet.google.com/${faker.string.alphanumeric(10)}-${faker.string.alphanumeric(4)}-${faker.string.alphanumeric(3)}`,
        agenda: faker.lorem.sentences(3),
        createdAt: faker.date.between({ 
          from: new Date(meetingDate.getTime() - 7 * 24 * 60 * 60 * 1000), 
          to: meetingDate 
        }),
        updatedAt: meetingDate
      }
      
      // Add actual times for completed meetings
      if (status === 'completed') {
        meeting.actualStartTime = new Date(meetingDate.getTime() + faker.number.int({ min: -5, max: 10 }) * 60 * 1000)
        meeting.actualEndTime = new Date(endTime.getTime() + faker.number.int({ min: -10, max: 15 }) * 60 * 1000)
        meeting.notes = faker.lorem.paragraphs(2)
        meeting.topicsDiscussed = [getRandomElement(TAXONOMIES.expertiseAreas.slice(0, 3))]
        meeting.followUpScheduled = faker.datatype.boolean(0.3)
        
        // Generate feedback
        if (faker.datatype.boolean(0.75)) { // 75% feedback completion rate
          meeting.feedback = {
            mentorRating: faker.number.int({ min: 3, max: 5 }),
            menteeRating: faker.number.int({ min: 3, max: 5 }),
            mentorComments: faker.lorem.sentences(2),
            menteeComments: faker.lorem.sentences(2),
            wouldRecommend: faker.datatype.boolean(0.85)
          }
        }
      }
      
      // Add cancellation details
      if (status === 'cancelled') {
        meeting.cancellationReason = getRandomElement([
          'Schedule conflict',
          'Personal emergency',
          'Work priority',
          'Illness',
          'Technical issues'
        ])
        meeting.cancelledBy = getRandomElement([mentor.id, mentee.id])
      }
      
      this.meetings.push(meeting)
    }
  }

  private generateAvailabilitySlots(): void {
    const users = mockUsers.getAllUsers().filter(user => user.role !== 'admin')
    
    users.forEach(user => {
      // Generate 3-5 availability slots per user
      const numSlots = faker.number.int({ min: 3, max: 5 })
      
      for (let i = 0; i < numSlots; i++) {
        const dayOfWeek = faker.number.int({ min: 1, max: 5 }) // Monday to Friday
        const startHour = faker.number.int({ min: 9, max: 16 }) // 9 AM to 4 PM
        const duration = getRandomElement([1, 2, 3]) // 1-3 hours
        
        const slot: MockAvailabilitySlot = {
          id: generateId('slot'),
          userId: user.id,
          dayOfWeek,
          startTime: `${startHour.toString().padStart(2, '0')}:00`,
          endTime: `${(startHour + duration).toString().padStart(2, '0')}:00`,
          timezone: user.timezone,
          isRecurring: true,
          isAvailable: faker.datatype.boolean(0.8), // 80% available
          createdAt: faker.date.recent({ days: 30 })
        }
        
        this.availabilitySlots.push(slot)
      }
    })
  }

  private generateUpcomingBookings(): void {
    const mentors = mockUsers.getUsersByRole('mentor')
    const mentees = mockUsers.getUsersByRole('mentee')
    
    // Add specific bookings for demo users first
    this.generateDemoUserBookings()
    
    // Generate 50 upcoming bookings for other users
    for (let i = 0; i < 50; i++) {
      const mentor = getRandomElement(mentors)
      const mentee = getRandomElement(mentees)
      const mentorSlots = this.availabilitySlots.filter(slot => slot.userId === mentor.id && slot.isAvailable)
      
      if (mentorSlots.length === 0) continue
      
      const slot = getRandomElement(mentorSlots)
      const bookingDate = faker.date.soon({ days: 30 })
      
      // Set booking time based on slot
      const [startHour, startMinute] = slot.startTime.split(':').map(Number)
      const startTime = new Date(bookingDate)
      startTime.setHours(startHour, startMinute, 0, 0)
      
      const duration = getRandomElement([30, 60, 90])
      const endTime = new Date(startTime.getTime() + duration * 60 * 1000)
      
      const location = getRandomElement(['online', 'in-person', 'custom'])
      
      const booking: MockBooking = {
        id: generateId('booking'),
        mentorId: mentor.id,
        menteeId: mentee.id,
        slotId: slot.id,
        startTime,
        endTime,
        status: getRandomElement(['pending', 'confirmed']),
        agenda: faker.lorem.sentences(2),
        meetingUrl: `https://meet.google.com/${faker.string.alphanumeric(10)}-${faker.string.alphanumeric(4)}-${faker.string.alphanumeric(3)}`,
        location,
        customLocation: location === 'custom' ? getRandomElement([
          'Starbucks on 6th Street',
          'WeWork Domain',
          'Capital Factory - The Foundry',
          'Mozart\'s Coffee Roasters',
          'Austin Central Library'
        ]) : undefined,
        createdAt: faker.date.recent({ days: 7 }),
        updatedAt: faker.date.recent({ days: 3 })
      }
      
      this.bookings.push(booking)
    }
  }

  private generateDemoUserBookings(): void {
    // Demo user IDs from auth tokens
    const sarahChenId = '550e8400-e29b-41d4-a716-446655440001' // mentor-token-sarah
    const alexThompsonId = '550e8400-e29b-41d4-a716-446655440004' // mentee-token-alex
    
    // Get other users for creating relationships
    const mentors = mockUsers.getUsersByRole('mentor').filter(m => m.id !== sarahChenId)
    const mentees = mockUsers.getUsersByRole('mentee').filter(m => m.id !== alexThompsonId)
    
    // Create specific slot for demo purposes
    const demoSlot = generateId('slot')
    
    // Bookings for Alex Thompson (mentee)
    const alexBookings: MockBooking[] = [
      {
        id: generateId('booking'),
        mentorId: sarahChenId,
        menteeId: alexThompsonId,
        slotId: demoSlot,
        startTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
        endTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000 + 60 * 60 * 1000), // 1 hour duration
        status: 'confirmed',
        agenda: 'Discuss scaling engineering teams and implementing DevOps best practices',
        meetingUrl: 'https://meet.google.com/abc-defg-hij',
        notes: 'Focus on CI/CD pipeline optimization and team leadership strategies',
        location: 'online',
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
      },
      {
        id: generateId('booking'),
        mentorId: mentors[0]?.id || sarahChenId,
        menteeId: alexThompsonId,
        slotId: demoSlot,
        startTime: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 1 week ago
        endTime: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000 + 90 * 60 * 1000), // 1.5 hours
        status: 'confirmed',
        agenda: 'Product strategy and go-to-market planning for EduTech platform',
        meetingUrl: 'https://meet.google.com/xyz-uvwx-yz1',
        notes: 'Completed session on market analysis and competitor research',
        location: 'in-person',
        customLocation: 'Capital Factory - Main Conference Room',
        createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      },
      {
        id: generateId('booking'),
        mentorId: mentors[1]?.id || sarahChenId,
        menteeId: alexThompsonId,
        slotId: demoSlot,
        startTime: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
        endTime: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000 + 60 * 60 * 1000),
        status: 'pending',
        agenda: 'Funding strategy and investor pitch preparation',
        meetingUrl: 'https://meet.google.com/funding-pitch-123',
        location: 'custom',
        customLocation: 'WeWork Domain',
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
      },
      {
        id: generateId('booking'),
        mentorId: mentors[2]?.id || sarahChenId,
        menteeId: alexThompsonId,
        slotId: demoSlot,
        startTime: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000), // 3 weeks ago
        endTime: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000 + 60 * 60 * 1000),
        status: 'confirmed',
        agenda: 'Team building and hiring strategies for tech startups',
        meetingUrl: 'https://meet.google.com/team-hiring-456',
        notes: 'Discussed technical interview processes and culture building',
        location: 'online',
        createdAt: new Date(Date.now() - 28 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000)
      }
    ]
    
    // Bookings for Sarah Chen (mentor)
    const sarahBookings: MockBooking[] = [
      {
        id: generateId('booking'),
        mentorId: sarahChenId,
        menteeId: alexThompsonId,
        slotId: demoSlot,
        startTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // Same as Alex's booking
        endTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000 + 60 * 60 * 1000),
        status: 'confirmed',
        agenda: 'Discuss scaling engineering teams and implementing DevOps best practices',
        meetingUrl: 'https://meet.google.com/abc-defg-hij',
        notes: 'Focus on CI/CD pipeline optimization and team leadership strategies',
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
      },
      {
        id: generateId('booking'),
        mentorId: sarahChenId,
        menteeId: mentees[0]?.id || alexThompsonId,
        slotId: demoSlot,
        startTime: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000), // tomorrow
        endTime: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000 + 60 * 60 * 1000),
        status: 'confirmed',
        agenda: 'Code review best practices and architectural decisions',
        meetingUrl: 'https://meet.google.com/code-review-789',
        notes: 'Review microservices architecture and database optimization',
        location: 'online',
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
      },
      {
        id: generateId('booking'),
        mentorId: sarahChenId,
        menteeId: mentees[1]?.id || alexThompsonId,
        slotId: demoSlot,
        startTime: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
        endTime: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000 + 90 * 60 * 1000),
        status: 'confirmed',
        agenda: 'Technical leadership and engineering management principles',
        meetingUrl: 'https://meet.google.com/tech-leadership-012',
        notes: 'Covered 1:1 management strategies and performance review processes',
        location: 'in-person',
        customLocation: 'Capital Factory - The Foundry',
        createdAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)
      },
      {
        id: generateId('booking'),
        mentorId: sarahChenId,
        menteeId: mentees[2]?.id || alexThompsonId,
        slotId: demoSlot,
        startTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 1 week from now
        endTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000 + 60 * 60 * 1000),
        status: 'pending',
        agenda: 'System design and scalability planning',
        meetingUrl: 'https://meet.google.com/system-design-345',
        location: 'online',
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
      },
      {
        id: generateId('booking'),
        mentorId: sarahChenId,
        menteeId: mentees[3]?.id || alexThompsonId,
        slotId: demoSlot,
        startTime: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000), // 2 weeks ago
        endTime: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000 + 60 * 60 * 1000),
        status: 'confirmed',
        agenda: 'Career progression and technical skill development',
        meetingUrl: 'https://meet.google.com/career-dev-678',
        notes: 'Discussed technical certifications and leadership pathway',
        location: 'custom',
        customLocation: 'Starbucks on 6th Street',
        createdAt: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000)
      }
    ]
    
    // Add all demo bookings (avoiding duplicates by checking IDs)
    const allDemoBookings = [...alexBookings, ...sarahBookings]
    const uniqueBookings = allDemoBookings.filter((booking, index, self) => 
      index === self.findIndex(b => b.id === booking.id)
    )
    
    this.bookings.push(...uniqueBookings)
  }

  private generateMeetingData(): void {
    this.generateMeetingHistory()
    this.generateAvailabilitySlots()
    this.generateUpcomingBookings()
  }

  getAllMeetings(): MockMeeting[] {
    return [...this.meetings]
  }

  getMeetingById(id: string): MockMeeting | null {
    return this.meetings.find(meeting => meeting.id === id) || null
  }

  getMeetingsByUser(userId: string): MockMeeting[] {
    return this.meetings.filter(meeting => 
      meeting.mentorId === userId || meeting.menteeId === userId
    )
  }

  getMeetingsByMentor(mentorId: string): MockMeeting[] {
    return this.meetings.filter(meeting => meeting.mentorId === mentorId)
  }

  getMeetingsByMentee(menteeId: string): MockMeeting[] {
    return this.meetings.filter(meeting => meeting.menteeId === menteeId)
  }

  getUpcomingMeetings(userId?: string): MockMeeting[] {
    const now = new Date()
    let upcomingMeetings = this.meetings.filter(meeting => 
      meeting.scheduledStartTime > now && 
      meeting.status === 'scheduled'
    )
    
    if (userId) {
      upcomingMeetings = upcomingMeetings.filter(meeting =>
        meeting.mentorId === userId || meeting.menteeId === userId
      )
    }
    
    return upcomingMeetings.sort((a, b) => a.scheduledStartTime.getTime() - b.scheduledStartTime.getTime())
  }

  getAllAvailabilitySlots(): MockAvailabilitySlot[] {
    return [...this.availabilitySlots]
  }

  getAvailabilityByUser(userId: string): MockAvailabilitySlot[] {
    return this.availabilitySlots.filter(slot => slot.userId === userId)
  }

  getAllBookings(): MockBooking[] {
    return [...this.bookings]
  }

  getBookingsByUser(userId: string): MockBooking[] {
    return this.bookings.filter(booking => 
      booking.mentorId === userId || booking.menteeId === userId
    )
  }

  createMeeting(meeting: Omit<MockMeeting, 'id' | 'createdAt' | 'updatedAt'>): MockMeeting {
    const newMeeting: MockMeeting = {
      ...meeting,
      id: generateId('meeting'),
      createdAt: new Date(),
      updatedAt: new Date()
    }
    
    this.meetings.push(newMeeting)
    return newMeeting
  }

  updateMeeting(id: string, updates: Partial<MockMeeting>): MockMeeting | null {
    const index = this.meetings.findIndex(meeting => meeting.id === id)
    if (index === -1) return null
    
    this.meetings[index] = {
      ...this.meetings[index],
      ...updates,
      updatedAt: new Date()
    }
    
    return this.meetings[index]
  }

  createBooking(booking: Omit<MockBooking, 'id' | 'createdAt' | 'updatedAt'>): MockBooking {
    const newBooking: MockBooking = {
      ...booking,
      id: generateId('booking'),
      createdAt: new Date(),
      updatedAt: new Date()
    }
    
    this.bookings.push(newBooking)
    return newBooking
  }

  updateBooking(id: string, updates: Partial<MockBooking>): MockBooking | null {
    const index = this.bookings.findIndex(booking => booking.id === id)
    if (index === -1) return null
    
    this.bookings[index] = {
      ...this.bookings[index],
      ...updates,
      updatedAt: new Date()
    }
    
    return this.bookings[index]
  }

  getBookingById(id: string): MockBooking | null {
    return this.bookings.find(booking => booking.id === id) || null
  }

  deleteBooking(id: string): boolean {
    const index = this.bookings.findIndex(booking => booking.id === id)
    if (index === -1) return false
    
    this.bookings.splice(index, 1)
    return true
  }

  resetMeetings(): void {
    this.meetings = []
    this.availabilitySlots = []
    this.bookings = []
    this.generateMeetingData()
  }
}

// Export singleton instance (backward compatibility wrapper)
const originalMockMeetings = MockMeetingGenerator.getInstance()

// Enhanced mock meetings with realistic content
export const mockMeetings = {
  getAllMeetings(): MockMeeting[] {
    return enhancedMockMeetings.getAllMeetings() as MockMeeting[]
  },
  
  getMeetingById(id: string): MockMeeting | null {
    return enhancedMockMeetings.getMeetingById(id) as MockMeeting | null
  },
  
  getMeetingsByUser(userId: string): MockMeeting[] {
    return enhancedMockMeetings.getMeetingsByUser(userId) as MockMeeting[]
  },
  
  getMeetingsByMentor(mentorId: string): MockMeeting[] {
    return enhancedMockMeetings.getMeetingsByMentor(mentorId) as MockMeeting[]
  },
  
  getMeetingsByMentee(menteeId: string): MockMeeting[] {
    return enhancedMockMeetings.getMeetingsByMentee(menteeId) as MockMeeting[]
  },
  
  getUpcomingMeetings(userId?: string): MockMeeting[] {
    return enhancedMockMeetings.getUpcomingMeetings(userId) as MockMeeting[]
  },
  
  getAllAvailabilitySlots(): MockAvailabilitySlot[] {
    return originalMockMeetings.getAllAvailabilitySlots()
  },
  
  getAvailabilityByUser(userId: string): MockAvailabilitySlot[] {
    return originalMockMeetings.getAvailabilityByUser(userId)
  },
  
  getAllBookings(): MockBooking[] {
    return originalMockMeetings.getAllBookings()
  },
  
  getBookingsByUser(userId: string): MockBooking[] {
    return originalMockMeetings.getBookingsByUser(userId)
  },
  
  createMeeting(meeting: Omit<MockMeeting, 'id' | 'createdAt' | 'updatedAt'>): MockMeeting {
    return enhancedMockMeetings.createMeeting(meeting) as MockMeeting
  },
  
  updateMeeting(id: string, updates: Partial<MockMeeting>): MockMeeting | null {
    return enhancedMockMeetings.updateMeeting(id, updates) as MockMeeting | null
  },
  
  createBooking(booking: Omit<MockBooking, 'id' | 'createdAt' | 'updatedAt'>): MockBooking {
    return originalMockMeetings.createBooking(booking)
  },
  
  updateBooking(id: string, updates: Partial<MockBooking>): MockBooking | null {
    return originalMockMeetings.updateBooking(id, updates)
  },
  
  getBookingById(id: string): MockBooking | null {
    return originalMockMeetings.getBookingById(id)
  },
  
  deleteBooking(id: string): boolean {
    return originalMockMeetings.deleteBooking(id)
  },
  
  resetMeetings(): void {
    enhancedMockMeetings.resetMeetings()
  }
}

// Also export the enhanced version directly
export { enhancedMockMeetings }
export type { EnhancedMockMeeting }
