// Enhanced Mock Meeting Data with Realistic Content
import { faker } from '@faker-js/faker'
import { generateId, getRandomElement, MOCK_CONFIG } from './utils'
import { enhancedMockUsers, MEETING_AGENDAS, DETAILED_FEEDBACK } from './enhanced-users'

export interface EnhancedMockMeeting {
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
  actionItems?: Array<{
    id: string
    description: string
    assignee: 'mentor' | 'mentee'
    dueDate?: Date
    completed: boolean
  }>
  followUp?: {
    resourcesShared: string[]
    connectionsIntroduced: string[]
    nextSteps: string[]
    scheduledFollowUp?: Date
  }
  feedback?: {
    mentorRating?: number
    menteeRating?: number
    mentorComments?: string
    menteeComments?: string
    wouldRecommend?: boolean
    helpfulnessRating?: number
    preparednessRating?: number
    tags?: string[]
  }
  cancellationReason?: string
  cancelledBy?: string
  followUpScheduled?: boolean
  topicsDiscussed?: string[]
  createdAt: Date
  updatedAt: Date
  preparationMaterials?: Array<{
    type: 'doc' | 'link' | 'video'
    title: string
    url: string
    sharedBy: 'mentor' | 'mentee'
  }>
}

const AUSTIN_RESOURCES = {
  funding: [
    'Capital Factory Investor Database',
    'Austin Startup Community Slack',
    'LiveOak Venture Partners Portfolio Guide',
    'SXSW Pitch Competition Application',
    'Austin Angel Network Introduction'
  ],
  
  technical: [
    'Austin CTO Forum Invitation',
    'Dell Technologies Partner Program',
    'AWS Austin User Group Meetup',
    'Austin DevOps Meetup Calendar',
    'UT Austin Engineering Career Fair'
  ],
  
  business: [
    'Austin Chamber Tech Committee',
    'Capital Factory Events Calendar',
    'Austin Business Journal Contacts',
    'Austin Board of Realtors Tech Committee',
    'Austin Hispanic Chamber Tech Division'
  ],
  
  connections: [
    'Introduction to Sarah Williams, IBM Austin GM',
    'Connect with Mike Rodriguez, Indeed VP Growth',
    'Introduction to Jennifer Kim, LiveOak Partner',
    'Connect with David Chen, Oracle Cloud Architect',
    'Introduction to Lisa Park, Dell Ventures'
  ]
}

const DETAILED_ACTION_ITEMS = {
  fundraising: [
    'Prepare 2-minute elevator pitch for Austin Angel Network event',
    'Complete financial model with 3-year projections and unit economics',
    'Research and create target investor list focusing on Austin/Texas VCs',
    'Schedule customer interviews to validate market size assumptions',
    'Create competitive analysis deck with Austin startup landscape'
  ],
  
  product: [
    'Implement user analytics tracking for product-market fit metrics',
    'Conduct 10 customer development interviews by next meeting',
    'Create product roadmap prioritizing features by customer feedback',
    'Set up A/B testing framework for key conversion funnels',
    'Research Austin developer talent pipeline for engineering hires'
  ],
  
  technical: [
    'Conduct security audit using OWASP guidelines',
    'Implement CI/CD pipeline with automated testing',
    'Document API architecture for potential integration partners',
    'Research Austin-based technical advisory board candidates',
    'Evaluate cloud infrastructure costs and optimization opportunities'
  ],
  
  growth: [
    'Launch content marketing strategy targeting Austin tech community',
    'Apply to present at Austin Startup Week and SXSW',
    'Research partnership opportunities with local Austin companies',
    'Implement referral program with Austin startup community incentives',
    'Connect with Austin-based customer success consultants'
  ],
  
  operations: [
    'Research Austin office space options in tech corridors',
    'Connect with Austin employment law firm for team scaling',
    'Implement performance review system using Austin best practices',
    'Research Austin benefits packages for competitive hiring',
    'Connect with local Austin accounting firms specializing in startups'
  ]
}

