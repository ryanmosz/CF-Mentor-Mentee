// Mock Feedback Data for Capital Factory Platform
import { faker } from '@faker-js/faker'
import { generateId, getRandomElement } from './utils'
import { mockMeetings } from './meetings'
import { mockUsers } from './users'

export interface MockFeedback {
  id: string
  meetingId: string
  fromUserId: string // User who gave the feedback
  toUserId: string // User who received the feedback
  rating: number // 1-5 stars
  comment: string
  helpful: boolean
  categories: string[] // What aspects were rated
  createdAt: Date
  isPublic: boolean // Whether feedback is visible to others
  status: 'pending' | 'submitted' | 'archived'
}

const POSITIVE_MENTOR_FEEDBACK = [
  "Incredibly insightful session on scaling engineering teams. Sarah provided actionable advice on hiring senior developers and structuring technical interviews that I can implement immediately.",
  "Excellent discussion about technical debt management. Sarah's experience with microservices architecture gave me a clear roadmap for refactoring our legacy systems.",
  "Outstanding guidance on team building and engineering culture. The specific strategies for 1:1s and performance reviews were exactly what I needed as a new technical leader.",
  "Amazing session on product development lifecycle. Sarah's insights on balancing technical excellence with business priorities helped me understand the CTO mindset.",
  "Fantastic mentoring on system design and scalability. The architectural patterns and best practices Sarah shared will directly impact our platform's growth strategy.",
  "Exceptional advice on technical hiring and team structure. Sarah's framework for evaluating technical candidates and building diverse engineering teams was invaluable.",
  "Brilliant discussion on DevOps and deployment strategies. The CI/CD pipeline recommendations and monitoring best practices will transform our development workflow.",
  "Superb guidance on managing technical stakeholders and communicating with executives. Sarah's approach to translating technical concepts into business impact was enlightening."
]

const POSITIVE_MENTEE_FEEDBACK = [
  "Alex came extremely well-prepared with specific questions and had clearly done research on the topics we discussed. Their eagerness to learn and implement feedback makes mentoring rewarding.",
  "Excellent session with Alex. They had thoughtful questions about scaling challenges and were genuinely engaged throughout our discussion about engineering leadership principles.",
  "Great meeting with Alex. They provided clear context about their current challenges and were receptive to feedback. Their follow-up questions showed deep thinking about the concepts.",
  "Outstanding preparation by Alex. They had specific examples of their current technical stack and clear goals for what they wanted to achieve from our mentoring relationship.",
  "Fantastic conversation with Alex about their product roadmap. They demonstrated strong technical knowledge and asked insightful questions about product-engineering alignment.",
  "Impressive session with Alex. Their questions about team building and technical hiring showed they're thinking strategically about growing their engineering organization.",
  "Excellent discussion with Alex about their technical challenges. They were open to feedback and had clearly thought through the trade-offs in their current architecture decisions.",
  "Great mentoring session with Alex. Their specific questions about funding and investor relations showed they're approaching growth strategically and methodically."
]

const NEUTRAL_FEEDBACK = [
  "Good discussion about product strategy. Would have liked more time to dive into specific go-to-market tactics and customer acquisition channels.",
  "Solid session on financial planning. The advice was helpful, though more specific examples of similar companies would have been valuable.",
  "Useful conversation about team dynamics. The general principles were sound, but more concrete examples of implementation would have been beneficial.",
  "Decent meeting about market analysis. The high-level insights were good, though more detailed competitive analysis would have been helpful.",
  "Productive discussion about technical architecture. The concepts were clear, but more hands-on examples would have made the session more actionable."
]

const FEEDBACK_CATEGORIES = [
  'Technical Expertise',
  'Communication',
  'Preparation',
  'Actionable Advice',
  'Industry Knowledge',
  'Mentoring Style',
  'Problem Solving',
  'Strategic Thinking'
]

class MockFeedbackGenerator {
  private static instance: MockFeedbackGenerator
  private feedback: MockFeedback[] = []

  static getInstance(): MockFeedbackGenerator {
    if (!MockFeedbackGenerator.instance) {
      MockFeedbackGenerator.instance = new MockFeedbackGenerator()
      MockFeedbackGenerator.instance.generateFeedback()
    }
    return MockFeedbackGenerator.instance
  }

