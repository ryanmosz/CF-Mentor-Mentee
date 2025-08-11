// Enhanced Mock User Data with Austin Tech Ecosystem Realism
import { faker } from '@faker-js/faker'
import { User } from '../auth/helpers'
import { MOCK_CONFIG, generateId, getRandomElements, getRandomElement, getProfileImageUrl } from './utils'

// Enhanced taxonomies with Austin tech ecosystem realism
export const AUSTIN_TECH_ECOSYSTEM = {
  companies: {
    enterprise: ['Dell Technologies', 'IBM', 'Oracle', 'Indeed', 'Cisco', 'AMD', 'National Instruments', 'Silicon Labs'],
    unicorns: ['Bumble', 'HomeAway (Vrbo)', 'RetailMeNot', 'SolarWinds', 'Bazaarvoice', 'BigCommerce'],
    growth: ['Disco', 'GoGuardian', 'SparkCognition', 'Kendra Scott', 'AlertMedia', 'Outdoorsy', 'TurnKey Vacation Rentals'],
    startups: ['Notive', 'Homeward', 'Favor Delivery', 'RideOS', 'Volante Technologies', 'Rivet', 'Dosh', 'Ambition'],
    emerging: ['Mindful Capital', 'ClipDash', 'Notley', 'Rooster Teeth', 'Gridwise', 'InKind', 'BetterDoctor', 'Arrive Logistics']
  },
  
  investors: [
    'Capital Factory', 'Techstars Austin', 'LiveOak Venture Partners', 'S3 Ventures', 'Austin Ventures',
    'Silverton Partners', 'Next Coast Ventures', 'ATX Seed Ventures', 'Moonshots Capital', 'True Wealth Ventures',
    'Foundry Group', 'Active Capital', 'Alumni Ventures', 'Draper Associates'
  ],
  
  accelerators: [
    'Capital Factory', 'Techstars Austin', 'Austin Technology Incubator', 'SKU', 'Mass Challenge Texas',
    'Longhorn Startup', 'Health Wildcatters', 'MassChallenge Texas', 'gener8tor Austin'
  ],
  
  locations: [
    'Downtown Austin', 'East Austin', 'South Austin', 'North Austin', 'West Austin',
    'The Domain', 'Mueller', 'Cedar Park', 'Round Rock', 'Pflugerville',
    'Leander', 'Georgetown', 'Dripping Springs', 'Lakeway', 'Bee Cave'
  ],
  
  venues: [
    'Capital Factory', 'Austin Convention Center', 'The LINC', 'WeWork Austin',
    'Galvanize Austin', 'ATX Hackerspace', 'The Buxton', 'Austin Central Library',
    'UT Campus', 'ACC Highland', 'Springdale General', 'Fair Market'
  ],
  
  universities: [
    'University of Texas at Austin', 'Austin Community College', 'St. Edwards University',
    'Concordia University Texas', 'Huston-Tillotson University', 'Texas State University'
  ]
}

export const AUSTIN_BIOS = {
  mentor: [
    "Former VP of Engineering at Dell, passionate about building scalable teams and infrastructure. Helped guide 3 Austin startups through successful exits. Love mentoring founders navigating technical debt and scaling challenges.",
    
    "Ex-Indeed executive who scaled their platform to 300M+ monthly users. Now investing in early-stage B2B SaaS companies in Austin. Expertise in product-led growth, engineering culture, and international expansion.",
    
    "Oracle cloud architect turned startup founder. Built and sold two companies in the Austin ecosystem. Now helping B2B founders build enterprise-ready products and navigate complex sales cycles.",
    
    "Former Bumble VP of Product who led their IPO journey. Deep expertise in consumer apps, viral growth mechanics, and building products for Gen Z. Active in Austin's women in tech community.",
    
    "IBM Research scientist turned VC at LiveOak Venture Partners. 15+ years in AI/ML, focusing on enterprise automation and developer tools. Helped Austin become a major AI hub with investments in 20+ companies.",
    
    "RetailMeNot co-founder and former CTO. Expert in marketplace dynamics, two-sided networks, and scaling consumer platforms. Passionate about Austin's e-commerce ecosystem and sustainable business models.",
    
    "Ex-SolarWinds executive who lived through their IPO and acquisition cycles. Deep expertise in cybersecurity, enterprise sales, and building category-defining products. Mentor at Capital Factory for 5+ years.",
    
    "Former Head of Growth at HomeAway (now Vrbo). Scaled the platform from 1M to 50M+ listings globally. Expert in marketplace growth, international expansion, and building trust in peer-to-peer platforms.",
    
    "National Instruments R&D director with 20+ years in hardware/software integration. Helping Austin IoT and hardware startups navigate manufacturing, supply chain, and go-to-market strategies.",
    
    "Cisco systems architect who helped build the modern internet infrastructure. Now consulting for Austin B2B startups on network effects, API strategies, and building developer-first products."
  ],
  
  mentee: [
    "CEO of an AI-powered supply chain startup. Recent UT CS grad, raised pre-seed from Capital Factory. Building the future of logistics automation with computer vision and predictive analytics.",
    
    "Technical co-founder of a climate tech startup focused on smart grid optimization. MIT background, moved to Austin for the energy ecosystem. Looking to scale our engineering team and navigate Series A.",
    
    "Founder of a B2B SaaS platform for restaurant operations. Former Favor engineer who saw the pain points firsthand. Bootstrapped to $100K ARR, now seeking guidance on fundraising and sales scaling.",
    
    "CTO of a healthcare startup building HIPAA-compliant telemedicine infrastructure. Stanford CS background, passionate about democratizing healthcare access. Need help with regulatory compliance and technical architecture.",
    
    "Solo founder building a fintech app for gig workers. Former Uber engineer who understands the 1099 economy challenges. Seeking mentorship on product-market fit and competitive positioning.",
    
    "Co-founder of an edtech platform for coding bootcamps. UT engineering grad, former IBM consultant. Building tools to bridge the gap between bootcamp grads and tech careers in Austin.",
    
    "Founder of a proptech startup automating property management. Real estate background, learning to code. Raised angel round from Austin investors, need help scaling the technical team.",
    
    "CEO of a cybersecurity startup focused on SMB protection. Former Dell security engineer, seeing massive market opportunity. Looking for guidance on enterprise sales and channel partnerships.",
    
    "Technical founder of a creator economy platform. Film background from UT, passionate about helping Austin's creative community monetize their work. Need help with platform scaling and user acquisition.",
    
    "Co-founder of a mobility startup building EV charging infrastructure. Mechanical engineering background, passionate about sustainable transportation. Seeking guidance on hardware manufacturing and B2B sales."
  ]
}

