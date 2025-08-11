// API Helper Functions for Mock Data Integration
import { NextRequest, NextResponse } from 'next/server'
import { simulateAPIDelay, shouldSimulateError } from './utils'

export interface MockAPIOptions {
  simulateDelay?: boolean
  simulateErrors?: boolean
  requireAuth?: boolean
  allowedRoles?: string[]
}

export interface MockAPIResponse<T = any> {
  success: boolean
  data?: T
  error?: {
    code: string
    message: string
    details?: Record<string, unknown>
  }
  meta?: {
    pagination?: {
      page: number
      limit: number
      total: number
      totalPages: number
    }
    timestamp: string
    requestId?: string
  }
}

// Standard response wrapper
export function createMockAPIResponse<T>(
  data?: T,
  error?: string,
  meta?: any
): MockAPIResponse<T> {
  return {
    success: !error,
    data: error ? undefined : data,
    error: error ? {
      code: 'MOCK_ERROR',
      message: error
    } : undefined,
    meta: {
      timestamp: new Date().toISOString(),
      requestId: `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      ...meta
    }
  }
}

// Middleware for mock API endpoints
export async function withMockAPI<T>(
  handler: (request: NextRequest) => Promise<T>,
  options: MockAPIOptions = {}
) {
  return async (request: NextRequest): Promise<NextResponse> => {
    const {
      simulateDelay = true,
      simulateErrors = false,
      requireAuth = false,
      allowedRoles = []
    } = options

    try {
      // Simulate API delay
      if (simulateDelay) {
        await simulateAPIDelay()
      }

      // Simulate random errors
      if (simulateErrors && shouldSimulateError()) {
        throw new Error('Simulated API error')
      }

      // Basic auth check if required
      if (requireAuth) {
        const authHeader = request.headers.get('authorization')
        if (!authHeader?.startsWith('Bearer ')) {
          return NextResponse.json(
            createMockAPIResponse(null, 'Authentication required'),
            { status: 401 }
          )
        }

        // Role-based access control
        if (allowedRoles.length > 0) {
          // This would check user role from token
          // For now, assume all authenticated requests are valid
        }
      }

      // Execute the handler
      const result = await handler(request)
      
      return NextResponse.json(createMockAPIResponse(result))

    } catch (error) {
      console.error('Mock API error:', error)
      
      return NextResponse.json(
        createMockAPIResponse(null, error instanceof Error ? error.message : 'Unknown error'),
        { status: 500 }
      )
    }
  }
}

// Pagination helper
export function paginate<T>(
  items: T[],
  page: number = 1,
  limit: number = 10
): {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
} {
  const offset = (page - 1) * limit
  const paginatedItems = items.slice(offset, offset + limit)
  
  return {
    data: paginatedItems,
    pagination: {
      page,
      limit,
      total: items.length,
      totalPages: Math.ceil(items.length / limit)
    }
  }
}

// Search helper
export function searchItems<T>(
  items: T[],
  query: string,
  searchFields: (keyof T)[]
): T[] {
  if (!query) return items
  
  const searchTerm = query.toLowerCase()
  
  return items.filter(item =>
    searchFields.some(field => {
      const value = item[field]
      if (typeof value === 'string') {
        return value.toLowerCase().includes(searchTerm)
      }
      if (Array.isArray(value)) {
        return value.some(v => 
          typeof v === 'string' && v.toLowerCase().includes(searchTerm)
        )
      }
      return false
    })
  )
}

// Filter helper
export function filterItems<T>(
  items: T[],
  filters: Record<string, unknown>
): T[] {
  return items.filter(item => {
    return Object.entries(filters).every(([key, value]) => {
      if (value === undefined || value === null) return true
      
      const itemValue = (item as Record<string, unknown>)[key]
      
      if (Array.isArray(value)) {
        return value.includes(itemValue)
      }
      
      if (typeof value === 'string' && value.includes(',')) {
        const values = value.split(',').map((v: string) => v.trim())
        return values.includes(itemValue as string)
      }
      
      return itemValue === value
    })
  })
}

// Sort helper
export function sortItems<T>(
  items: T[],
  sortBy?: string,
  sortOrder: 'asc' | 'desc' = 'asc'
): T[] {
  if (!sortBy) return items
  
  return [...items].sort((a, b) => {
    const aValue = (a as Record<string, unknown>)[sortBy]
    const bValue = (b as Record<string, unknown>)[sortBy]
    
    if (aValue === bValue) return 0
    
    let comparison = 0
    if (typeof aValue === 'string' && typeof bValue === 'string') {
      comparison = aValue.localeCompare(bValue)
    } else if (typeof aValue === 'number' && typeof bValue === 'number') {
      if (aValue > bValue) comparison = 1
      if (aValue < bValue) comparison = -1
    } else {
      // Fallback to string comparison
      const aStr = String(aValue)
      const bStr = String(bValue)
      comparison = aStr.localeCompare(bStr)
    }
    
    return sortOrder === 'desc' ? -comparison : comparison
  })
}

// Query parameter parser
export function parseQueryParams(url: string): Record<string, string> {
  const searchParams = new URL(url).searchParams
  const params: Record<string, string> = {}
  
  searchParams.forEach((value, key) => {
    params[key] = value
  })
  
  return params
}

// Mock API endpoint creator
export function createMockEndpoint<T>(
  getData: (params: Record<string, string>) => Promise<T> | T,
  options: MockAPIOptions = {}
) {
  return withMockAPI(async (request: NextRequest) => {
    const params = parseQueryParams(request.url)
    return await getData(params)
  }, options)
}

// Response timing simulation
export function simulateNetworkConditions(condition: 'fast' | 'slow' | 'unstable' = 'fast'): Promise<void> {
  const delays = {
    fast: () => Math.random() * 100 + 50, // 50-150ms
    slow: () => Math.random() * 1000 + 500, // 500-1500ms
    unstable: () => Math.random() < 0.1 ? Math.random() * 3000 + 1000 : Math.random() * 200 + 50 // 10% chance of 1-4s delay
  }
  
  const delay = delays[condition]()
  return new Promise(resolve => setTimeout(resolve, delay))
}

// Error simulation
export function simulateAPIError(errorRate: number = 0.05): void {
  if (Math.random() < errorRate) {
    const errors = [
      'Network timeout',
      'Internal server error',
      'Rate limit exceeded',
      'Service unavailable',
      'Database connection failed'
    ]
    
    throw new Error(errors[Math.floor(Math.random() * errors.length)])
  }
}

// Request validation helper
export function validateRequest(
  body: any,
  requiredFields: string[]
): string | null {
  for (const field of requiredFields) {
    if (!body[field]) {
      return `Missing required field: ${field}`
    }
  }
  return null
}

// Mock webhook simulation
export function simulateWebhook(
  event: string,
  data: any,
  delay: number = 1000
): Promise<void> {
  return new Promise(resolve => {
    setTimeout(() => {
      console.log(`🔔 Mock webhook: ${event}`, data)
      resolve()
    }, delay)
  })
}

const apiHelpers = {
  createMockAPIResponse,
  withMockAPI,
  paginate,
  searchItems,
  filterItems,
  sortItems,
  parseQueryParams,
  createMockEndpoint,
  simulateNetworkConditions,
  simulateAPIError,
  validateRequest,
  simulateWebhook
}

export default apiHelpers