const MEETING_NOTES_TEMPLATES = {
  fundraising: `
## Fundraising Strategy Session

**Key Discussion Points:**
- Reviewed current financial model and identified areas for improvement
- Discussed Austin investor landscape and warm introduction strategies
- Analyzed competitive positioning within Texas tech ecosystem
- Covered common investor objections and how to address them

**Mentor Insights:**
- Austin VCs typically prefer B2B SaaS with clear enterprise traction
- Local investors value community involvement and Austin ecosystem participation
- Capital Factory demo days are excellent venues for early-stage exposure
- Consider strategic investors from Austin enterprise companies

**Mentee Progress:**
- Currently at $50K MRR with 15% month-over-month growth
- Strong customer retention (95%) and expanding deal sizes
- Team of 8 with solid technical foundation
- Previous founder with Austin network connections

**Strategic Recommendations:**
- Focus on enterprise customers in Austin for case studies
- Leverage Austin startup community for warm investor introductions
- Consider revenue-based financing as bridge to Series A
- Build relationships with Austin ecosystem leaders
  `,
  
  product: `
## Product Development Strategy

**Product-Market Fit Assessment:**
- Analyzed current user metrics and engagement patterns
- Reviewed customer feedback themes and feature requests
- Discussed product roadmap prioritization framework
- Evaluated competitive landscape and differentiation strategy

**Key Metrics Review:**
- MAU growing 20% month-over-month
- Customer acquisition cost trending downward
- Feature adoption rates vary significantly by user segment
- Churn primarily due to onboarding complexity

**Austin Market Opportunities:**
- Strong demand from Austin's growing tech workforce
- Local companies interested in beta partnerships
- UT students represent untapped user segment
- SXSW provides unique product showcase opportunity

**Product Roadmap Priorities:**
- Simplify onboarding flow based on user research
- Build integrations with tools popular in Austin tech scene
- Develop enterprise features for local B2B prospects
- Create community features leveraging Austin's collaborative culture
  `,
  
  technical: `
## Technical Architecture Review

**System Architecture Discussion:**
- Reviewed current microservices architecture and scaling bottlenecks
- Discussed database optimization strategies for growing user base
- Analyzed security implementation and compliance requirements
- Covered DevOps best practices and automation opportunities

**Austin Tech Talent Strategy:**
- Discussed competitive landscape for engineering talent
- Reviewed salary benchmarks for Austin market
- Identified local universities and bootcamp partnerships
- Covered remote work policies for accessing broader talent

**Infrastructure Optimization:**
- Current AWS setup handling 100K monthly active users
- Database queries need optimization for reporting features
- CDN implementation for better global performance
- Security audit recommendations for enterprise customers

**Next Technical Milestones:**
- Implement horizontal scaling for API services
- Add comprehensive monitoring and alerting
- Build automated testing suite for CI/CD pipeline
- Research Austin-based technical advisory board members
  `
}

class EnhancedMockMeetingGenerator {
  private static instance: EnhancedMockMeetingGenerator
  private meetings: EnhancedMockMeeting[] = []

  static getInstance(): EnhancedMockMeetingGenerator {
    if (!EnhancedMockMeetingGenerator.instance) {
      EnhancedMockMeetingGenerator.instance = new EnhancedMockMeetingGenerator()
      EnhancedMockMeetingGenerator.instance.generateMeetingData()
    }
    return EnhancedMockMeetingGenerator.instance
  }

