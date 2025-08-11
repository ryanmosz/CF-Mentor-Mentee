import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '../types/database'

const supabaseUrl = process.env.SUPABASE_URL!
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY!
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!
const isMockMode = process.env.MOCK_MODE === 'true'

// Create Supabase client for client-side usage
export const supabase: SupabaseClient<Database> = createClient(
  supabaseUrl,
  supabaseAnonKey,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  }
)

// Create Supabase client with service role for server-side admin operations
export const supabaseAdmin: SupabaseClient<Database> = createClient(
  supabaseUrl,
  supabaseServiceRoleKey,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
)

// Mock client wrapper for development
class MockSupabaseClient {
  private mockData: Map<string, Record<string, unknown>[]> = new Map()
  
  constructor() {
    // Initialize with mock data
    this.initializeMockData()
  }

  private initializeMockData() {
    // Mock users data
    this.mockData.set('users', [
      {
        id: '550e8400-e29b-41d4-a716-446655440001',
        email: 'sarah.chen@techstartup.com',
        name: 'Sarah Chen',
        role: 'mentor',
        created_at: new Date().toISOString(),
      },
      {
        id: '550e8400-e29b-41d4-a716-446655440002',
        email: 'mike.rodriguez@growth.com',
        name: 'Mike Rodriguez',
        role: 'mentor',
        created_at: new Date().toISOString(),
      },
      {
        id: '550e8400-e29b-41d4-a716-446655440003',
        email: 'jennifer.kim@finance.com',
        name: 'Jennifer Kim',
        role: 'mentor',
        created_at: new Date().toISOString(),
      },
      {
        id: '550e8400-e29b-41d4-a716-446655440004',
        email: 'alex.thompson@edutech.com',
        name: 'Alex Thompson',
        role: 'mentee',
        created_at: new Date().toISOString(),
      },
    ])

    // Add other mock tables as needed
    this.mockData.set('profiles', [])
    this.mockData.set('bookings', [])
    this.mockData.set('matches', [])
  }

  from(table: string) {
    return {
      select: (_fields?: string) => ({
        data: this.mockData.get(table) || [],
        error: null,
      }),
      insert: (data: Record<string, unknown>) => ({
        data: Array.isArray(data) ? data : [data],
        error: null,
      }),
      update: (data: Record<string, unknown>) => ({
        data: [data],
        error: null,
      }),
      delete: () => ({
        data: [],
        error: null,
      }),
      eq: (field: string, value: unknown) => ({
        data: (this.mockData.get(table) || []).filter(item => item[field] === value),
        error: null,
      }),
    }
  }

  auth = {
    getUser: () => ({
      data: { user: null },
      error: null,
    }),
    signInWithPassword: (credentials: { email: string; password: string }) => ({
      data: { user: { id: '1', email: credentials.email }, session: null },
      error: null,
    }),
    signUp: (credentials: { email: string; password: string }) => ({
      data: { user: { id: '1', email: credentials.email }, session: null },
      error: null,
    }),
    signOut: () => ({
      error: null,
    }),
  }

  storage = {
    from: (_bucket: string) => ({
      upload: (_path: string, _file: File) => ({
        data: { path: `mock-uploads/${_path}` },
        error: null,
      }),
      download: (_path: string) => ({
        data: new Blob(['mock file content']),
        error: null,
      }),
      remove: (paths: string[]) => ({
        data: paths,
        error: null,
      }),
    }),
  }
}

// Export the appropriate client based on mode
export const getSupabaseClient = (): SupabaseClient<Database> | MockSupabaseClient => {
  if (isMockMode) {
    return new MockSupabaseClient() as unknown as SupabaseClient<Database>
  }
  return supabase
}

export const getSupabaseAdminClient = (): SupabaseClient<Database> | MockSupabaseClient => {
  if (isMockMode) {
    return new MockSupabaseClient() as unknown as SupabaseClient<Database>
  }
  return supabaseAdmin
}

// Helper function to check if we're in mock mode
export const isInMockMode = () => isMockMode

// Re-export types for convenience
export type { Database } from '../types/database'
