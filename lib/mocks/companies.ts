// Mock Company and Industry Data
import { faker } from '@faker-js/faker'
import { generateId, getRandomElement, getRandomElements, TAXONOMIES } from './utils'

export interface MockIndustryData {
  id: string
  name: string
  description: string
  marketSize: number // in billions USD
  growthRate: number // annual percentage
  topCompanies: string[]
  keyTrends: string[]
  challenges: string[]
  opportunities: string[]
}

export interface MockMarketData {
  industry: string
  totalAddressableMarket: number
  serviceableAddressableMarket: number
  serviceableObtainableMarket: number
  competitorAnalysis: Array<{
    company: string
    marketShare: number
    strengths: string[]
    weaknesses: string[]
  }>
  marketTrends: string[]
  regulatoryFactors: string[]
}

export interface MockTechnologyStack {
  id: string
  name: string
  category: 'frontend' | 'backend' | 'database' | 'infrastructure' | 'analytics' | 'security'
  description: string
  popularity: number // 1-100
  learningCurve: 'beginner' | 'intermediate' | 'advanced'
  averageSalary: number
  jobDemand: number // 1-100
  relatedTechnologies: string[]
  companies: string[] // Companies that use this technology
}

class MockCompanyDataGenerator {
  private static instance: MockCompanyDataGenerator
  private industryData: Map<string, MockIndustryData> = new Map()
  private marketData: Map<string, MockMarketData> = new Map()
  private technologyStacks: Map<string, MockTechnologyStack> = new Map()

  static getInstance(): MockCompanyDataGenerator {
    if (!MockCompanyDataGenerator.instance) {
      MockCompanyDataGenerator.instance = new MockCompanyDataGenerator()
      MockCompanyDataGenerator.instance.generateCompanyData()
    }
    return MockCompanyDataGenerator.instance
  }

  private generateIndustryData(): void {
    TAXONOMIES.industries.forEach(industry => {
      const industryData: MockIndustryData = {
        id: generateId('industry'),
        name: industry,
        description: this.getIndustryDescription(industry),
        marketSize: faker.number.float({ min: 5, max: 500, fractionDigits: 1 }),
        growthRate: faker.number.float({ min: -0.02, max: 0.25, fractionDigits: 3 }),
        topCompanies: this.getTopCompaniesForIndustry(industry),
        keyTrends: this.getIndustryTrends(industry),
        challenges: this.getIndustryChallenges(industry),
        opportunities: this.getIndustryOpportunities(industry)
      }
      
      this.industryData.set(industry, industryData)
    })
  }

  private generateMarketData(): void {
    TAXONOMIES.industries.forEach(industry => {
      const tam = faker.number.float({ min: 10, max: 1000, fractionDigits: 1 })
      const sam = tam * faker.number.float({ min: 0.1, max: 0.4, fractionDigits: 2 })
      const som = sam * faker.number.float({ min: 0.01, max: 0.1, fractionDigits: 3 })

      const competitorCount = faker.number.int({ min: 3, max: 8 })
      const competitors = []
      
      for (let i = 0; i < competitorCount; i++) {
        competitors.push({
          company: faker.company.name(),
          marketShare: faker.number.float({ min: 0.05, max: 0.35, fractionDigits: 2 }),
          strengths: getRandomElements([
            'Strong brand recognition', 'Extensive distribution network', 'Low cost structure',
            'Innovation capabilities', 'Customer loyalty', 'Financial resources',
            'Operational efficiency', 'Strategic partnerships'
          ], faker.number.int({ min: 2, max: 4 })),
          weaknesses: getRandomElements([
            'High operational costs', 'Limited market presence', 'Aging technology',
            'Regulatory challenges', 'Talent acquisition', 'Customer concentration',
            'Supply chain dependencies', 'Competitive pressure'
          ], faker.number.int({ min: 1, max: 3 }))
        })
      }

      const marketData: MockMarketData = {
        industry,
        totalAddressableMarket: tam,
        serviceableAddressableMarket: sam,
        serviceableObtainableMarket: som,
        competitorAnalysis: competitors,
        marketTrends: this.getMarketTrends(industry),
        regulatoryFactors: this.getRegulatoryFactors(industry)
      }
      
      this.marketData.set(industry, marketData)
    })
  }

