// Mock Calendar and Availability Data
import { faker } from '@faker-js/faker'
import { generateId, getRandomElement, TAXONOMIES } from './utils'
import { mockUsers } from './users'

export interface MockCalendarEvent {
  id: string
  userId: string
  title: string
  description?: string
  startTime: Date
  endTime: Date
  isAllDay: boolean
  isRecurring: boolean
  recurrenceRule?: string
  location?: string
  attendees?: string[]
  status: 'confirmed' | 'tentative' | 'cancelled'
  calendarType: 'google' | 'outlook' | 'other'
}

export interface MockWorkingHours {
  userId: string
  timezone: string
  schedule: Array<{
    dayOfWeek: number // 0-6 (Sunday-Saturday)
    startTime: string // HH:MM format
    endTime: string // HH:MM format
    isWorkingDay: boolean
  }>
  bufferTime: number // minutes between meetings
  maxMeetingsPerDay: number
  preferredMeetingTimes: Array<{
    day: number
    startTime: string
    endTime: string
  }>
  blackoutPeriods: Array<{
    startDate: Date
    endDate: Date
    reason: string
  }>
}

export interface MockTimeSlot {
  id: string
  userId: string
  startTime: Date
  endTime: Date
  isAvailable: boolean
  isBooked: boolean
  bookingId?: string
  slotType: 'regular' | 'extended' | 'buffer'
  createdAt: Date
}

export interface MockMeetingRequest {
  id: string
  requesterId: string
  targetUserId: string
  proposedTimes: Date[]
  duration: number // minutes
  message?: string
  agenda?: string
  meetingType: string
  status: 'pending' | 'accepted' | 'declined' | 'expired'
  createdAt: Date
  respondedAt?: Date
  selectedTime?: Date
}

class MockCalendarGenerator {
  private static instance: MockCalendarGenerator
  private calendarEvents: Map<string, MockCalendarEvent[]> = new Map()
  private workingHours: Map<string, MockWorkingHours> = new Map()
  private timeSlots: Map<string, MockTimeSlot[]> = new Map()
  private meetingRequests: MockMeetingRequest[] = []

  static getInstance(): MockCalendarGenerator {
    if (!MockCalendarGenerator.instance) {
      MockCalendarGenerator.instance = new MockCalendarGenerator()
      MockCalendarGenerator.instance.generateCalendarData()
    }
    return MockCalendarGenerator.instance
  }

  private generateCalendarEvents(userId: string): void {
    const events: MockCalendarEvent[] = []
    const user = mockUsers.getUserById(userId)
    if (!user) return

    // Generate 3-4 weeks of calendar events
    const now = new Date()
    const startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) // 1 week ago
    const endDate = new Date(now.getTime() + 21 * 24 * 60 * 60 * 1000) // 3 weeks from now

    // Generate recurring meetings (weekly standup, 1:1s, etc.)
    this.generateRecurringEvents(userId, events, startDate, endDate)
    
    // Generate one-off meetings and events
    this.generateRandomEvents(userId, events, startDate, endDate)
    
    // Generate some all-day events (conferences, holidays, etc.)
    this.generateAllDayEvents(userId, events, startDate, endDate)

