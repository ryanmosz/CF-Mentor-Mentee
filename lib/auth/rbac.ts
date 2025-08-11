import { User } from './helpers'

// Define roles and their hierarchy
export enum Role {
  ADMIN = 'admin',
  MENTOR = 'mentor',
  MENTEE = 'mentee',
}

// Define permissions
export enum Permission {
  // User management
  READ_USER = 'read:user',
  WRITE_USER = 'write:user',
  DELETE_USER = 'delete:user',
  
  // Profile management
  READ_PROFILE = 'read:profile',
  WRITE_PROFILE = 'write:profile',
  READ_ALL_PROFILES = 'read:all_profiles',
  
  // Matching system
  CREATE_MATCH = 'create:match',
  ACCEPT_MATCH = 'accept:match',
  DECLINE_MATCH = 'decline:match',
  READ_MATCHES = 'read:matches',
  
  // Booking system
  CREATE_BOOKING = 'create:booking',
  CANCEL_BOOKING = 'cancel:booking',
  READ_BOOKING = 'read:booking',
  READ_ALL_BOOKINGS = 'read:all_bookings',
  
  // Availability
  MANAGE_AVAILABILITY = 'manage:availability',
  READ_AVAILABILITY = 'read:availability',
  
  // Reputation system
  READ_REPUTATION = 'read:reputation',
  WRITE_REPUTATION = 'write:reputation',
  READ_ALL_REPUTATION = 'read:all_reputation',
  
  // Admin operations
  READ_ANALYTICS = 'read:analytics',
  MANAGE_USERS = 'manage:users',
  SYSTEM_CONFIG = 'system:config',
  AUDIT_LOGS = 'read:audit_logs',
  
  // Content moderation
  MODERATE_CONTENT = 'moderate:content',
  
  // Notifications
  SEND_NOTIFICATIONS = 'send:notifications',
}

// Role-based permissions mapping
export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  [Role.ADMIN]: [
    // All permissions for admin
    Permission.READ_USER,
    Permission.WRITE_USER,
    Permission.DELETE_USER,
    Permission.READ_PROFILE,
    Permission.WRITE_PROFILE,
    Permission.READ_ALL_PROFILES,
    Permission.CREATE_MATCH,
    Permission.ACCEPT_MATCH,
    Permission.DECLINE_MATCH,
    Permission.READ_MATCHES,
    Permission.CREATE_BOOKING,
    Permission.CANCEL_BOOKING,
    Permission.READ_BOOKING,
    Permission.READ_ALL_BOOKINGS,
    Permission.MANAGE_AVAILABILITY,
    Permission.READ_AVAILABILITY,
    Permission.READ_REPUTATION,
    Permission.WRITE_REPUTATION,
    Permission.READ_ALL_REPUTATION,
    Permission.READ_ANALYTICS,
    Permission.MANAGE_USERS,
    Permission.SYSTEM_CONFIG,
    Permission.AUDIT_LOGS,
    Permission.MODERATE_CONTENT,
    Permission.SEND_NOTIFICATIONS,
  ],
  
  [Role.MENTOR]: [
    // Mentor permissions
    Permission.READ_USER,
    Permission.WRITE_USER, // Own profile only
    Permission.READ_PROFILE,
    Permission.WRITE_PROFILE, // Own profile only
    Permission.READ_ALL_PROFILES, // Can view mentee profiles
    Permission.ACCEPT_MATCH,
    Permission.DECLINE_MATCH,
    Permission.READ_MATCHES,
    Permission.CREATE_BOOKING,
    Permission.CANCEL_BOOKING,
    Permission.READ_BOOKING,
    Permission.MANAGE_AVAILABILITY,
    Permission.READ_AVAILABILITY,
    Permission.READ_REPUTATION,
    Permission.WRITE_REPUTATION, // Can rate mentees
  ],
  
  [Role.MENTEE]: [
    // Mentee permissions
    Permission.READ_USER,
    Permission.WRITE_USER, // Own profile only
    Permission.READ_PROFILE,
    Permission.WRITE_PROFILE, // Own profile only
    Permission.READ_ALL_PROFILES, // Can view mentor profiles
    Permission.CREATE_MATCH,
    Permission.ACCEPT_MATCH,
    Permission.DECLINE_MATCH,
    Permission.READ_MATCHES,
    Permission.CREATE_BOOKING,
    Permission.CANCEL_BOOKING,
    Permission.READ_BOOKING,
    Permission.READ_AVAILABILITY,
    Permission.READ_REPUTATION,
    Permission.WRITE_REPUTATION, // Can rate mentors
  ],
}

// Resource-based access control interface
export interface ResourceAccess {
  userId: string
  resource: string
  resourceId?: string
  action: string
}

/**
 * Check if a user has a specific permission
 */