  private generateTechnologyStacks(): void {
    const techCategories = {
      frontend: ['React', 'Vue.js', 'Angular', 'Svelte', 'Next.js', 'Nuxt.js'],
      backend: ['Node.js', 'Python', 'Java', 'Go', 'Ruby', 'PHP', 'C#'],
      database: ['PostgreSQL', 'MongoDB', 'MySQL', 'Redis', 'DynamoDB', 'Firebase'],
      infrastructure: ['AWS', 'Azure', 'Google Cloud', 'Docker', 'Kubernetes', 'Terraform'],
      analytics: ['Google Analytics', 'Mixpanel', 'Amplitude', 'Segment', 'Snowflake'],
      security: ['Auth0', 'Okta', 'HashiCorp Vault', 'AWS IAM', 'Cloudflare']
    }

    Object.entries(techCategories).forEach(([category, technologies]) => {
      technologies.forEach(tech => {
        const techStack: MockTechnologyStack = {
          id: generateId('tech'),
          name: tech,
          category: category as 'analytics' | 'security' | 'frontend' | 'backend' | 'database' | 'infrastructure',
          description: this.getTechnologyDescription(tech),
          popularity: faker.number.int({ min: 20, max: 95 }),
          learningCurve: getRandomElement(['beginner', 'intermediate', 'advanced']),
          averageSalary: faker.number.int({ min: 70000, max: 180000 }),
          jobDemand: faker.number.int({ min: 30, max: 95 }),
          relatedTechnologies: getRandomElements(
            technologies.filter(t => t !== tech), 
            faker.number.int({ min: 2, max: 4 })
          ),
          companies: Array.from({ length: faker.number.int({ min: 5, max: 15 }) }, () => faker.company.name())
        }
        
        this.technologyStacks.set(tech, techStack)
      })
    })
  }

  private getIndustryDescription(industry: string): string {
    const descriptions: Record<string, string> = {
      'Artificial Intelligence': 'Development of computer systems capable of performing tasks that typically require human intelligence.',
      'SaaS': 'Software as a Service - cloud-based software delivery model where applications are hosted by a service provider.',
      'Healthcare': 'Medical services, pharmaceuticals, medical devices, and health technology solutions.',
      'Financial Services': 'Banking, investment, insurance, and financial technology services.',
      'E-commerce': 'Electronic commerce platforms and online retail solutions.',
      'Education': 'Educational technology, online learning platforms, and academic services.',
      'Cybersecurity': 'Protection of computer systems, networks, and data from digital attacks.'
    }
    
    return descriptions[industry] || faker.lorem.paragraph()
  }

  private getTopCompaniesForIndustry(industry: string): string[] {
    const companyMappings: Record<string, string[]> = {
      'Artificial Intelligence': ['OpenAI', 'Google', 'Microsoft', 'NVIDIA', 'Meta'],
      'SaaS': ['Salesforce', 'Microsoft', 'Adobe', 'ServiceNow', 'Workday'],
      'Healthcare': ['Johnson & Johnson', 'Pfizer', 'UnitedHealth', 'Anthem', 'CVS Health'],
      'Financial Services': ['JPMorgan Chase', 'Bank of America', 'Wells Fargo', 'Goldman Sachs', 'Morgan Stanley'],
      'E-commerce': ['Amazon', 'Shopify', 'eBay', 'Etsy', 'Wayfair'],
      'Education': ['Coursera', 'Udemy', 'Khan Academy', 'Duolingo', 'Chegg'],
      'Cybersecurity': ['CrowdStrike', 'Palo Alto Networks', 'Fortinet', 'Check Point', 'Zscaler']
    }
    
    return companyMappings[industry] || Array.from({ length: 5 }, () => faker.company.name())
  }

