// Mock Document Data for Capital Factory Platform
import { faker } from '@faker-js/faker'
import { generateId, getRandomElement } from './utils'
import { mockUsers } from './users'

export interface MockDocument {
  id: string
  userId: string // mentee who uploaded the document
  fileName: string
  fileType: 'pitch-deck' | 'business-plan' | 'product-demo' | 'financial-projections' | 'market-analysis' | 'technical-spec'
  fileSize: string
  uploadedAt: Date
  description?: string
  tags: string[]
  status: 'uploaded' | 'reviewed' | 'archived'
  downloadUrl?: string // Mock URL for download
  previewUrl?: string // Mock URL for preview
}

const DOCUMENT_TYPES = [
  'pitch-deck',
  'business-plan', 
  'product-demo',
  'financial-projections',
  'market-analysis',
  'technical-spec'
] as const

const REALISTIC_DOCUMENT_NAMES = {
  'pitch-deck': [
    'EduTech_PitchDeck_2024.pdf',
    'Series_A_Investor_Deck.pdf', 
    'Q4_Company_Overview.pdf',
    'HealthTech_Solution_Pitch.pdf',
    'FinTech_Platform_Deck.pdf',
    'RetailTech_Vision_2024.pdf'
  ],
  'business-plan': [
    'Business_Plan_Executive_Summary.pdf',
    'Strategic_Plan_2024-2026.pdf',
    'Market_Entry_Strategy.pdf',
    'Revenue_Model_Analysis.pdf',
    'Competitive_Analysis_Report.pdf',
    'Growth_Strategy_Document.pdf'
  ],
  'product-demo': [
    'Product_Demo_Video.mp4',
    'Feature_Walkthrough.mp4',
    'User_Experience_Demo.mp4',
    'Technical_Architecture_Demo.mp4',
    'Mobile_App_Preview.mp4',
    'Platform_Overview_Video.mp4'
  ],
  'financial-projections': [
    'Financial_Projections_Q1.xlsx',
    'Revenue_Forecast_2024.xlsx',
    'Cash_Flow_Analysis.xlsx',
    'Unit_Economics_Model.xlsx',
    'P&L_Projections_5Year.xlsx',
    'Funding_Requirements.xlsx'
  ],
  'market-analysis': [
    'Market_Research_Report.pdf',
    'TAM_SAM_SOM_Analysis.pdf',
    'Customer_Validation_Study.pdf',
    'Competitive_Landscape.pdf',
    'Industry_Trends_2024.pdf',
    'Market_Sizing_Study.pdf'
  ],
  'technical-spec': [
    'Technical_Architecture.pdf',
    'API_Documentation.pdf',
    'System_Requirements.pdf',
    'Database_Schema_Design.pdf',
    'Security_Architecture.pdf',
    'Integration_Specifications.pdf'
  ]
}

const FILE_SIZES = {
  'pitch-deck': ['2.4 MB', '3.1 MB', '4.8 MB', '2.7 MB', '3.5 MB'],
  'business-plan': ['1.1 MB', '2.3 MB', '1.8 MB', '2.9 MB', '1.6 MB'],
  'product-demo': ['15.2 MB', '22.7 MB', '18.9 MB', '31.4 MB', '12.8 MB'],
  'financial-projections': ['856 KB', '1.2 MB', '743 KB', '1.1 MB', '967 KB'],
  'market-analysis': ['3.2 MB', '2.8 MB', '4.1 MB', '3.7 MB', '2.5 MB'],
  'technical-spec': ['1.9 MB', '2.4 MB', '1.7 MB', '2.8 MB', '2.1 MB']
}

