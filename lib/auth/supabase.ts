import { createClient } from '@supabase/supabase-js'
import { User } from './helpers'
import { generateJWT, validateJWT } from './jwt'
import { logAuthEvent, AuditAction } from './audit'

// Supabase configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

// Initialize Supabase client (only in production)
let supabase: ReturnType<typeof createClient> | null = null
if (supabaseUrl && supabaseAnonKey && process.env.NODE_ENV === 'production') {
  supabase = createClient(supabaseUrl, supabaseAnonKey)
}

export interface SupabaseUser {
  id: string
  email: string
  email_confirmed_at?: string
  created_at: string
  updated_at: string
  user_metadata: {
    firstName?: string
    lastName?: string
    role?: 'mentor' | 'mentee' | 'admin'
  }
}

export interface AuthResult {
  user: User | null
  token?: string
  refreshToken?: string
  error?: string
}

/**
 * Sign up a new user with Supabase Auth
 */
export async function signUpWithSupabase(
  email: string,
  password: string,
  userData: {
    firstName: string
    lastName: string
    role: 'mentor' | 'mentee' | 'admin'
  }
): Promise<AuthResult> {
  // In development or when Supabase is not configured, use mock auth
  if (!supabase || process.env.USE_MOCK_DATA === 'true') {
    // Generate mock user for development
    const mockUser: User = {
      id: `user_${Date.now()}_${Math.random().toString(36).substring(2)}`,
      email,
      role: userData.role,
      firstName: userData.firstName,
      lastName: userData.lastName,
    }

    const token = generateJWT(mockUser)
    
    await logAuthEvent(
      mockUser,
      AuditAction.USER_CREATE,
      true,
      { email, role: userData.role },
      undefined,
      undefined,
      undefined
    )

    return {
      user: mockUser,
      token,
    }
  }

  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          firstName: userData.firstName,
          lastName: userData.lastName,
          role: userData.role,
        },
      },
    })

    if (error) {
      await logAuthEvent(
        null,
        AuditAction.USER_CREATE,
        false,
        { email, role: userData.role },
        undefined,
        undefined,
        undefined,
        error.message
      )

      return {
        user: null,
        error: error.message,
      }
    }

    if (!data.user) {
      return {
        user: null,
        error: 'Failed to create user',
      }
    }

    const user = supabaseUserToUser(data.user as SupabaseUser)
    const token = generateJWT(user)

    await logAuthEvent(
      user,
      AuditAction.USER_CREATE,
      true,
      { email, role: userData.role }
    )

    return {
      user,
      token,
      refreshToken: data.session?.refresh_token,
    }
  } catch (error) {
    await logAuthEvent(
      null,
      AuditAction.USER_CREATE,
      false,
      { email, role: userData.role },
      undefined,
      undefined,
      undefined,
      error instanceof Error ? error.message : 'Unknown error'
    )

    return {
      user: null,
      error: error instanceof Error ? error.message : 'Failed to create user',
    }
  }
}

/**
 * Sign in a user with Supabase Auth
 */
export async function signInWithSupabase(
  email: string,
  password: string,
  ipAddress?: string,
  userAgent?: string,
  requestId?: string
): Promise<AuthResult> {
  // In development or when Supabase is not configured, use mock auth
  if (!supabase || process.env.USE_MOCK_DATA === 'true') {
    // For development, simulate authentication with mock users
    const { mockUsers } = await import('../mocks/users')
    const mockUser = mockUsers.getUserByEmail(email)

    if (!mockUser || mockUser.status !== 'active') {
      await logAuthEvent(
        null,
        AuditAction.LOGIN_FAILED,
        false,
        { email, reason: 'User not found or inactive' },
        ipAddress,
        userAgent,
        requestId,
        'Invalid credentials'
      )

      return {
        user: null,
        error: 'Invalid credentials',
      }
    }

    const user: User = {
      id: mockUser.id,
      email: mockUser.email,
      role: mockUser.role,
      firstName: mockUser.firstName,
      lastName: mockUser.lastName,
    }

    const token = generateJWT(user)

    await logAuthEvent(
      user,
      AuditAction.LOGIN,
      true,
      { email, method: 'mock' },
      ipAddress,
      userAgent,
      requestId
    )

    return {
      user,
      token,
    }
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      await logAuthEvent(
        null,
        AuditAction.LOGIN_FAILED,
        false,
        { email, reason: error.message },
        ipAddress,
        userAgent,
        requestId,
        error.message
      )

      return {
        user: null,
        error: error.message,
      }
    }

    if (!data.user) {
      await logAuthEvent(
        null,
        AuditAction.LOGIN_FAILED,
        false,
        { email, reason: 'No user returned' },
        ipAddress,
        userAgent,
        requestId,
        'Authentication failed'
      )

      return {
        user: null,
        error: 'Authentication failed',
      }
    }

    const user = supabaseUserToUser(data.user as SupabaseUser)
    const token = generateJWT(user)

    await logAuthEvent(
      user,
      AuditAction.LOGIN,
      true,
      { email, method: 'supabase' },
      ipAddress,
      userAgent,
      requestId
    )

    return {
      user,
      token,
      refreshToken: data.session?.refresh_token,
    }
  } catch (error) {
    await logAuthEvent(
      null,
      AuditAction.LOGIN_FAILED,
      false,
      { email, reason: 'System error' },
      ipAddress,
      userAgent,
      requestId,
      error instanceof Error ? error.message : 'Unknown error'
    )

    return {
      user: null,
      error: error instanceof Error ? error.message : 'Authentication failed',
    }
  }
}