  private generateFeedback(): void {
    const completedMeetings = mockMeetings.getAllMeetings().filter(meeting => meeting.status === 'completed')
    
    // Generate feedback for completed meetings (75% completion rate)
    completedMeetings.forEach(meeting => {
      if (faker.datatype.boolean(0.75)) {
        // Generate mentor feedback about mentee
        if (faker.datatype.boolean(0.85)) {
          const mentorFeedback = this.generateMentorFeedback(meeting)
          this.feedback.push(mentorFeedback)
        }
        
        // Generate mentee feedback about mentor  
        if (faker.datatype.boolean(0.90)) {
          const menteeFeedback = this.generateMenteeFeedback(meeting)
          this.feedback.push(menteeFeedback)
        }
      }
    })

    // Generate specific demo feedback
    this.generateDemoFeedback()
  }

  private generateMentorFeedback(meeting: any): MockFeedback {
    const mentor = mockUsers.getUserById(meeting.mentorId)
    const mentee = mockUsers.getUserById(meeting.menteeId)
    
    const rating = faker.helpers.weightedArrayElement([
      { weight: 50, value: 5 },
      { weight: 30, value: 4 },
      { weight: 15, value: 3 },
      { weight: 5, value: 2 }
    ])
    
    let comment = getRandomElement(POSITIVE_MENTEE_FEEDBACK)
    if (rating <= 3) {
      comment = getRandomElement(NEUTRAL_FEEDBACK)
    }
    
    return {
      id: generateId('feedback'),
      meetingId: meeting.id,
      fromUserId: meeting.mentorId,
      toUserId: meeting.menteeId,
      rating,
      comment: comment.replace('Alex', mentee?.firstName || 'the mentee'),
      helpful: rating >= 4,
      categories: faker.helpers.arrayElements(FEEDBACK_CATEGORIES, faker.number.int({ min: 2, max: 4 })),
      createdAt: new Date(meeting.scheduledEndTime.getTime() + faker.number.int({ min: 30, max: 1440 }) * 60 * 1000),
      isPublic: faker.datatype.boolean(0.8),
      status: 'submitted'
    }
  }

  private generateMenteeFeedback(meeting: any): MockFeedback {
    const mentor = mockUsers.getUserById(meeting.mentorId)
    const mentee = mockUsers.getUserById(meeting.menteeId)
    
    const rating = faker.helpers.weightedArrayElement([
      { weight: 60, value: 5 },
      { weight: 25, value: 4 },
      { weight: 10, value: 3 },
      { weight: 5, value: 2 }
    ])
    
    let comment = getRandomElement(POSITIVE_MENTOR_FEEDBACK)
    if (rating <= 3) {
      comment = getRandomElement(NEUTRAL_FEEDBACK)
    }
    
    return {
      id: generateId('feedback'),
      meetingId: meeting.id,
      fromUserId: meeting.menteeId,
      toUserId: meeting.mentorId,
      rating,
      comment: comment.replace('Sarah', mentor?.firstName || 'the mentor'),
      helpful: rating >= 4,
      categories: faker.helpers.arrayElements(FEEDBACK_CATEGORIES, faker.number.int({ min: 2, max: 4 })),
      createdAt: new Date(meeting.scheduledEndTime.getTime() + faker.number.int({ min: 30, max: 720 }) * 60 * 1000),
      isPublic: faker.datatype.boolean(0.85),
      status: 'submitted'
    }
  }