  private getIndustryTrends(industry: string): string[] {
    const trendMappings: Record<string, string[]> = {
      'Artificial Intelligence': ['Generative AI adoption', 'Edge AI computing', 'AI regulation development'],
      'SaaS': ['AI integration', 'Vertical SaaS growth', 'API-first architecture'],
      'Healthcare': ['Telemedicine expansion', 'AI diagnostics', 'Personalized medicine'],
      'Financial Services': ['Digital banking', 'Cryptocurrency adoption', 'RegTech solutions'],
      'E-commerce': ['Social commerce', 'AR/VR shopping', 'Sustainable packaging'],
      'Education': ['Remote learning', 'Microlearning', 'AI tutoring'],
      'Cybersecurity': ['Zero trust architecture', 'Cloud security', 'AI threat detection']
    }
    
    return trendMappings[industry] || [
      'Digital transformation',
      'Remote work adoption',
      'Sustainability focus'
    ]
  }

  private getIndustryChallenges(industry: string): string[] {
    return [
      'Regulatory compliance',
      'Talent acquisition',
      'Market competition',
      'Technology adoption',
      'Customer retention'
    ]
  }

  private getIndustryOpportunities(industry: string): string[] {
    return [
      'Market expansion',
      'Technology innovation',
      'Strategic partnerships',
      'Customer base growth',
      'Operational efficiency'
    ]
  }

  private getMarketTrends(industry: string): string[] {
    return [
      'Digital adoption acceleration',
      'Sustainability requirements',
      'Customer experience focus',
      'Data-driven decision making',
      'Automation implementation'
    ]
  }

  private getRegulatoryFactors(industry: string): string[] {
    const factorMappings: Record<string, string[]> = {
      'Healthcare': ['HIPAA compliance', 'FDA regulations', 'Medical device standards'],
      'Financial Services': ['SOX compliance', 'PCI DSS', 'Banking regulations'],
      'Education': ['FERPA compliance', 'COPPA requirements', 'Accessibility standards'],
      'Cybersecurity': ['GDPR compliance', 'SOC 2 certification', 'Industry-specific regulations']
    }
    
    return factorMappings[industry] || [
      'General data protection',
      'Industry standards',
      'Consumer protection laws'
    ]
  }

  private getTechnologyDescription(tech: string): string {
    const descriptions: Record<string, string> = {
      'React': 'A JavaScript library for building user interfaces with component-based architecture.',
      'Node.js': 'JavaScript runtime built on Chrome\'s V8 engine for server-side development.',
      'PostgreSQL': 'Open-source relational database management system with advanced features.',
      'AWS': 'Amazon Web Services - comprehensive cloud computing platform.',
      'Docker': 'Platform for developing, shipping, and running applications in containers.'
    }
    
    return descriptions[tech] || `Professional ${tech} technology solution for modern applications.`
  }

  private generateCompanyData(): void {
    this.generateIndustryData()
    this.generateMarketData()
    this.generateTechnologyStacks()
  }

  getIndustryData(industry: string): MockIndustryData | null {
    return this.industryData.get(industry) || null
  }

  getMarketData(industry: string): MockMarketData | null {
    return this.marketData.get(industry) || null
  }

  getTechnologyStack(technology: string): MockTechnologyStack | null {
    return this.technologyStacks.get(technology) || null
  }

  getAllIndustries(): MockIndustryData[] {
    return Array.from(this.industryData.values())
  }

  getAllMarketData(): MockMarketData[] {
    return Array.from(this.marketData.values())
  }

  getAllTechnologyStacks(): MockTechnologyStack[] {
    return Array.from(this.technologyStacks.values())
  }

  getTechnologiesByCategory(category: string): MockTechnologyStack[] {
    return Array.from(this.technologyStacks.values())
      .filter(tech => tech.category === category)
  }

  searchTechnologies(query: string): MockTechnologyStack[] {
    const searchTerm = query.toLowerCase()
    return Array.from(this.technologyStacks.values())
      .filter(tech => 
        tech.name.toLowerCase().includes(searchTerm) ||
        tech.description.toLowerCase().includes(searchTerm)
      )
  }

  resetCompanyData(): void {
    this.industryData.clear()
    this.marketData.clear()
    this.technologyStacks.clear()
    this.generateCompanyData()
  }
}

// Export singleton instance
export const mockCompanies = MockCompanyDataGenerator.getInstance()