  private generateDetailedMeeting(): EnhancedMockMeeting {
    const mentors = enhancedMockUsers.getUsersByRole('mentor')
    const mentees = enhancedMockUsers.getUsersByRole('mentee')
    
    const mentor = getRandomElement(mentors)
    const mentee = getRandomElement(mentees)
    const meetingDate = faker.date.between({ 
      from: new Date(Date.now() - 12 * 30 * 24 * 60 * 60 * 1000), 
      to: new Date() 
    })
    
    const meetingTypes = Object.keys(MEETING_AGENDAS)
    const meetingType = getRandomElement(meetingTypes)
    const duration = getRandomElement([30, 60, 90])
    const endTime = new Date(meetingDate.getTime() + duration * 60 * 1000)
    
    const status = faker.helpers.weightedArrayElement([
      { weight: 82, value: 'completed' },
      { weight: 12, value: 'cancelled' },
      { weight: 6, value: 'no-show' }
    ])
    
    const meeting: EnhancedMockMeeting = {
      id: generateId('meeting'),
      mentorId: mentor.id,
      menteeId: mentee.id,
      title: `${meetingType.charAt(0).toUpperCase() + meetingType.slice(1)} Strategy Session`,
      description: `Deep dive into ${meetingType} strategy and implementation for ${mentee.company}`,
      scheduledStartTime: meetingDate,
      scheduledEndTime: endTime,
      status,
      meetingType: meetingType,
      meetingUrl: `https://meet.google.com/${faker.string.alphanumeric(10)}-${faker.string.alphanumeric(4)}-${faker.string.alphanumeric(3)}`,
      agenda: getRandomElement(MEETING_AGENDAS[meetingType as keyof typeof MEETING_AGENDAS]),
      createdAt: faker.date.between({ 
        from: new Date(meetingDate.getTime() - 7 * 24 * 60 * 60 * 1000), 
        to: meetingDate 
      }),
      updatedAt: meetingDate
    }
    
    // Add detailed data for completed meetings
    if (status === 'completed') {
      meeting.actualStartTime = new Date(meetingDate.getTime() + faker.number.int({ min: -5, max: 10 }) * 60 * 1000)
      meeting.actualEndTime = new Date(endTime.getTime() + faker.number.int({ min: -15, max: 20 }) * 60 * 1000)
      meeting.notes = MEETING_NOTES_TEMPLATES[meetingType as keyof typeof MEETING_NOTES_TEMPLATES] || faker.lorem.paragraphs(3)
      meeting.topicsDiscussed = getRandomElement(Object.values(MEETING_AGENDAS)).slice(0, 3)
      meeting.followUpScheduled = faker.datatype.boolean(0.4)
      
      // Generate realistic action items
      meeting.actionItems = this.generateActionItems(meetingType)
      
      // Generate follow-up resources and connections
      meeting.followUp = {
        resourcesShared: getRandomElement(Object.values(AUSTIN_RESOURCES)).slice(0, 2),
        connectionsIntroduced: faker.datatype.boolean(0.3) ? [getRandomElement(AUSTIN_RESOURCES.connections)] : [],
        nextSteps: [
          'Schedule follow-up meeting in 2 weeks',
          'Share meeting notes and action items',
          'Connect on LinkedIn for ongoing support'
        ],
        scheduledFollowUp: faker.datatype.boolean(0.4) ? faker.date.soon({ days: 14 }) : undefined
      }
      
      // Generate detailed feedback
      if (faker.datatype.boolean(0.85)) { // 85% feedback completion rate
        const isPositiveFeedback = faker.datatype.boolean(0.8) // 80% positive feedback
        
        meeting.feedback = {
          mentorRating: faker.number.int({ min: isPositiveFeedback ? 4 : 3, max: 5 }),
          menteeRating: faker.number.int({ min: isPositiveFeedback ? 4 : 3, max: 5 }),
          mentorComments: isPositiveFeedback 
            ? getRandomElement(DETAILED_FEEDBACK.positive)
            : getRandomElement(DETAILED_FEEDBACK.constructive),
          menteeComments: this.generateMenteeComments(mentor, isPositiveFeedback),
          wouldRecommend: isPositiveFeedback,
          helpfulnessRating: faker.number.int({ min: isPositiveFeedback ? 4 : 3, max: 5 }),
          preparednessRating: faker.number.int({ min: 4, max: 5 }),
          tags: this.generateFeedbackTags(meetingType, isPositiveFeedback)
        }
      }
      
      // Add preparation materials
      meeting.preparationMaterials = [
        {
          type: 'doc',
          title: `${mentee.company} Pitch Deck`,
          url: `https://docs.google.com/presentation/${faker.string.alphanumeric(20)}`,
          sharedBy: 'mentee'
        },
        {
          type: 'link',
          title: 'Austin Startup Ecosystem Overview',
          url: 'https://capitalfactory.com/ecosystem-report',
          sharedBy: 'mentor'
        }
      ]
    }
    
    // Add cancellation details for cancelled meetings
    if (status === 'cancelled') {
      meeting.cancellationReason = getRandomElement([
        'Schedule conflict with investor meeting',
        'Family emergency - rescheduling soon',
        'Unexpected work priority',
        'Feeling unwell',
        'Technical issues with video conferencing'
      ])
      meeting.cancelledBy = getRandomElement([mentor.id, mentee.id])
    }
    
    return meeting
  }