export const AUSTIN_EXPERTISE = {
  technical: [
    'Cloud Infrastructure & AWS', 'Microservices Architecture', 'AI/ML Implementation', 'Cybersecurity & Compliance',
    'Mobile App Development', 'DevOps & CI/CD', 'Database Optimization', 'API Design & GraphQL',
    'Blockchain & Web3', 'IoT & Hardware Integration', 'Computer Vision', 'Natural Language Processing'
  ],
  
  business: [
    'Enterprise Sales Strategy', 'Product-Led Growth', 'Marketplace Dynamics', 'Venture Capital Fundraising',
    'International Expansion', 'Regulatory Compliance', 'IPO Preparation', 'M&A Strategy',
    'Customer Success & Retention', 'Pricing & Monetization', 'Channel Partnerships', 'Board Management'
  ],
  
  industry: [
    'B2B SaaS Platforms', 'Consumer Mobile Apps', 'E-commerce & Marketplaces', 'Fintech & Payments',
    'Healthcare Technology', 'Climate & Clean Energy', 'Real Estate Technology', 'Creator Economy',
    'Cybersecurity Solutions', 'AI & Machine Learning', 'Supply Chain & Logistics', 'Education Technology'
  ]
}

export const MEETING_AGENDAS = {
  fundraising: [
    "Series A deck review and positioning strategy",
    "Investor pipeline development and outreach tactics",
    "Financial modeling and unit economics optimization",
    "Due diligence preparation and data room setup",
    "Valuation benchmarking and negotiation strategy"
  ],
  
  product: [
    "Product-market fit validation and metrics analysis",
    "User research methodology and insights synthesis",
    "Feature prioritization and roadmap planning",
    "Go-to-market strategy for new product launches",
    "Customer feedback integration and product iteration"
  ],
  
  technical: [
    "System architecture review and scalability planning",
    "Technical debt assessment and refactoring strategy",
    "Engineering team structure and hiring roadmap",
    "DevOps implementation and deployment optimization",
    "Security audit and compliance framework setup"
  ],
  
  growth: [
    "Customer acquisition channel optimization",
    "Viral growth mechanics and referral programs",
    "Performance marketing and attribution modeling",
    "Content strategy and thought leadership development",
    "Partnership development and channel strategy"
  ],
  
  operations: [
    "Team scaling and organizational design",
    "Performance management and culture development",
    "Financial planning and cash flow management",
    "Legal structure and equity distribution",
    "International expansion and market entry"
  ]
}

export const DETAILED_FEEDBACK = {
  positive: [
    "Sarah provided incredibly valuable insights on scaling engineering teams. Her experience at Dell really showed - she gave specific frameworks for technical interviews and team structure that we're implementing immediately. The session went 15 minutes over because the conversation was so engaging.",
    
    "Mike's growth expertise is unmatched. He walked me through the exact playbook Indeed used for international expansion, including specific metrics to track and common pitfalls to avoid. Already seeing 20% improvement in our conversion funnel after implementing his suggestions.",
    
    "Jennifer's financial modeling advice was game-changing. She helped us restructure our unit economics to be more investor-friendly and identified 3 key metrics we weren't tracking. Her VC perspective gave us insider knowledge on what Series A investors really want to see.",
    
    "David's technical architecture review saved us months of potential refactoring. He identified scaling bottlenecks in our API design and provided specific solutions we could implement immediately. His cybersecurity background was especially valuable for our compliance requirements.",
    
    "Lisa's product-market fit framework is brilliant. She helped us design experiments to validate our assumptions and gave us a clear methodology for measuring progress. Her consumer app experience at Bumble provided insights we couldn't get anywhere else."
  ],
  
  constructive: [
    "Good session but felt rushed. Would have benefited from more time to dive deeper into specific technical implementation details. The high-level advice was solid but needed more tactical guidance.",
    
    "Helpful insights on fundraising but some advice felt generic. Would love more specific guidance on Austin investor landscape and introductions to relevant VCs in the area.",
    
    "Strong technical background but struggled to relate to early-stage startup challenges. Examples were mostly from enterprise environments - needed more startup-specific advice.",
    
    "Great industry knowledge but communication style was very direct/formal. Would prefer more collaborative discussion format rather than lecture-style advice delivery.",
    
    "Valuable experience but agenda could have been more structured. Conversation jumped around topics - would benefit from more focused discussion on specific objectives."
  ]
}