  private generateDemoFeedback(): void {
    const sarahChenId = '550e8400-e29b-41d4-a716-446655440001' // mentor-token-sarah
    const alexThompsonId = '550e8400-e29b-41d4-a716-446655440004' // mentee-token-alex
    
    // Find completed meetings between demo users
    const completedDemoMeetings = mockMeetings.getAllMeetings().filter(meeting => 
      meeting.status === 'completed' && 
      ((meeting.mentorId === sarahChenId && meeting.menteeId === alexThompsonId) ||
       (meeting.mentorId === sarahChenId || meeting.menteeId === alexThompsonId))
    )
    
    completedDemoMeetings.slice(0, 3).forEach(meeting => {
      // Alex's feedback about Sarah
      if (meeting.mentorId === sarahChenId && meeting.menteeId === alexThompsonId) {
        const alexFeedback: MockFeedback = {
          id: generateId('feedback'),
          meetingId: meeting.id,
          fromUserId: alexThompsonId,
          toUserId: sarahChenId,
          rating: 5,
          comment: "Incredibly insightful session on scaling engineering teams. Sarah provided actionable advice on hiring senior developers and structuring technical interviews that I can implement immediately. Her experience with distributed systems and microservices architecture gave me a clear roadmap for our next phase of growth.",
          helpful: true,
          categories: ['Technical Expertise', 'Actionable Advice', 'Strategic Thinking'],
          createdAt: new Date(meeting.scheduledEndTime.getTime() + 45 * 60 * 1000),
          isPublic: true,
          status: 'submitted'
        }
        this.feedback.push(alexFeedback)
      }
      
      // Sarah's feedback about Alex
      if (meeting.menteeId === alexThompsonId) {
        const sarahFeedback: MockFeedback = {
          id: generateId('feedback'),
          meetingId: meeting.id,
          fromUserId: meeting.mentorId,
          toUserId: alexThompsonId,
          rating: 5,
          comment: "Alex came extremely well-prepared with specific questions about scaling their EdTech platform. They had clearly researched our discussion topics and asked thoughtful questions about technical architecture and team building. Their eagerness to learn and implement feedback makes mentoring truly rewarding.",
          helpful: true,
          categories: ['Preparation', 'Communication', 'Strategic Thinking'],
          createdAt: new Date(meeting.scheduledEndTime.getTime() + 60 * 60 * 1000),
          isPublic: true,
          status: 'submitted'
        }
        this.feedback.push(sarahFeedback)
      }
    })
  }

  getFeedbackByUser(userId: string): MockFeedback[] {
    return this.feedback.filter(feedback => 
      feedback.fromUserId === userId || feedback.toUserId === userId
    )
  }

  getFeedbackGivenByUser(userId: string): MockFeedback[] {
    return this.feedback.filter(feedback => feedback.fromUserId === userId)
  }

  getFeedbackReceivedByUser(userId: string): MockFeedback[] {
    return this.feedback.filter(feedback => feedback.toUserId === userId)
  }

  getFeedbackForMeeting(meetingId: string): MockFeedback[] {
    return this.feedback.filter(feedback => feedback.meetingId === meetingId)
  }

  getFeedbackById(id: string): MockFeedback | null {
    return this.feedback.find(feedback => feedback.id === id) || null
  }

  getAllFeedback(): MockFeedback[] {
    return [...this.feedback]
  }

  createFeedback(feedback: Omit<MockFeedback, 'id' | 'createdAt'>): MockFeedback {
    const newFeedback: MockFeedback = {
      ...feedback,
      id: generateId('feedback'),
      createdAt: new Date()
    }
    
    this.feedback.push(newFeedback)
    return newFeedback
  }

  updateFeedback(id: string, updates: Partial<MockFeedback>): MockFeedback | null {
    const index = this.feedback.findIndex(feedback => feedback.id === id)
    if (index === -1) return null
    
    this.feedback[index] = { ...this.feedback[index], ...updates }
    return this.feedback[index]
  }

  deleteFeedback(id: string): boolean {
    const index = this.feedback.findIndex(feedback => feedback.id === id)
    if (index === -1) return false
    
    this.feedback.splice(index, 1)
    return true
  }

  getAverageRatingForUser(userId: string): number {
    const receivedFeedback = this.getFeedbackReceivedByUser(userId)
    if (receivedFeedback.length === 0) return 0
    
    const total = receivedFeedback.reduce((sum, feedback) => sum + feedback.rating, 0)
    return Math.round((total / receivedFeedback.length) * 10) / 10
  }

  resetFeedback(): void {
    this.feedback = []
    this.generateFeedback()
  }
}

// Export singleton instance
export const mockFeedback = MockFeedbackGenerator.getInstance()