const DOCUMENT_DESCRIPTIONS = {
  'pitch-deck': [
    'Comprehensive overview of our EdTech platform and market opportunity',
    'Series A funding deck highlighting traction and growth metrics',
    'Investor presentation showcasing product vision and business model',
    'Quarterly update deck for existing stakeholders',
    'Demo day presentation for Capital Factory showcase'
  ],
  'business-plan': [
    'Detailed business plan with market analysis and financial projections',
    'Strategic roadmap for the next 2-3 years',
    'Market entry strategy for expanding into new verticals',
    'Revenue model breakdown and monetization strategy',
    'Competitive positioning and differentiation analysis'
  ],
  'product-demo': [
    'Video walkthrough of core platform features',
    'User onboarding flow demonstration',
    'Technical architecture and scalability showcase',
    'Mobile app functionality and user experience',
    'Live demo of key product capabilities'
  ],
  'financial-projections': [
    'Q1 financial projections with revenue and expense breakdown',
    '5-year financial model with growth assumptions',
    'Cash flow analysis and burn rate projections',
    'Unit economics model with customer acquisition costs',
    'Funding requirements and use of capital planning'
  ],
  'market-analysis': [
    'Comprehensive market research with TAM/SAM/SOM analysis',
    'Customer validation study with user interviews',
    'Competitive landscape analysis and positioning',
    'Industry trends and market dynamics report',
    'Market sizing study with addressable market calculations'
  ],
  'technical-spec': [
    'System architecture documentation and technical roadmap',
    'API documentation and integration specifications',
    'Database schema design and data flow diagrams',
    'Security architecture and compliance requirements',
    'Technical requirements and implementation plan'
  ]
}

class MockDocumentGenerator {
  private static instance: MockDocumentGenerator
  private documents: MockDocument[] = []

  static getInstance(): MockDocumentGenerator {
    if (!MockDocumentGenerator.instance) {
      MockDocumentGenerator.instance = new MockDocumentGenerator()
      MockDocumentGenerator.instance.generateDocuments()
    }
    return MockDocumentGenerator.instance
  }

  private generateDocuments(): void {
    const mentees = mockUsers.getUsersByRole('mentee')
    
    // Generate documents for each mentee
    mentees.forEach(mentee => {
      const numDocuments = faker.number.int({ min: 1, max: 4 })
      
      for (let i = 0; i < numDocuments; i++) {
        const docType = getRandomElement([...DOCUMENT_TYPES])
        const fileName = getRandomElement(REALISTIC_DOCUMENT_NAMES[docType])
        const fileSize = getRandomElement(FILE_SIZES[docType])
        const description = getRandomElement(DOCUMENT_DESCRIPTIONS[docType])
        
        const document: MockDocument = {
          id: generateId('doc'),
          userId: mentee.id,
          fileName,
          fileType: docType,
          fileSize,
          uploadedAt: faker.date.between({ 
            from: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000), // 90 days ago
            to: new Date() 
          }),
          description,
          tags: this.generateDocumentTags(docType),
          status: faker.helpers.weightedArrayElement([
            { weight: 70, value: 'uploaded' },
            { weight: 25, value: 'reviewed' },
            { weight: 5, value: 'archived' }
          ]),
          downloadUrl: `https://documents.capitalfactory.com/${mentee.id}/${generateId('file')}.${this.getFileExtension(fileName)}`,
          previewUrl: `https://preview.capitalfactory.com/${mentee.id}/${generateId('preview')}`
        }
        
        this.documents.push(document)
      }
    })