// Enhanced user profile interface extending the base
export interface EnhancedMockUserProfile extends User {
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
  stage?: string
  yearsExperience?: number
  previousCompanies?: string[]
  education?: Array<{
    school: string
    degree: string
    field: string
    graduationYear: number
  }>
  certifications?: Array<{
    name: string
    issuer: string
    dateEarned: Date
    expirationDate?: Date
  }>
  achievements?: Array<{
    title: string
    description: string
    dateAchieved: Date
    category: 'technical' | 'business' | 'leadership' | 'community'
  }>
  phoneNumber?: string
  pushToken?: string
  preferences: {
    meetingFrequency: 'weekly' | 'biweekly' | 'monthly'
    sessionDuration: 30 | 60 | 90
    communicationStyle: 'direct' | 'collaborative' | 'supportive'
    topics: string[]
  }
  linkedinData?: {
    headline: string
    summary: string
    experience: Array<{
      company: string
      title: string
      duration: string
      description: string
    }>
    skills: string[]
    endorsements: number
    connections: number
  }
}

class EnhancedMockUserGenerator {
  private static instance: EnhancedMockUserGenerator
  private users: EnhancedMockUserProfile[] = []
  private usersById: Map<string, EnhancedMockUserProfile> = new Map()
  private usersByEmail: Map<string, EnhancedMockUserProfile> = new Map()

  static getInstance(): EnhancedMockUserGenerator {
    if (!EnhancedMockUserGenerator.instance) {
      EnhancedMockUserGenerator.instance = new EnhancedMockUserGenerator()
      EnhancedMockUserGenerator.instance.generateUsers()
    }
    return EnhancedMockUserGenerator.instance
  }

  private generateEnhancedMentor(): EnhancedMockUserProfile {
    const firstName = faker.person.firstName()
    const lastName = faker.person.lastName()
    const companyType = getRandomElement(['enterprise', 'unicorns', 'growth'])
    const company = getRandomElement(AUSTIN_TECH_ECOSYSTEM.companies[companyType as keyof typeof AUSTIN_TECH_ECOSYSTEM.companies])
    const id = generateId('user')
    
    const seniorTitles = [
      'CEO', 'CTO', 'VP Engineering', 'Head of Product', 'VP Marketing',
      'Chief Revenue Officer', 'VP Sales', 'Chief Data Officer', 'Head of Growth',
      'General Partner', 'Managing Director', 'Principal', 'Investment Partner'
    ]

    const yearsExp = faker.number.int({ min: 8, max: 25 })
    const location = `${getRandomElement(AUSTIN_TECH_ECOSYSTEM.locations)}, TX`
    
    return {
      id,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${company.toLowerCase().replace(/\s+/g, '')}.com`,
      role: 'mentor',
      firstName,
      lastName,
      company,
      title: getRandomElement(seniorTitles),
      bio: getRandomElement(AUSTIN_BIOS.mentor),
      location,
      timezone: 'America/Chicago',
      linkedinUrl: `https://linkedin.com/in/${firstName.toLowerCase()}-${lastName.toLowerCase()}`,
      profileImageUrl: getProfileImageUrl(id),
      status: faker.helpers.weightedArrayElement([
        { weight: 92, value: 'active' },
        { weight: 6, value: 'inactive' },
        { weight: 2, value: 'pending' }
      ]),
      profileCompleteness: faker.number.int({ min: 85, max: 100 }),
      joinedAt: faker.date.between({ from: '2021-01-01', to: '2023-06-01' }),
      lastActive: faker.date.recent({ days: 3 }),
      industries: getRandomElements([
        'SaaS', 'Artificial Intelligence', 'Cybersecurity', 'Financial Services',
        'E-commerce', 'Healthcare', 'Real Estate Technology', 'Consumer Apps'
      ], faker.number.int({ min: 1, max: 3 })),
      technologies: getRandomElements(AUSTIN_EXPERTISE.technical, faker.number.int({ min: 3, max: 6 })),
      expertiseAreas: getRandomElements([...AUSTIN_EXPERTISE.business, ...AUSTIN_EXPERTISE.industry], faker.number.int({ min: 2, max: 4 })),
      yearsExperience: yearsExp,
      previousCompanies: this.generateRealisticCareerPath(yearsExp),
      education: [{
        school: getRandomElement([
          'University of Texas at Austin', 'Stanford University', 'MIT', 'Harvard Business School',
          'UC Berkeley', 'Carnegie Mellon', 'Rice University', 'Northwestern Kellogg'
        ]),
        degree: getRandomElement(['BS', 'MS', 'MBA', 'PhD']),
        field: getRandomElement([
          'Computer Science', 'Engineering', 'Business Administration',
          'Economics', 'Finance', 'Marketing', 'Management'
        ]),
        graduationYear: new Date().getFullYear() - yearsExp + faker.number.int({ min: -2, max: 2 })
      }],
      certifications: this.generateCertifications('mentor'),
      achievements: this.generateAchievements('mentor'),
      preferences: {
        meetingFrequency: getRandomElement(['weekly', 'biweekly', 'monthly']),
        sessionDuration: getRandomElement([60, 90]),
        communicationStyle: getRandomElement(['direct', 'collaborative']),
        topics: getRandomElements(AUSTIN_EXPERTISE.business, faker.number.int({ min: 2, max: 4 }))
      },
      linkedinData: this.generateLinkedInData('mentor', company, seniorTitles[0])
    }
  }

