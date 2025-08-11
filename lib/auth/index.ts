// Auth helpers and types
export * from './helpers'
export * from './schemas'

// JWT functionality
export * from './jwt'

// RBAC system
export * from './rbac'

// Audit logging
export * from './audit'

// Supabase integration
export * from './supabase'

// Middleware and protection
export * from './middleware'

// Re-export commonly used functions for convenience
export { validateAuth } from './helpers'
export type { User, AuthResult } from './helpers'
export { generateJWT, validateJWT } from './jwt'
export { hasPermission, canAccessResource, Permission, Role } from './rbac'
export { logAuditEvent, AuditAction, AuditResource } from './audit'
export { 
  signInWithSupabase, 
  signUpWithSupabase, 
  signOutWithSupabase,
  refreshAuthToken 
} from './supabase'
export { 
  withAuth, 
  requireAdmin, 
  requireMentor, 
  requireMentee,
  requirePermission,
  protectResource,
  createCorsResponse 
} from './middleware'