export function hasPermission(user: User, permission: Permission): boolean {
  const userRole = user.role as Role
  const rolePermissions = ROLE_PERMISSIONS[userRole] || []
  return rolePermissions.includes(permission)
}

/**
 * Check if a user can access a specific resource
 */
export function canAccessResource(user: User, access: ResourceAccess): boolean {
  const { userId: _userId, resource, resourceId, action } = access
  
  // Users can always access their own resources
  if (resourceId === user.id) {
    return true
  }
  
  // Admin can access everything
  if (user.role === Role.ADMIN) {
    return true
  }
  
  // Resource-specific access control
  switch (resource) {
    case 'profile':
      if (action === 'read') {
        return hasPermission(user, Permission.READ_ALL_PROFILES)
      }
      if (action === 'write') {
        return resourceId === user.id && hasPermission(user, Permission.WRITE_PROFILE)
      }
      break
      
    case 'booking':
      if (action === 'read') {
        // Users can read their own bookings, admin can read all
        return resourceId === user.id || hasPermission(user, Permission.READ_ALL_BOOKINGS)
      }
      if (action === 'create' || action === 'cancel') {
        return hasPermission(user, Permission.CREATE_BOOKING) || hasPermission(user, Permission.CANCEL_BOOKING)
      }
      break
      
    case 'match':
      if (action === 'create') {
        return user.role === Role.MENTEE && hasPermission(user, Permission.CREATE_MATCH)
      }
      if (action === 'accept' || action === 'decline') {
        return hasPermission(user, Permission.ACCEPT_MATCH) || hasPermission(user, Permission.DECLINE_MATCH)
      }
      break
      
    case 'availability':
      if (action === 'read') {
        return hasPermission(user, Permission.READ_AVAILABILITY)
      }
      if (action === 'write') {
        return resourceId === user.id && hasPermission(user, Permission.MANAGE_AVAILABILITY)
      }
      break
      
    case 'analytics':
      return hasPermission(user, Permission.READ_ANALYTICS)
      
    case 'users':
      return hasPermission(user, Permission.MANAGE_USERS)
      
    default:
      return false
  }
  
  return false
}

/**
 * Filter resources based on user permissions
 */
export function filterResourcesByPermission<T extends { id: string; userId?: string }>(
  user: User,
  resources: T[],
  permission: Permission
): T[] {
  if (!hasPermission(user, permission)) {
    // If user doesn't have global permission, only return their own resources
    return resources.filter(resource => resource.userId === user.id)
  }
  
  // Admin or users with global permission can see all
  if (user.role === Role.ADMIN) {
    return resources
  }
  
  // Role-specific filtering
  switch (user.role) {
    case Role.MENTOR:
      // Mentors can see mentee profiles and their own data
      return resources.filter(resource => 
        resource.userId === user.id || 
        (resource as { role?: Role }).role === Role.MENTEE
      )
      
    case Role.MENTEE:
      // Mentees can see mentor profiles and their own data
      return resources.filter(resource => 
        resource.userId === user.id || 
        (resource as { role?: Role }).role === Role.MENTOR
      )
      
    default:
      return resources.filter(resource => resource.userId === user.id)
  }
}

/**
 * Get all permissions for a user role
 */
export function getUserPermissions(user: User): Permission[] {
  const userRole = user.role as Role
  return ROLE_PERMISSIONS[userRole] || []
}

/**
 * Check if a user can perform an action on another user
 */
export function canActOnUser(actor: User, targetUserId: string, action: string): boolean {
  // Users can always act on themselves
  if (actor.id === targetUserId) {
    return true
  }
  
  // Admin can act on anyone
  if (actor.role === Role.ADMIN) {
    return true
  }
  
  // Action-specific rules
  switch (action) {
    case 'view_profile':
      return hasPermission(actor, Permission.READ_ALL_PROFILES)
      
    case 'book_meeting':
      // Mentees can book with mentors, mentors can book with mentees
      return actor.role !== targetUserId // Different roles can book with each other
      
    case 'rate':
      return hasPermission(actor, Permission.WRITE_REPUTATION)
      
    default:
      return false
  }
}

/**
 * Validate role hierarchy (for role changes)
 */
export function canChangeRole(actor: User, _targetRole: Role): boolean {
  // Only admin can change roles
  if (actor.role !== Role.ADMIN) {
    return false
  }
  
  // Admin can assign any role
  return true
}

/**
 * Get role hierarchy level (higher number = more privileges)
 */
export function getRoleLevel(role: Role): number {
  switch (role) {
    case Role.ADMIN:
      return 3
    case Role.MENTOR:
      return 2
    case Role.MENTEE:
      return 1
    default:
      return 0
  }
}

/**
 * Check if actor has higher or equal role level than target
 */
export function hasHigherOrEqualRole(actor: User, targetRole: Role): boolean {
  return getRoleLevel(actor.role as Role) >= getRoleLevel(targetRole)
}