  private generateEnhancedMentee(): EnhancedMockUserProfile {
    const firstName = faker.person.firstName()
    const lastName = faker.person.lastName()
    const companyType = getRandomElement(['startups', 'emerging'])
    const company = getRandomElement(AUSTIN_TECH_ECOSYSTEM.companies[companyType as keyof typeof AUSTIN_TECH_ECOSYSTEM.companies])
    const id = generateId('user')
    
    const founderTitles = [
      'Founder & CEO', 'Co-founder & CTO', 'Founder', 'CEO', 'CTO',
      'Co-founder', 'Technical Co-founder', 'Founding Engineer'
    ]

    const yearsExp = faker.number.int({ min: 2, max: 8 })
    const location = `${getRandomElement(AUSTIN_TECH_ECOSYSTEM.locations)}, TX`
    
    return {
      id,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${company.toLowerCase().replace(/\s+/g, '')}.com`,
      role: 'mentee',
      firstName,
      lastName,
      company,
      title: getRandomElement(founderTitles),
      bio: getRandomElement(AUSTIN_BIOS.mentee),
      location,
      timezone: 'America/Chicago',
      linkedinUrl: `https://linkedin.com/in/${firstName.toLowerCase()}-${lastName.toLowerCase()}`,
      profileImageUrl: getProfileImageUrl(id),
      status: faker.helpers.weightedArrayElement([
        { weight: 95, value: 'active' },
        { weight: 4, value: 'inactive' },
        { weight: 1, value: 'pending' }
      ]),
      profileCompleteness: faker.number.int({ min: 70, max: 95 }),
      joinedAt: faker.date.between({ from: '2023-01-01', to: '2024-12-01' }),
      lastActive: faker.date.recent({ days: 1 }),
      industries: getRandomElements([
        'SaaS', 'Artificial Intelligence', 'Fintech', 'Healthcare', 
        'Climate Tech', 'Real Estate Technology', 'Creator Economy', 'Supply Chain'
      ], faker.number.int({ min: 1, max: 2 })),
      technologies: getRandomElements(AUSTIN_EXPERTISE.technical, faker.number.int({ min: 2, max: 5 })),
      expertiseAreas: getRandomElements([...AUSTIN_EXPERTISE.business, ...AUSTIN_EXPERTISE.industry], faker.number.int({ min: 1, max: 3 })),
      stage: getRandomElement(['Pre-seed', 'Seed', 'Series A']),
      yearsExperience: yearsExp,
      previousCompanies: this.generateEarlyCareerPath(),
      education: [{
        school: getRandomElement([
          'University of Texas at Austin', 'Texas A&M University', 'Rice University',
          'Austin Community College', 'Stanford University', 'MIT', 'UC Berkeley'
        ]),
        degree: getRandomElement(['BS', 'MS', 'MBA']),
        field: getRandomElement([
          'Computer Science', 'Engineering', 'Business', 'Design',
          'Economics', 'Marketing', 'Data Science'
        ]),
        graduationYear: new Date().getFullYear() - yearsExp + faker.number.int({ min: -1, max: 1 })
      }],
      certifications: this.generateCertifications('mentee'),
      achievements: this.generateAchievements('mentee'),
      phoneNumber: '+1512' + faker.string.numeric(7),
      pushToken: `push_${faker.string.alphanumeric(64)}`,
      preferences: {
        meetingFrequency: getRandomElement(['weekly', 'biweekly']),
        sessionDuration: getRandomElement([30, 60]),
        communicationStyle: getRandomElement(['collaborative', 'supportive']),
        topics: getRandomElements([...AUSTIN_EXPERTISE.business, ...AUSTIN_EXPERTISE.industry], faker.number.int({ min: 1, max: 3 }))
      },
      linkedinData: this.generateLinkedInData('mentee', company, founderTitles[0])
    }
  }

  private generateRealisticCareerPath(yearsExp: number): string[] {
    const companies = []
    const allCompanies = Object.values(AUSTIN_TECH_ECOSYSTEM.companies).flat()
    const bigTech = ['Google', 'Microsoft', 'Apple', 'Amazon', 'Meta', 'Netflix']
    
    // Start with big tech or established company
    if (faker.datatype.boolean(0.6)) {
      companies.push(getRandomElement([...bigTech, ...AUSTIN_TECH_ECOSYSTEM.companies.enterprise]))
    }
    
    // Add 1-3 more companies based on experience
    const numCompanies = Math.min(Math.floor(yearsExp / 4), 3)
    for (let i = 0; i < numCompanies; i++) {
      companies.push(getRandomElement(allCompanies))
    }
    
    return companies
  }

  private generateEarlyCareerPath(): string[] {
    const companies = []
    
    // 40% chance of coming from established company
    if (faker.datatype.boolean(0.4)) {
      companies.push(getRandomElement([
        ...AUSTIN_TECH_ECOSYSTEM.companies.enterprise,
        ...AUSTIN_TECH_ECOSYSTEM.companies.unicorns,
        'Google', 'Microsoft', 'Meta', 'Uber', 'Airbnb'
      ]))
    }
    
    return companies
  }

  private generateCertifications(role: 'mentor' | 'mentee'): Array<any> {
    const certifications = []
    const techCerts = [
      { name: 'AWS Solutions Architect', issuer: 'Amazon Web Services' },
      { name: 'Google Cloud Professional', issuer: 'Google Cloud' },
      { name: 'Certified Kubernetes Administrator', issuer: 'CNCF' },
      { name: 'Product Management Certificate', issuer: 'Product School' },
      { name: 'Scrum Master Certification', issuer: 'Scrum Alliance' }
    ]
    
    const businessCerts = [
      { name: 'Venture Capital Fundamentals', issuer: 'Kauffman Fellows' },
      { name: 'Board Director Certification', issuer: 'NACD' },
      { name: 'Digital Marketing Analytics', issuer: 'Google' },
      { name: 'Financial Modeling', issuer: 'Wharton' },
      { name: 'Leadership Development', issuer: 'Harvard Business School' }
    ]
    
    const numCerts = role === 'mentor' ? faker.number.int({ min: 1, max: 4 }) : faker.number.int({ min: 0, max: 2 })
    const availableCerts = role === 'mentor' ? [...techCerts, ...businessCerts] : techCerts
    
    for (let i = 0; i < numCerts; i++) {
      const cert = getRandomElement(availableCerts)
      certifications.push({
        ...cert,
        dateEarned: faker.date.past({ years: 3 }),
        expirationDate: faker.datatype.boolean(0.3) ? faker.date.future({ years: 2 }) : undefined
      })
    }
    
    return certifications
  }