  private generateActionItems(meetingType: string): Array<any> {
    const actionItems = []
    const relevantItems = DETAILED_ACTION_ITEMS[meetingType as keyof typeof DETAILED_ACTION_ITEMS] || DETAILED_ACTION_ITEMS.operations
    const numItems = faker.number.int({ min: 2, max: 4 })
    
    for (let i = 0; i < numItems; i++) {
      actionItems.push({
        id: generateId('action'),
        description: getRandomElement(relevantItems),
        assignee: faker.helpers.weightedArrayElement([
          { weight: 70, value: 'mentee' },
          { weight: 20, value: 'mentor' },
        ]),
        dueDate: faker.date.soon({ days: 14 }),
        completed: faker.datatype.boolean(0.3) // 30% completion rate
      })
    }
    
    return actionItems
  }

  private generateMenteeComments(mentor: any, isPositive: boolean): string {
    const companyName = mentor.company
    const mentorName = mentor.firstName
    
    if (isPositive) {
      return [
        `${mentorName}'s experience at ${companyName} was incredibly valuable. The specific frameworks and strategies they shared were exactly what we needed. Already implementing their suggestions and seeing positive results.`,
        
        `Amazing session! ${mentorName} provided practical, actionable advice based on real Austin startup experience. Their network connections and introductions will be game-changing for our fundraising efforts.`,
        
        `${mentorName} really understood our challenges and provided specific, implementable solutions. Their ${companyName} background gave unique insights into enterprise customers. Looking forward to our next session.`,
        
        `Fantastic mentorship! ${mentorName} shared detailed playbooks and strategies that are directly applicable to our business. Their Austin ecosystem knowledge is unmatched. Already scheduled follow-up.`,
        
        `${mentorName} was incredibly generous with their time and expertise. The conversation went deep into technical and business strategy. Their ${companyName} experience provided perspective we couldn't get elsewhere.`
      ][faker.number.int({ min: 0, max: 4 })]
    } else {
      return [
        `Good session but felt rushed. ${mentorName} clearly has deep expertise but would have benefited from more structured agenda. Some advice felt too high-level for our current stage.`,
        
        `Helpful insights from ${mentorName} but would prefer more tactical guidance. Their ${companyName} experience is valuable but examples were mostly enterprise-focused rather than startup-specific.`,
        
        `${mentorName} was knowledgeable but communication style was very formal. Would benefit from more collaborative discussion rather than one-way advice delivery. Still valuable overall.`,
        
        `Good technical advice from ${mentorName} but struggled to relate to early-stage challenges. Most examples were from large company context. Need more startup-specific guidance.`,
        
        `${mentorName} has strong background but session lacked focus. Conversation jumped between topics. Would benefit from more structured approach to cover specific objectives systematically.`
      ][faker.number.int({ min: 0, max: 4 })]
    }
  }