    // Generate specific documents for demo users
    this.generateDemoDocuments()
  }

  private generateDemoDocuments(): void {
    const alexThompsonId = '550e8400-e29b-41d4-a716-446655440004' // mentee-token-alex
    
    const demoDocuments: MockDocument[] = [
      {
        id: generateId('doc'),
        userId: alexThompsonId,
        fileName: 'EduTech_PitchDeck_2024.pdf',
        fileType: 'pitch-deck',
        fileSize: '2.4 MB',
        uploadedAt: new Date('2024-12-15'),
        description: 'Comprehensive overview of our EdTech platform targeting K-12 personalized learning',
        tags: ['Education', 'Series A', 'Product Demo', 'Market Analysis'],
        status: 'uploaded',
        downloadUrl: `https://documents.capitalfactory.com/${alexThompsonId}/edutech_pitch_2024.pdf`,
        previewUrl: `https://preview.capitalfactory.com/${alexThompsonId}/edutech_pitch_preview`
      },
      {
        id: generateId('doc'),
        userId: alexThompsonId,
        fileName: 'Financial_Projections_Q1.xlsx',
        fileType: 'financial-projections',
        fileSize: '856 KB',
        uploadedAt: new Date('2024-12-10'),
        description: 'Q1 2025 financial projections with revenue growth and user acquisition metrics',
        tags: ['Finance', 'Projections', 'Revenue Model'],
        status: 'reviewed',
        downloadUrl: `https://documents.capitalfactory.com/${alexThompsonId}/financial_projections_q1.xlsx`,
        previewUrl: `https://preview.capitalfactory.com/${alexThompsonId}/financial_preview`
      },
      {
        id: generateId('doc'),
        userId: alexThompsonId,
        fileName: 'Product_Demo_Video.mp4',
        fileType: 'product-demo',
        fileSize: '15.2 MB',
        uploadedAt: new Date('2024-12-08'),
        description: 'Live demonstration of our adaptive learning platform and student dashboard',
        tags: ['Product Demo', 'User Experience', 'Platform Features'],
        status: 'uploaded',
        downloadUrl: `https://documents.capitalfactory.com/${alexThompsonId}/product_demo.mp4`,
        previewUrl: `https://preview.capitalfactory.com/${alexThompsonId}/demo_preview`
      },
      {
        id: generateId('doc'),
        userId: alexThompsonId,
        fileName: 'Business_Plan_Executive_Summary.pdf',
        fileType: 'business-plan',
        fileSize: '1.1 MB',
        uploadedAt: new Date('2024-12-05'),
        description: 'Executive summary of business plan including go-to-market strategy and competitive analysis',
        tags: ['Business Plan', 'Strategy', 'Market Entry'],
        status: 'reviewed',
        downloadUrl: `https://documents.capitalfactory.com/${alexThompsonId}/business_plan_summary.pdf`,
        previewUrl: `https://preview.capitalfactory.com/${alexThompsonId}/business_plan_preview`
      }
    ]
    
    this.documents.push(...demoDocuments)
  }

  private generateDocumentTags(docType: MockDocument['fileType']): string[] {
    const tagSets = {
      'pitch-deck': ['Investor Deck', 'Series A', 'Product Overview', 'Funding', 'Growth Metrics'],
      'business-plan': ['Strategy', 'Market Analysis', 'Business Model', 'Revenue Projections', 'Competitive Analysis'],
      'product-demo': ['Product Demo', 'User Experience', 'Feature Walkthrough', 'Technical Demo', 'Platform Overview'],
      'financial-projections': ['Finance', 'Projections', 'Revenue Model', 'Cash Flow', 'Unit Economics'],
      'market-analysis': ['Market Research', 'TAM/SAM/SOM', 'Customer Validation', 'Industry Analysis', 'Competitive Landscape'],
      'technical-spec': ['Technical Architecture', 'System Design', 'API Documentation', 'Security', 'Integration']
    }
    
    const availableTags = tagSets[docType]
    const numTags = faker.number.int({ min: 2, max: 4 })
    return faker.helpers.arrayElements(availableTags, numTags)
  }

  private getFileExtension(fileName: string): string {
    return fileName.split('.').pop() || 'pdf'
  }

  getDocumentsByUser(userId: string): MockDocument[] {
    return this.documents.filter(doc => doc.userId === userId)
  }

  getDocumentById(id: string): MockDocument | null {
    return this.documents.find(doc => doc.id === id) || null
  }

  getAllDocuments(): MockDocument[] {
    return [...this.documents]
  }

  createDocument(document: Omit<MockDocument, 'id' | 'uploadedAt'>): MockDocument {
    const newDocument: MockDocument = {
      ...document,
      id: generateId('doc'),
      uploadedAt: new Date()
    }
    
    this.documents.push(newDocument)
    return newDocument
  }

  updateDocument(id: string, updates: Partial<MockDocument>): MockDocument | null {
    const index = this.documents.findIndex(doc => doc.id === id)
    if (index === -1) return null
    
    this.documents[index] = { ...this.documents[index], ...updates }
    return this.documents[index]
  }

  deleteDocument(id: string): boolean {
    const index = this.documents.findIndex(doc => doc.id === id)
    if (index === -1) return false
    
    this.documents.splice(index, 1)
    return true
  }

  resetDocuments(): void {
    this.documents = []
    this.generateDocuments()
  }
}

// Export singleton instance
export const mockDocuments = MockDocumentGenerator.getInstance()