  private generateAchievements(role: 'mentor' | 'mentee'): Array<any> {
    const achievements = []
    
    const mentorAchievements = [
      { title: 'Austin Tech Leader of the Year', category: 'leadership' },
      { title: 'Capital Factory Mentor Excellence Award', category: 'community' },
      { title: 'Successfully Exited Startup', category: 'business' },
      { title: 'Patent Holder', category: 'technical' },
      { title: 'Austin Business Journal 40 Under 40', category: 'leadership' }
    ]
    
    const menteeAchievements = [
      { title: 'SXSW Pitch Competition Finalist', category: 'business' },
      { title: 'Techstars Austin Graduate', category: 'business' },
      { title: 'UT Engineering Excellence Award', category: 'technical' },
      { title: 'Forbes 30 Under 30', category: 'leadership' },
      { title: 'Austin Startup Week Pitch Winner', category: 'business' }
    ]
    
    const relevantAchievements = role === 'mentor' ? mentorAchievements : menteeAchievements
    const numAchievements = faker.number.int({ min: 0, max: 2 })
    
    for (let i = 0; i < numAchievements; i++) {
      const achievement = getRandomElement(relevantAchievements)
      achievements.push({
        ...achievement,
        description: `Recognized for outstanding contributions to the Austin tech ecosystem`,
        dateAchieved: faker.date.past({ years: 5 })
      })
    }
    
    return achievements
  }

  private generateLinkedInData(role: 'mentor' | 'mentee', company: string, title: string): any {
    const experience = []
    
    // Current role
    experience.push({
      company,
      title,
      duration: `${faker.number.int({ min: 1, max: 4 })} years`,
      description: role === 'mentor' 
        ? `Leading ${faker.helpers.arrayElement(['engineering', 'product', 'growth', 'sales'])} initiatives and scaling teams in Austin's competitive tech market.`
        : `Building innovative solutions in ${faker.helpers.arrayElement(['AI', 'fintech', 'healthtech', 'climate tech'])} space. Raised ${faker.helpers.arrayElement(['pre-seed', 'seed', 'Series A'])} funding.`
    })
    
    // Previous roles (more for mentors)
    const numPrevRoles = role === 'mentor' ? faker.number.int({ min: 2, max: 4 }) : faker.number.int({ min: 0, max: 2 })
    for (let i = 0; i < numPrevRoles; i++) {
      experience.push({
        company: faker.helpers.arrayElement(Object.values(AUSTIN_TECH_ECOSYSTEM.companies).flat()),
        title: faker.helpers.arrayElement(['Senior Engineer', 'Product Manager', 'Director', 'VP']),
        duration: `${faker.number.int({ min: 2, max: 5 })} years`,
        description: `Contributed to ${faker.helpers.arrayElement(['platform scaling', 'product launches', 'team growth', 'market expansion'])}.`
      })
    }
    
    return {
      headline: role === 'mentor' 
        ? `${title} at ${company} | Austin Tech Leader | Startup Mentor`
        : `${title} at ${company} | Building the Future | Austin Entrepreneur`,
      summary: role === 'mentor'
        ? `Experienced tech leader in Austin's thriving startup ecosystem. Passionate about mentoring next-generation entrepreneurs and building sustainable, scalable businesses.`
        : `Entrepreneur building innovative solutions to real-world problems. Always learning and seeking mentorship from Austin's incredible tech community.`,
      experience,
      skills: getRandomElements([...AUSTIN_EXPERTISE.technical, ...AUSTIN_EXPERTISE.business], faker.number.int({ min: 8, max: 15 })),
      endorsements: faker.number.int({ min: 20, max: 200 }),
      connections: faker.number.int({ min: 500, max: 5000 })
    }
  }