  private generateFeedbackTags(meetingType: string, isPositive: boolean): string[] {
    const positiveTags = {
      fundraising: ['Strategic', 'Well-Connected', 'Practical', 'Investor-Focused'],
      product: ['User-Centric', 'Data-Driven', 'Strategic', 'Market-Aware'],
      technical: ['Expert', 'Detailed', 'Scalable', 'Security-Focused'],
      growth: ['Creative', 'Results-Oriented', 'Channel-Focused', 'Metrics-Driven'],
      operations: ['Systematic', 'People-Focused', 'Process-Oriented', 'Culture-Builder']
    }
    
    const constructiveTags = {
      fundraising: ['Too High-Level', 'Limited Specifics', 'Generic Advice'],
      product: ['Overly Technical', 'Less User Focus', 'Theory-Heavy'],
      technical: ['Complex', 'Enterprise-Focused', 'Less Practical'],
      growth: ['Traditional', 'Conservative', 'Limited Creativity'],
      operations: ['Formal', 'Corporate-Style', 'Less Flexible']
    }
    
    const relevantTags = isPositive ? positiveTags[meetingType as keyof typeof positiveTags] : constructiveTags[meetingType as keyof typeof constructiveTags]
    return getRandomElement([relevantTags?.slice(0, 2) || ['Knowledgeable'], relevantTags?.slice(1, 3) || ['Experienced']])
  }

  private generateMeetingData(): void {
    // Generate 2000+ realistic meetings
    const meetingsToGenerate = 2500
    
    for (let i = 0; i < meetingsToGenerate; i++) {
      this.meetings.push(this.generateDetailedMeeting())
    }
    
    // Sort by date for realistic ordering
    this.meetings.sort((a, b) => a.scheduledStartTime.getTime() - b.scheduledStartTime.getTime())
  }

  getAllMeetings(): EnhancedMockMeeting[] {
    return [...this.meetings]
  }

  getMeetingById(id: string): EnhancedMockMeeting | null {
    return this.meetings.find(meeting => meeting.id === id) || null
  }

  getMeetingsByUser(userId: string): EnhancedMockMeeting[] {
    return this.meetings.filter(meeting => 
      meeting.mentorId === userId || meeting.menteeId === userId
    )
  }

  getMeetingsByMentor(mentorId: string): EnhancedMockMeeting[] {
    return this.meetings.filter(meeting => meeting.mentorId === mentorId)
  }

  getMeetingsByMentee(menteeId: string): EnhancedMockMeeting[] {
    return this.meetings.filter(meeting => meeting.menteeId === menteeId)
  }

  getUpcomingMeetings(userId?: string): EnhancedMockMeeting[] {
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

  getRecentMeetings(userId?: string, limit = 10): EnhancedMockMeeting[] {
    let recentMeetings = this.meetings.filter(meeting => meeting.status === 'completed')
    
    if (userId) {
      recentMeetings = recentMeetings.filter(meeting =>
        meeting.mentorId === userId || meeting.menteeId === userId
      )
    }
    
    return recentMeetings
      .sort((a, b) => b.scheduledStartTime.getTime() - a.scheduledStartTime.getTime())
      .slice(0, limit)
  }

  createMeeting(meeting: Omit<EnhancedMockMeeting, 'id' | 'createdAt' | 'updatedAt'>): EnhancedMockMeeting {
    const newMeeting: EnhancedMockMeeting = {
      ...meeting,
      id: generateId('meeting'),
      createdAt: new Date(),
      updatedAt: new Date()
    }
    
    this.meetings.push(newMeeting)
    return newMeeting
  }

  updateMeeting(id: string, updates: Partial<EnhancedMockMeeting>): EnhancedMockMeeting | null {
    const index = this.meetings.findIndex(meeting => meeting.id === id)
    if (index === -1) return null
    
    this.meetings[index] = {
      ...this.meetings[index],
      ...updates,
      updatedAt: new Date()
    }
    
    return this.meetings[index]
  }

  resetMeetings(): void {
    this.meetings = []
    this.generateMeetingData()
  }
}

// Export singleton instance
export const enhancedMockMeetings = EnhancedMockMeetingGenerator.getInstance()

// Export the interface (already exported with interface declaration above)