    this.calendarEvents.set(userId, events)
  }

  private generateRecurringEvents(userId: string, events: MockCalendarEvent[], startDate: Date, endDate: Date): void {
    const recurringEventTypes = [
      { title: 'Team Standup', duration: 30, frequency: 'weekly', day: 1 }, // Monday
      { title: 'All Hands Meeting', duration: 60, frequency: 'weekly', day: 3 }, // Wednesday
      { title: 'Board Meeting', duration: 120, frequency: 'monthly', day: 15 }, // 15th of month
      { title: '1:1 with Manager', duration: 30, frequency: 'biweekly', day: 2 } // Tuesday
    ]

    recurringEventTypes.forEach(eventType => {
      if (faker.datatype.boolean(0.7)) { // 70% chance of having this recurring event
        const occurrences = this.calculateOccurrences(eventType, startDate, endDate)
        
        occurrences.forEach(occurrence => {
          const startTime = new Date(occurrence)
          startTime.setHours(faker.number.int({ min: 9, max: 16 }), 0, 0, 0)
          const endTime = new Date(startTime.getTime() + eventType.duration * 60 * 1000)

          events.push({
            id: generateId('event'),
            userId,
            title: eventType.title,
            description: faker.lorem.sentence(),
            startTime,
            endTime,
            isAllDay: false,
            isRecurring: true,
            recurrenceRule: `FREQ=${eventType.frequency.toUpperCase()}`,
            location: faker.datatype.boolean(0.5) ? 'Conference Room A' : undefined,
            attendees: Array.from({ length: faker.number.int({ min: 2, max: 8 }) }, () => faker.internet.email()),
            status: 'confirmed',
            calendarType: getRandomElement(['google', 'outlook'])
          })
        })
      }
    })
  }

  private generateRandomEvents(userId: string, events: MockCalendarEvent[], startDate: Date, endDate: Date): void {
    const eventTitles = [
      'Client Call', 'Product Demo', 'Design Review', 'Code Review',
      'Marketing Sync', 'Sales Call', 'Customer Interview', 'Strategy Session',
      'Training Session', 'Workshop', 'Investor Meeting', 'Partnership Discussion'
    ]

    const numEvents = faker.number.int({ min: 15, max: 35 })

    for (let i = 0; i < numEvents; i++) {
      const eventDate = faker.date.between({ from: startDate, to: endDate })
      
      // Avoid weekends for most events
      if (eventDate.getDay() === 0 || eventDate.getDay() === 6) {
        if (!faker.datatype.boolean(0.1)) continue // 10% chance of weekend events
      }

      const duration = getRandomElement([30, 60, 90, 120])
      const startTime = new Date(eventDate)
      startTime.setHours(faker.number.int({ min: 8, max: 17 }), getRandomElement([0, 30]), 0, 0)
      const endTime = new Date(startTime.getTime() + duration * 60 * 1000)

      // Skip if outside working hours
      if (startTime.getHours() < 8 || endTime.getHours() > 18) continue

      events.push({
        id: generateId('event'),
        userId,
        title: getRandomElement(eventTitles),
        description: faker.lorem.sentences(2),
        startTime,
        endTime,
        isAllDay: false,
        isRecurring: false,
        location: faker.datatype.boolean(0.6) ? getRandomElement([
          'Conference Room A', 'Conference Room B', 'Main Office', 'Zoom', 'Google Meet'
        ]) : undefined,
        attendees: Array.from({ length: faker.number.int({ min: 1, max: 5 }) }, () => faker.internet.email()),
        status: faker.helpers.weightedArrayElement([
          { weight: 85, value: 'confirmed' },
          { weight: 10, value: 'tentative' },
          { weight: 5, value: 'cancelled' }
        ]),
        calendarType: getRandomElement(['google', 'outlook'])
      })
    }
  }

  private generateAllDayEvents(userId: string, events: MockCalendarEvent[], startDate: Date, endDate: Date): void {
    const allDayEventTypes = [
      'Company Retreat', 'Holiday - Labor Day', 'Conference Attendance',
      'Team Offsite', 'Professional Development Day', 'Vacation Day'
    ]

    const numAllDayEvents = faker.number.int({ min: 2, max: 6 })

    for (let i = 0; i < numAllDayEvents; i++) {
      const eventDate = faker.date.between({ from: startDate, to: endDate })
      const startTime = new Date(eventDate)
      startTime.setHours(0, 0, 0, 0)
      const endTime = new Date(startTime)
      endTime.setHours(23, 59, 59, 999)

      events.push({
        id: generateId('event'),
        userId,
        title: getRandomElement(allDayEventTypes),
        startTime,
        endTime,
        isAllDay: true,
        isRecurring: false,
        status: 'confirmed',
        calendarType: getRandomElement(['google', 'outlook'])
      })
    }
  }

  private generateWorkingHours(userId: string): void {
    const user = mockUsers.getUserById(userId)
    if (!user) return

    const schedule = []
    
    // Generate standard work week (Monday-Friday)
    for (let day = 1; day <= 5; day++) {
      const startHour = faker.number.int({ min: 8, max: 10 })
      const endHour = faker.number.int({ min: 16, max: 18 })
      
      schedule.push({
        dayOfWeek: day,
        startTime: `${startHour.toString().padStart(2, '0')}:00`,
        endTime: `${endHour.toString().padStart(2, '0')}:00`,
        isWorkingDay: true
      })
    }

    // Weekend (usually not working days)
    schedule.push({
      dayOfWeek: 0, // Sunday
      startTime: '09:00',
      endTime: '17:00',
      isWorkingDay: faker.datatype.boolean(0.1) // 10% work on Sunday
    })
    
    schedule.push({
      dayOfWeek: 6, // Saturday
      startTime: '09:00',
      endTime: '17:00',
      isWorkingDay: faker.datatype.boolean(0.2) // 20% work on Saturday
    })

    // Generate preferred meeting times
    const preferredTimes = []
    for (let day = 1; day <= 5; day++) {
      if (faker.datatype.boolean(0.8)) { // 80% chance of having preferred time for each day
        const startHour = faker.number.int({ min: 10, max: 14 })
        preferredTimes.push({
          day,
          startTime: `${startHour.toString().padStart(2, '0')}:00`,
          endTime: `${(startHour + 2).toString().padStart(2, '0')}:00`
        })
      }
    }

    // Generate blackout periods (vacations, conferences, etc.)
    const blackoutPeriods = []
    const numBlackouts = faker.number.int({ min: 0, max: 3 })
    
    for (let i = 0; i < numBlackouts; i++) {
      const startDate = faker.date.future({ years: 0.5 })
      const duration = faker.number.int({ min: 1, max: 7 }) // 1-7 days
      const endDate = new Date(startDate.getTime() + duration * 24 * 60 * 60 * 1000)
      
      blackoutPeriods.push({
        startDate,
        endDate,
        reason: getRandomElement([
          'Vacation', 'Conference', 'Company Retreat', 'Personal Time',
          'Training', 'Family Leave'
        ])
      })
    }

    const workingHours: MockWorkingHours = {
      userId,
      timezone: user.timezone,
      schedule,
      bufferTime: getRandomElement([15, 30, 45]), // minutes
      maxMeetingsPerDay: faker.number.int({ min: 4, max: 8 }),
      preferredMeetingTimes: preferredTimes,
      blackoutPeriods
    }

    this.workingHours.set(userId, workingHours)
  }

  private generateTimeSlots(userId: string): void {
    const user = mockUsers.getUserById(userId)
    const workingHours = this.workingHours.get(userId)
    if (!user || !workingHours) return

    const slots: MockTimeSlot[] = []
    const now = new Date()
    const endDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000) // 30 days ahead

    // Generate time slots for next 30 days
    for (let d = new Date(now); d <= endDate; d.setDate(d.getDate() + 1)) {
      const dayOfWeek = d.getDay()
      const daySchedule = workingHours.schedule.find(s => s.dayOfWeek === dayOfWeek)
      
      if (!daySchedule || !daySchedule.isWorkingDay) continue

      const [startHour, startMinute] = daySchedule.startTime.split(':').map(Number)
      const [endHour, endMinute] = daySchedule.endTime.split(':').map(Number)

      let currentTime = new Date(d)
      currentTime.setHours(startHour, startMinute, 0, 0)
      
      const dayEnd = new Date(d)
      dayEnd.setHours(endHour, endMinute, 0, 0)

      // Create 30-minute slots throughout the day
      while (currentTime < dayEnd) {
        const slotEnd = new Date(currentTime.getTime() + 30 * 60 * 1000)
        
        if (slotEnd <= dayEnd) {
          const isBooked = this.isTimeSlotBooked(userId, currentTime, slotEnd)
          
          slots.push({
            id: generateId('slot'),
            userId,
            startTime: new Date(currentTime),
            endTime: new Date(slotEnd),
            isAvailable: !isBooked && faker.datatype.boolean(0.7), // 70% available
            isBooked,
            slotType: 'regular',
            createdAt: new Date()
          })
        }

        currentTime.setMinutes(currentTime.getMinutes() + 30)
      }
    }

    this.timeSlots.set(userId, slots)
  }

  private generateMeetingRequests(): void {
    const users = mockUsers.getAllUsers().filter(u => u.role !== 'admin')
    const numRequests = faker.number.int({ min: 20, max: 50 })

    for (let i = 0; i < numRequests; i++) {
      const requester = getRandomElement(users)
      const target = getRandomElement(users.filter(u => u.id !== requester.id))
      
      const proposedTimes = []
      for (let j = 0; j < 3; j++) {
        const time = faker.date.soon({ days: 14 })
        time.setHours(faker.number.int({ min: 9, max: 16 }), getRandomElement([0, 30]), 0, 0)
        proposedTimes.push(time)
      }

      const createdAt = faker.date.recent({ days: 7 })
      const status = faker.helpers.weightedArrayElement([
        { weight: 40, value: 'pending' },
        { weight: 35, value: 'accepted' },
        { weight: 20, value: 'declined' },
        { weight: 5, value: 'expired' }
      ])

      const request: MockMeetingRequest = {
        id: generateId('request'),
        requesterId: requester.id,
        targetUserId: target.id,
        proposedTimes,
        duration: getRandomElement([30, 60, 90]),
        message: faker.lorem.sentences(2),
        agenda: faker.lorem.sentence(),
        meetingType: getRandomElement(TAXONOMIES.meetingTypes),
        status,
        createdAt,
        respondedAt: status !== 'pending' ? faker.date.between({ from: createdAt, to: new Date() }) : undefined,
        selectedTime: status === 'accepted' ? getRandomElement(proposedTimes) : undefined
      }

      this.meetingRequests.push(request)
    }
  }

  private calculateOccurrences(eventType: any, startDate: Date, endDate: Date): Date[] {
    const occurrences: Date[] = []
    let current = new Date(startDate)

    while (current <= endDate) {
      if (eventType.frequency === 'weekly') {
        if (current.getDay() === eventType.day) {
          occurrences.push(new Date(current))
        }
        current.setDate(current.getDate() + 1)
      } else if (eventType.frequency === 'biweekly') {
        if (current.getDay() === eventType.day) {
          occurrences.push(new Date(current))
          current.setDate(current.getDate() + 14) // Skip 2 weeks
        } else {
          current.setDate(current.getDate() + 1)
        }
      } else if (eventType.frequency === 'monthly') {
        if (current.getDate() === eventType.day) {
          occurrences.push(new Date(current))
          current.setMonth(current.getMonth() + 1) // Next month
        } else {
          current.setDate(current.getDate() + 1)
        }
      }
    }

    return occurrences
  }

  private isTimeSlotBooked(userId: string, startTime: Date, endTime: Date): boolean {
    const events = this.calendarEvents.get(userId) || []
    
    return events.some(event => {
      if (event.status === 'cancelled') return false
      
      return (
        (startTime >= event.startTime && startTime < event.endTime) ||
        (endTime > event.startTime && endTime <= event.endTime) ||
        (startTime <= event.startTime && endTime >= event.endTime)
      )
    })
  }

  private generateCalendarData(): void {
    const users = mockUsers.getAllUsers()
    
    users.forEach(user => {
      this.generateWorkingHours(user.id)
      this.generateCalendarEvents(user.id)
      this.generateTimeSlots(user.id)
    })
    
    this.generateMeetingRequests()
  }

  getCalendarEvents(userId: string, startDate?: Date, endDate?: Date): MockCalendarEvent[] {
    const events = this.calendarEvents.get(userId) || []
    
    if (!startDate && !endDate) return events
    
    return events.filter(event => {
      if (startDate && event.endTime < startDate) return false
      if (endDate && event.startTime > endDate) return false
      return true
    })
  }

  getWorkingHours(userId: string): MockWorkingHours | null {
    return this.workingHours.get(userId) || null
  }

  getAvailableTimeSlots(userId: string, date?: Date): MockTimeSlot[] {
    const slots = this.timeSlots.get(userId) || []
    
    if (!date) {
      return slots.filter(slot => slot.isAvailable && !slot.isBooked)
    }
    
    const dayStart = new Date(date)
    dayStart.setHours(0, 0, 0, 0)
    const dayEnd = new Date(date)
    dayEnd.setHours(23, 59, 59, 999)
    
    return slots.filter(slot => 
      slot.isAvailable && 
      !slot.isBooked &&
      slot.startTime >= dayStart && 
      slot.startTime <= dayEnd
    )
  }

  getMeetingRequests(userId: string): MockMeetingRequest[] {
    return this.meetingRequests.filter(request => 
      request.requesterId === userId || request.targetUserId === userId
    )
  }

  getAllMeetingRequests(): MockMeetingRequest[] {
    return [...this.meetingRequests]
  }

  isUserAvailable(userId: string, startTime: Date, endTime: Date): boolean {
    const events = this.getCalendarEvents(userId)
    const workingHours = this.getWorkingHours(userId)
    
    // Check if time is within working hours
    if (workingHours) {
      const dayOfWeek = startTime.getDay()
      const daySchedule = workingHours.schedule.find(s => s.dayOfWeek === dayOfWeek)
      
      if (!daySchedule || !daySchedule.isWorkingDay) return false
      
      const [workStartHour, workStartMinute] = daySchedule.startTime.split(':').map(Number)
      const [workEndHour, workEndMinute] = daySchedule.endTime.split(':').map(Number)
      
      const workStart = new Date(startTime)
      workStart.setHours(workStartHour, workStartMinute, 0, 0)
      const workEnd = new Date(startTime)
      workEnd.setHours(workEndHour, workEndMinute, 0, 0)
      
      if (startTime < workStart || endTime > workEnd) return false
    }
    
    // Check for conflicts with existing events
    return !this.isTimeSlotBooked(userId, startTime, endTime)
  }

  resetCalendarData(): void {
    this.calendarEvents.clear()
    this.workingHours.clear()
    this.timeSlots.clear()
    this.meetingRequests = []
    this.generateCalendarData()
  }
}

// Export singleton instance
export const mockCalendar = MockCalendarGenerator.getInstance()