  private generateUsers(): void {
    // Generate predefined users that match the auth tokens
    const predefinedUsers: EnhancedMockUserProfile[] = [
      // Mentor: Sarah Chen - Dell VP Engineering  
      {
        id: '550e8400-e29b-41d4-a716-446655440001',
        email: 'sarah.chen@techstartup.com',
        role: 'mentor',
        firstName: 'Sarah',
        lastName: 'Chen',
        company: 'TechStartup Inc',
        title: 'VP Engineering',
        bio: 'Former VP of Engineering at Dell, passionate about building scalable teams and infrastructure. Helped guide 3 Austin startups through successful exits. Love mentoring founders navigating technical debt and scaling challenges.',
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
        certifications: [
          { name: 'AWS Solutions Architect', issuer: 'Amazon Web Services', dateEarned: new Date('2022-01-15') }
        ],
        achievements: [
          { title: 'Austin Tech Leader of the Year', description: 'Recognized for outstanding contributions to Austin tech ecosystem', dateAchieved: new Date('2023-05-20'), category: 'leadership' }
        ],
        phoneNumber: '+15125551234',
        pushToken: 'push_sarah_chen_test_token_abc123',
        preferences: {
          meetingFrequency: 'biweekly',
          sessionDuration: 60,
          communicationStyle: 'collaborative',
          topics: ['Technical Architecture', 'Team Building']
        },
        linkedinData: {
          headline: 'VP Engineering at TechStartup Inc | Austin Tech Leader | Startup Mentor',
          summary: 'Experienced engineering leader in Austin\'s thriving startup ecosystem. Passionate about mentoring next-generation entrepreneurs and building sustainable, scalable businesses.',
          experience: [
            { company: 'TechStartup Inc', title: 'VP Engineering', duration: '3 years', description: 'Leading engineering initiatives and scaling teams.' }
          ],
          skills: ['Cloud Infrastructure', 'Team Building', 'Technical Architecture', 'Microservices'],
          endorsements: 156,
          connections: 2847
        }
      },

      // Mentor: Mike Rodriguez - Growth Corp Head of Growth
      {
        id: '550e8400-e29b-41d4-a716-446655440002',
        email: 'mike.rodriguez@growthcorp.com',
        role: 'mentor',
        firstName: 'Mike',
        lastName: 'Rodriguez',
        company: 'GrowthCorp',
        title: 'Head of Growth',
        bio: 'Ex-Indeed executive who scaled their platform to 300M+ monthly users. Now investing in early-stage B2B SaaS companies in Austin. Expertise in product-led growth, engineering culture, and international expansion.',
        location: 'Austin, TX',
        timezone: 'America/Chicago',
        linkedinUrl: 'https://linkedin.com/in/mike-rodriguez',
        profileImageUrl: getProfileImageUrl('550e8400-e29b-41d4-a716-446655440002'),
        status: 'active',
        profileCompleteness: 92,
        joinedAt: new Date('2021-08-20'),
        lastActive: new Date(),
        industries: ['SaaS', 'Marketing Technology'],
        technologies: ['Growth Analytics', 'Product Management', 'Marketing Automation'],
        expertiseAreas: ['Product-Led Growth', 'User Acquisition', 'International Expansion'],
        yearsExperience: 10,
        previousCompanies: ['Indeed', 'Bumble', 'HomeAway'],
        education: [{
          school: 'University of Texas at Austin',
          degree: 'MBA',
          field: 'Marketing',
          graduationYear: 2014
        }],
        certifications: [
          { name: 'Growth Marketing Certificate', issuer: 'Product School', dateEarned: new Date('2021-06-10') }
        ],
        achievements: [
          { title: 'Austin Business Journal 40 Under 40', description: 'Recognized for growth leadership', dateAchieved: new Date('2022-09-15'), category: 'leadership' }
        ],
        phoneNumber: '+15125552345',
        pushToken: 'push_mike_rodriguez_test_token_def456',
        preferences: {
          meetingFrequency: 'weekly',
          sessionDuration: 60,
          communicationStyle: 'direct',
          topics: ['Product-Led Growth', 'User Acquisition']
        },
        linkedinData: {
          headline: 'Head of Growth at GrowthCorp | Former Indeed Executive | SaaS Growth Expert',
          summary: 'Growth leader with experience scaling B2B platforms to hundreds of millions of users.',
          experience: [
            { company: 'GrowthCorp', title: 'Head of Growth', duration: '2 years', description: 'Leading growth initiatives for B2B SaaS portfolio.' }
          ],
          skills: ['Growth Marketing', 'Product Strategy', 'User Acquisition', 'Analytics'],
          endorsements: 89,
          connections: 1543
        }
      },

      // Mentor: Jennifer Kim - FinanceCorp CFO
      {
        id: '550e8400-e29b-41d4-a716-446655440003',
        email: 'jennifer.kim@financecorp.com',
        role: 'mentor',
        firstName: 'Jennifer',
        lastName: 'Kim',
        company: 'FinanceCorp',
        title: 'CFO',
        bio: 'Former Bumble VP of Product who led their IPO journey. Deep expertise in consumer apps, viral growth mechanics, and building products for Gen Z. Active in Austin\'s women in tech community.',
        location: 'Austin, TX',
        timezone: 'America/Chicago',
        linkedinUrl: 'https://linkedin.com/in/jennifer-kim',
        profileImageUrl: getProfileImageUrl('550e8400-e29b-41d4-a716-446655440003'),
        status: 'active',
        profileCompleteness: 98,
        joinedAt: new Date('2021-01-10'),
        lastActive: new Date(),
        industries: ['Financial Services', 'Fintech'],
        technologies: ['Financial Modeling', 'Business Intelligence', 'Regulatory Compliance'],
        expertiseAreas: ['IPO Preparation', 'Financial Planning', 'Venture Capital Fundraising'],
        yearsExperience: 14,
        previousCompanies: ['Bumble', 'Goldman Sachs', 'JP Morgan'],
        education: [{
          school: 'Harvard Business School',
          degree: 'MBA',
          field: 'Finance',
          graduationYear: 2010
        }],
        certifications: [
          { name: 'CFA Charter', issuer: 'CFA Institute', dateEarned: new Date('2012-08-15') }
        ],
        achievements: [
          { title: 'CFO of the Year', description: 'Recognized for financial leadership excellence', dateAchieved: new Date('2023-11-10'), category: 'business' }
        ],
        phoneNumber: '+15125553456',
        pushToken: 'push_jennifer_kim_test_token_ghi789',
        preferences: {
          meetingFrequency: 'monthly',
          sessionDuration: 90,
          communicationStyle: 'supportive',
          topics: ['IPO Preparation', 'Financial Planning']
        },
        linkedinData: {
          headline: 'CFO at FinanceCorp | Former Bumble VP | IPO & Growth Expert',
          summary: 'Financial leader with experience taking companies public and scaling consumer businesses.',
          experience: [
            { company: 'FinanceCorp', title: 'CFO', duration: '3 years', description: 'Leading financial strategy and operations.' }
          ],
          skills: ['Financial Planning', 'IPO Strategy', 'Fundraising', 'Strategic Planning'],
          endorsements: 134,
          connections: 2156
        }
      },

      // Mentee: Alex Thompson - EduTech CEO
      {
        id: '550e8400-e29b-41d4-a716-446655440004',
        email: 'alex.thompson@edutech.com',
        role: 'mentee',
        firstName: 'Alex',
        lastName: 'Thompson',
        company: 'EduTech Solutions',
        title: 'CEO',
        bio: 'CEO of an AI-powered supply chain startup. Recent UT CS grad, raised pre-seed from Capital Factory. Building the future of logistics automation with computer vision and predictive analytics.',
        location: 'Austin, TX',
        timezone: 'America/Chicago',
        linkedinUrl: 'https://linkedin.com/in/alex-thompson',
        profileImageUrl: getProfileImageUrl('550e8400-e29b-41d4-a716-446655440004'),
        status: 'active',
        profileCompleteness: 78,
        joinedAt: new Date('2023-06-01'),
        lastActive: new Date(),
        industries: ['Education Technology'],
        technologies: ['Artificial Intelligence', 'Machine Learning', 'Cloud Infrastructure'],
        expertiseAreas: ['Product Development', 'AI Implementation'],
        stage: 'Pre-seed',
        yearsExperience: 3,
        previousCompanies: ['Google (Intern)', 'Capital Factory (Entrepreneur in Residence)'],
        education: [{
          school: 'University of Texas at Austin',
          degree: 'BS',
          field: 'Computer Science',
          graduationYear: 2021
        }],
        certifications: [],
        achievements: [
          { title: 'SXSW Pitch Competition Finalist', description: 'Recognized for innovative edtech solution', dateAchieved: new Date('2024-03-15'), category: 'business' }
        ],
        phoneNumber: '+15125554567',
        pushToken: 'push_alex_thompson_test_token_jkl012',
        preferences: {
          meetingFrequency: 'weekly',
          sessionDuration: 60,
          communicationStyle: 'collaborative',
          topics: ['Product Development', 'AI Implementation', 'Fundraising']
        },
        linkedinData: {
          headline: 'CEO at EduTech Solutions | AI & Education | UT CS Alum',
          summary: 'Entrepreneur building AI-powered solutions for education. Always learning and seeking mentorship from Austin\'s tech community.',
          experience: [
            { company: 'EduTech Solutions', title: 'CEO', duration: '1 year', description: 'Building AI-powered educational tools for K-12 market.' }
          ],
          skills: ['Artificial Intelligence', 'Product Development', 'Entrepreneurship', 'Education Technology'],
          endorsements: 45,
          connections: 678
        }
      },

      // Mentee: Maria Gonzalez - RetailTech Founder
      {
        id: '550e8400-e29b-41d4-a716-446655440005',
        email: 'maria.gonzalez@retailtech.com',
        role: 'mentee',
        firstName: 'Maria',
        lastName: 'Gonzalez',
        company: 'RetailTech',
        title: 'Founder',
        bio: 'Founder of a B2B SaaS platform for restaurant operations. Former Favor engineer who saw the pain points firsthand. Bootstrapped to $100K ARR, now seeking guidance on fundraising and sales scaling.',
        location: 'Austin, TX',
        timezone: 'America/Chicago',
        linkedinUrl: 'https://linkedin.com/in/maria-gonzalez',
        profileImageUrl: getProfileImageUrl('550e8400-e29b-41d4-a716-446655440005'),
        status: 'active',
        profileCompleteness: 85,
        joinedAt: new Date('2023-09-15'),
        lastActive: new Date(),
        industries: ['Retail Technology', 'SaaS'],
        technologies: ['Full Stack Development', 'API Design', 'Database Optimization'],
        expertiseAreas: ['Product Development', 'Restaurant Operations'],
        stage: 'Seed',
        yearsExperience: 5,
        previousCompanies: ['Favor Delivery', 'IBM'],
        education: [{
          school: 'Rice University',
          degree: 'MS',
          field: 'Computer Science',
          graduationYear: 2019
        }],
        certifications: [
          { name: 'AWS Solutions Architect', issuer: 'Amazon Web Services', dateEarned: new Date('2023-02-20') }
        ],
        achievements: [
          { title: 'Austin Startup Week Pitch Winner', description: 'Won best B2B SaaS pitch', dateAchieved: new Date('2023-11-08'), category: 'business' }
        ],
        phoneNumber: '+15125555678',
        pushToken: 'push_maria_gonzalez_test_token_mno345',
        preferences: {
          meetingFrequency: 'biweekly',
          sessionDuration: 60,
          communicationStyle: 'supportive',
          topics: ['Fundraising', 'Sales Strategy', 'Product Development']
        },
        linkedinData: {
          headline: 'Founder at RetailTech | B2B SaaS | Former Favor Engineer',
          summary: 'Building the future of restaurant operations through technology. Passionate about solving real-world problems.',
          experience: [
            { company: 'RetailTech', title: 'Founder', duration: '1 year', description: 'Building B2B SaaS platform for restaurant operations.' }
          ],
          skills: ['Full Stack Development', 'Product Management', 'Restaurant Operations', 'SaaS'],
          endorsements: 67,
          connections: 892
        }
      },

      // Mentee: David Park - HealthTech CTO
      {
        id: '550e8400-e29b-41d4-a716-446655440006',
        email: 'david.park@healthtech.com',
        role: 'mentee',
        firstName: 'David',
        lastName: 'Park',
        company: 'HealthTech Solutions',
        title: 'CTO',
        bio: 'CTO of a healthcare startup building HIPAA-compliant telemedicine infrastructure. Stanford CS background, passionate about democratizing healthcare access. Need help with regulatory compliance and technical architecture.',
        location: 'Austin, TX',
        timezone: 'America/Chicago',
        linkedinUrl: 'https://linkedin.com/in/david-park',
        profileImageUrl: getProfileImageUrl('550e8400-e29b-41d4-a716-446655440006'),
        status: 'active',
        profileCompleteness: 82,
        joinedAt: new Date('2023-04-10'),
        lastActive: new Date(),
        industries: ['Healthcare Technology', 'Telemedicine'],
        technologies: ['HIPAA Compliance', 'Cloud Security', 'Microservices Architecture'],
        expertiseAreas: ['Healthcare Technology', 'Regulatory Compliance', 'Technical Architecture'],
        stage: 'Series A',
        yearsExperience: 6,
        previousCompanies: ['Apple Health', 'Epic Systems'],
        education: [{
          school: 'Stanford University',
          degree: 'MS',
          field: 'Computer Science',
          graduationYear: 2018
        }],
        certifications: [
          { name: 'HIPAA Security Certification', issuer: 'HHS', dateEarned: new Date('2023-01-15') }
        ],
        achievements: [
          { title: 'Healthcare Innovation Award', description: 'Recognized for telemedicine platform innovation', dateAchieved: new Date('2024-02-28'), category: 'technical' }
        ],
        phoneNumber: '+15125556789',
        pushToken: 'push_david_park_test_token_pqr678',
        preferences: {
          meetingFrequency: 'biweekly',
          sessionDuration: 90,
          communicationStyle: 'direct',
          topics: ['Technical Architecture', 'Regulatory Compliance', 'Healthcare Technology']
        },
        linkedinData: {
          headline: 'CTO at HealthTech Solutions | Healthcare Technology | Stanford CS',
          summary: 'Building HIPAA-compliant healthcare solutions to democratize access to quality care.',
          experience: [
            { company: 'HealthTech Solutions', title: 'CTO', duration: '1 year', description: 'Leading technical development of telemedicine platform.' }
          ],
          skills: ['Healthcare Technology', 'HIPAA Compliance', 'Cloud Architecture', 'Security'],
          endorsements: 78,
          connections: 1234
        }
      },

      // Admin: Admin User
      {
        id: '550e8400-e29b-41d4-a716-446655440000',
        email: 'admin@capitalfactory.com',
        role: 'admin',
        firstName: 'Admin',
        lastName: 'User',
        company: 'Capital Factory',
        title: 'Platform Admin',
        bio: 'Platform administrator managing the Capital Factory mentorship ecosystem.',
        location: 'Austin, TX',
        timezone: 'America/Chicago',
        linkedinUrl: 'https://linkedin.com/in/admin-user',
        profileImageUrl: getProfileImageUrl('550e8400-e29b-41d4-a716-446655440000'),
        status: 'active',
        profileCompleteness: 100,
        joinedAt: new Date('2020-01-01'),
        lastActive: new Date(),
        industries: ['Business Services'],
        technologies: ['Platform Management', 'Analytics'],
        expertiseAreas: ['Platform Operations', 'Community Management'],
        yearsExperience: 10,
        previousCompanies: ['Capital Factory'],
        education: [{
          school: 'University of Texas at Austin',
          degree: 'MBA',
          field: 'Business Administration',
          graduationYear: 2015
        }],
        certifications: [],
        achievements: [],
        phoneNumber: '+15125557890',
        pushToken: 'push_admin_test_token_stu901',
        preferences: {
          meetingFrequency: 'monthly',
          sessionDuration: 30,
          communicationStyle: 'supportive',
          topics: ['Platform Operations']
        },
        linkedinData: {
          headline: 'Platform Admin at Capital Factory | Austin Tech Ecosystem',
          summary: 'Supporting Austin\'s entrepreneurial ecosystem through platform operations and community management.',
          experience: [
            { company: 'Capital Factory', title: 'Platform Admin', duration: '4 years', description: 'Managing platform operations and user experience.' }
          ],
          skills: ['Platform Management', 'Community Building', 'Operations', 'Analytics'],
          endorsements: 23,
          connections: 567
        }
      }
    ]

    // Generate additional users
    const additionalMentors = Array.from({ length: MOCK_CONFIG.TOTAL_MENTORS - 1 }, () => this.generateEnhancedMentor())
    const mentees = Array.from({ length: MOCK_CONFIG.TOTAL_MENTEES }, () => this.generateEnhancedMentee())
    
    // Generate admins (simplified)
    const admins = Array.from({ length: MOCK_CONFIG.TOTAL_ADMINS }, () => ({
      ...this.generateEnhancedMentor(),
      role: 'admin' as const,
      company: 'Capital Factory',
      email: `admin${faker.number.int({ min: 1, max: 100 })}@capitalfactory.com`
    }))

    this.users = [...predefinedUsers, ...additionalMentors, ...mentees, ...admins]

    // Create lookup maps
    this.users.forEach(user => {
      this.usersById.set(user.id, user)
      this.usersByEmail.set(user.email.toLowerCase(), user)
    })
  }

  getAllUsers(): EnhancedMockUserProfile[] {
    return [...this.users]
  }

  getUserById(id: string): EnhancedMockUserProfile | null {
    return this.usersById.get(id) || null
  }

  getUserByEmail(email: string): EnhancedMockUserProfile | null {
    return this.usersByEmail.get(email.toLowerCase()) || null
  }

  getUsersByRole(role: User['role']): EnhancedMockUserProfile[] {
    return this.users.filter(user => user.role === role)
  }

  searchUsers(query: string): EnhancedMockUserProfile[] {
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

// Export singleton instance
export const enhancedMockUsers = EnhancedMockUserGenerator.getInstance()

// Export the interface (already exported with interface declaration above)