/**
 * Sign out a user
 */
export async function signOutWithSupabase(
  user: User,
  ipAddress?: string,
  userAgent?: string,
  requestId?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    if (supabase && process.env.USE_MOCK_DATA !== 'true') {
      const { error } = await supabase.auth.signOut()
      if (error) {
        await logAuthEvent(
          user,
          AuditAction.LOGOUT,
          false,
          { method: 'supabase' },
          ipAddress,
          userAgent,
          requestId,
          error.message
        )

        return {
          success: false,
          error: error.message,
        }
      }
    }

    await logAuthEvent(
      user,
      AuditAction.LOGOUT,
      true,
      { method: supabase ? 'supabase' : 'mock' },
      ipAddress,
      userAgent,
      requestId
    )

    return { success: true }
  } catch (error) {
    await logAuthEvent(
      user,
      AuditAction.LOGOUT,
      false,
      { method: 'supabase' },
      ipAddress,
      userAgent,
      requestId,
      error instanceof Error ? error.message : 'Unknown error'
    )

    return {
      success: false,
      error: error instanceof Error ? error.message : 'Sign out failed',
    }
  }
}

/**
 * Refresh authentication token
 */
export async function refreshAuthToken(
  refreshToken: string,
  ipAddress?: string,
  userAgent?: string,
  requestId?: string
): Promise<AuthResult> {
  // In development, validate the current token and generate a new one
  if (!supabase || process.env.USE_MOCK_DATA === 'true') {
    const tokenValidation = validateJWT(refreshToken)
    
    if (!tokenValidation.valid || !tokenValidation.payload) {
      return {
        user: null,
        error: 'Invalid refresh token',
      }
    }

    const user: User = {
      id: tokenValidation.payload.userId,
      email: tokenValidation.payload.email,
      role: tokenValidation.payload.role,
      firstName: tokenValidation.payload.firstName,
      lastName: tokenValidation.payload.lastName,
    }

    const newToken = generateJWT(user)

    await logAuthEvent(
      user,
      AuditAction.TOKEN_REFRESH,
      true,
      { method: 'mock' },
      ipAddress,
      userAgent,
      requestId
    )

    return {
      user,
      token: newToken,
    }
  }

  try {
    const { data, error } = await supabase.auth.refreshSession({
      refresh_token: refreshToken,
    })

    if (error) {
      await logAuthEvent(
        null,
        AuditAction.TOKEN_REFRESH,
        false,
        { reason: error.message },
        ipAddress,
        userAgent,
        requestId,
        error.message
      )

      return {
        user: null,
        error: error.message,
      }
    }

    if (!data.user) {
      return {
        user: null,
        error: 'Failed to refresh token',
      }
    }

    const user = supabaseUserToUser(data.user as SupabaseUser)
    const token = generateJWT(user)

    await logAuthEvent(
      user,
      AuditAction.TOKEN_REFRESH,
      true,
      { method: 'supabase' },
      ipAddress,
      userAgent,
      requestId
    )

    return {
      user,
      token,
      refreshToken: data.session?.refresh_token,
    }
  } catch (error) {
    await logAuthEvent(
      null,
      AuditAction.TOKEN_REFRESH,
      false,
      { reason: 'System error' },
      ipAddress,
      userAgent,
      requestId,
      error instanceof Error ? error.message : 'Unknown error'
    )

    return {
      user: null,
      error: error instanceof Error ? error.message : 'Token refresh failed',
    }
  }
}

/**
 * Get user by ID from Supabase
 */
export async function getUserById(userId: string): Promise<User | null> {
  // In development, use mock data
  if (!supabase || process.env.USE_MOCK_DATA === 'true') {
    const { mockUsers } = await import('../mocks/users')
    const mockUser = mockUsers.getUserById(userId)
    
    if (!mockUser) return null

    return {
      id: mockUser.id,
      email: mockUser.email,
      role: mockUser.role,
      firstName: mockUser.firstName,
      lastName: mockUser.lastName,
    }
  }

  try {
    const { data, error } = await supabase.auth.admin.getUserById(userId)

    if (error || !data.user) {
      return null
    }

    return supabaseUserToUser(data.user as SupabaseUser)
  } catch (error) {
    console.error('Error fetching user by ID:', error)
    return null
  }
}

/**
 * Update user metadata in Supabase
 */
export async function updateUserMetadata(
  userId: string,
  metadata: Partial<{
    firstName: string
    lastName: string
    role: 'mentor' | 'mentee' | 'admin'
  }>
): Promise<{ success: boolean; error?: string }> {
  // In development, just return success
  if (!supabase || process.env.USE_MOCK_DATA === 'true') {
    return { success: true }
  }

  try {
    const { error } = await supabase.auth.admin.updateUserById(userId, {
      user_metadata: metadata,
    })

    if (error) {
      return {
        success: false,
        error: error.message,
      }
    }

    return { success: true }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Update failed',
    }
  }
}

/**
 * Convert Supabase user to our User interface
 */
function supabaseUserToUser(supabaseUser: SupabaseUser): User {
  return {
    id: supabaseUser.id,
    email: supabaseUser.email,
    role: supabaseUser.user_metadata.role || 'mentee',
    firstName: supabaseUser.user_metadata.firstName || '',
    lastName: supabaseUser.user_metadata.lastName || '',
  }
}

/**
 * Check if Supabase is configured and available
 */
export function isSupabaseConfigured(): boolean {
  return !!(supabaseUrl && supabaseAnonKey && supabase)
}

/**
 * Get Supabase client (for direct database operations)
 */
export function getSupabaseClient() {
  return supabase
}
