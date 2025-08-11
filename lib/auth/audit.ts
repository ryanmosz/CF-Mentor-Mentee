import { User } from './helpers'

export interface AuditLogEntry {
  id: string
  timestamp: Date
  userId: string
  userEmail: string
  userRole: string
  action: string
  resource: string
  resourceId?: string
  details?: Record<string, unknown>
  ipAddress?: string
  userAgent?: string
  requestId?: string
  success: boolean
  errorMessage?: string
  metadata?: Record<string, unknown>
}

export enum AuditAction {
  // Authentication actions
  LOGIN = 'auth.login',
  LOGOUT = 'auth.logout',
  TOKEN_REFRESH = 'auth.token_refresh',
  LOGIN_FAILED = 'auth.login_failed',
  PASSWORD_RESET = 'auth.password_reset',
  
  // User management
  USER_CREATE = 'user.create',
  USER_UPDATE = 'user.update',
  USER_DELETE = 'user.delete',
  USER_ROLE_CHANGE = 'user.role_change',
  USER_STATUS_CHANGE = 'user.status_change',
  
  // Profile management
  PROFILE_CREATE = 'profile.create',
  PROFILE_UPDATE = 'profile.update',
  PROFILE_VIEW = 'profile.view',
  PROFILE_DELETE = 'profile.delete',
  
  // Matching system
  MATCH_CREATE = 'match.create',
  MATCH_ACCEPT = 'match.accept',
  MATCH_DECLINE = 'match.decline',
  MATCH_EXPIRE = 'match.expire',
  
  // Booking system
  BOOKING_CREATE = 'booking.create',
  BOOKING_UPDATE = 'booking.update',
  BOOKING_CANCEL = 'booking.cancel',
  BOOKING_COMPLETE = 'booking.complete',
  BOOKING_NO_SHOW = 'booking.no_show',
  
  // Availability
  AVAILABILITY_UPDATE = 'availability.update',
  
  // Reputation
  REPUTATION_RATE = 'reputation.rate',
  REPUTATION_UPDATE = 'reputation.update',
  
  // Admin actions
  ADMIN_USER_EXPORT = 'admin.user_export',
  ADMIN_USER_VIEW = 'admin.user.view',
  ADMIN_ANALYTICS_VIEW = 'admin.analytics_view',
  ADMIN_SYSTEM_CONFIG = 'admin.system_config',
  ADMIN_UPDATE = 'admin.update',
  ADMIN_BULK_ACTION = 'admin.bulk_action',
  ADMIN_CONFIG_VIEW = 'admin.config.view',
  ADMIN_CONFIG_UPDATE = 'admin.config.update',
  ADMIN_CONFIG_RESET = 'admin.config.reset',
  ADMIN_MODERATION_VIEW = 'admin.moderation.view',
  ADMIN_MODERATION_ACTION = 'admin.moderation.action',
  ADMIN_CONTENT_FLAG = 'admin.content.flag',
  AUDIT_LOGS = 'admin.audit_logs',
  
  // Security events
  UNAUTHORIZED_ACCESS = 'security.unauthorized_access',
  SUSPICIOUS_ACTIVITY = 'security.suspicious_activity',
  DATA_EXPORT = 'security.data_export',
  BULK_OPERATION = 'security.bulk_operation',
}

export enum AuditResource {
  USER = 'user',
  PROFILE = 'profile',
  MATCH = 'match',
  BOOKING = 'booking',
  AVAILABILITY = 'availability',
  REPUTATION = 'reputation',
  ANALYTICS = 'analytics',
  SYSTEM = 'system',
  AUTH = 'auth',
  CONTENT = 'content',
}

// In-memory audit log for development (replace with database in production)
let auditLogs: AuditLogEntry[] = []

/**
 * Log an audit event
 */
export async function logAuditEvent(event: {
  user: User
  action: AuditAction
  resource: AuditResource
  resourceId?: string
  details?: Record<string, unknown>
  ipAddress?: string
  userAgent?: string
  requestId?: string
  success?: boolean
  errorMessage?: string
  metadata?: Record<string, unknown>
}): Promise<void> {
  const auditEntry: AuditLogEntry = {
    id: generateAuditId(),
    timestamp: new Date(),
    userId: event.user.id,
    userEmail: event.user.email,
    userRole: event.user.role,
    action: event.action,
    resource: event.resource,
    resourceId: event.resourceId,
    details: event.details,
    ipAddress: event.ipAddress,
    userAgent: event.userAgent,
    requestId: event.requestId,
    success: event.success ?? true,
    errorMessage: event.errorMessage,
    metadata: event.metadata,
  }

  // In development, store in memory
  if (process.env.NODE_ENV === 'development' || process.env.USE_MOCK_DATA === 'true') {
    auditLogs.push(auditEntry)
    
    // Keep only last 1000 entries in memory
    if (auditLogs.length > 1000) {
      auditLogs = auditLogs.slice(-1000)
    }
    
    // Log to console for development
    console.log('🔍 Audit Log:', {
      action: event.action,
      user: `${event.user.email} (${event.user.role})`,
      resource: event.resource,
      resourceId: event.resourceId,
      success: event.success,
      timestamp: auditEntry.timestamp.toISOString(),
    })
  } else {
    // In production, save to database
    try {
      // TODO: Implement database storage
      // await saveAuditLogToDatabase(auditEntry)
      console.log('Audit log saved:', auditEntry.id)
    } catch (error) {
      console.error('Failed to save audit log:', error)
    }
  }
}

/**
 * Get audit logs with filtering and pagination
 */
export async function getAuditLogs(options: {
  userId?: string
  action?: AuditAction
  resource?: AuditResource
  startDate?: Date
  endDate?: Date
  page?: number
  limit?: number
  success?: boolean
}): Promise<{
  logs: AuditLogEntry[]
  total: number
  page: number
  totalPages: number
}> {
  const {
    userId,
    action,
    resource,
    startDate,
    endDate,
    page = 1,
    limit = 50,
    success,
  } = options

  // In development, filter in-memory logs
  if (process.env.NODE_ENV === 'development' || process.env.USE_MOCK_DATA === 'true') {
    let filteredLogs = [...auditLogs]

    // Apply filters
    if (userId) {
      filteredLogs = filteredLogs.filter(log => log.userId === userId)
    }
    
    if (action) {
      filteredLogs = filteredLogs.filter(log => log.action === action)
    }
    
    if (resource) {
      filteredLogs = filteredLogs.filter(log => log.resource === resource)
    }
    
    if (startDate) {
      filteredLogs = filteredLogs.filter(log => log.timestamp >= startDate)
    }
    
    if (endDate) {
      filteredLogs = filteredLogs.filter(log => log.timestamp <= endDate)
    }
    
    if (success !== undefined) {
      filteredLogs = filteredLogs.filter(log => log.success === success)
    }

    // Sort by timestamp (newest first)
    filteredLogs.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())

    // Pagination
    const total = filteredLogs.length
    const totalPages = Math.ceil(total / limit)
    const startIndex = (page - 1) * limit
    const endIndex = startIndex + limit
    const paginatedLogs = filteredLogs.slice(startIndex, endIndex)

    return {
      logs: paginatedLogs,
      total,
      page,
      totalPages,
    }
  }

  // In production, query database
  // TODO: Implement database query
  return {
    logs: [],
    total: 0,
    page: 1,
    totalPages: 0,
  }
}

/**
 * Log authentication events
 */
export async function logAuthEvent(
  user: User | null,
  action: AuditAction,
  success: boolean,
  details?: Record<string, unknown>,
  ipAddress?: string,
  userAgent?: string,
  requestId?: string,
  errorMessage?: string
): Promise<void> {
  const defaultUser = user || {
    id: 'anonymous',
    email: 'anonymous',
    role: 'unknown' as 'admin' | 'mentor' | 'mentee',
    firstName: 'Anonymous',
    lastName: 'User',
  }

  await logAuditEvent({
    user: defaultUser,
    action,
    resource: AuditResource.AUTH,
    details,
    ipAddress,
    userAgent,
    requestId,
    success,
    errorMessage,
  })
}

/**
 * Log security events
 */
export async function logSecurityEvent(
  user: User,
  action: AuditAction,
  details: Record<string, unknown>,
  ipAddress?: string,
  userAgent?: string,
  requestId?: string
): Promise<void> {
  await logAuditEvent({
    user,
    action,
    resource: AuditResource.SYSTEM,
    details: {
      ...details,
      securityAlert: true,
    },
    ipAddress,
    userAgent,
    requestId,
    success: true,
    metadata: {
      alertLevel: 'high',
      requiresReview: true,
    },
  })
}

/**
 * Get audit statistics
 */
export async function getAuditStats(options: {
  startDate?: Date
  endDate?: Date
  userId?: string
}): Promise<{
  totalEvents: number
  successfulEvents: number
  failedEvents: number
  topActions: { action: string; count: number }[]
  topUsers: { userId: string; userEmail: string; count: number }[]
}> {
  const { startDate, endDate, userId } = options

  if (process.env.NODE_ENV === 'development' || process.env.USE_MOCK_DATA === 'true') {
    let filteredLogs = [...auditLogs]

    // Apply filters
    if (startDate) {
      filteredLogs = filteredLogs.filter(log => log.timestamp >= startDate)
    }
    
    if (endDate) {
      filteredLogs = filteredLogs.filter(log => log.timestamp <= endDate)
    }
    
    if (userId) {
      filteredLogs = filteredLogs.filter(log => log.userId === userId)
    }

    const totalEvents = filteredLogs.length
    const successfulEvents = filteredLogs.filter(log => log.success).length
    const failedEvents = totalEvents - successfulEvents

    // Top actions
    const actionCounts = filteredLogs.reduce((acc, log) => {
      acc[log.action] = (acc[log.action] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    const topActions = Object.entries(actionCounts)
      .map(([action, count]) => ({ action, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)

    // Top users
    const userCounts = filteredLogs.reduce((acc, log) => {
      const key = `${log.userId}:${log.userEmail}`
      acc[key] = (acc[key] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    const topUsers = Object.entries(userCounts)
      .map(([userKey, count]) => {
        const [userId, userEmail] = userKey.split(':')
        return { userId, userEmail, count }
      })
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)

    return {
      totalEvents,
      successfulEvents,
      failedEvents,
      topActions,
      topUsers,
    }
  }

  // TODO: Implement database query for production
  return {
    totalEvents: 0,
    successfulEvents: 0,
    failedEvents: 0,
    topActions: [],
    topUsers: [],
  }
}

/**
 * Generate unique audit ID
 */
function generateAuditId(): string {
  const timestamp = Date.now()
  const random = Math.random().toString(36).substring(2)
  return `audit_${timestamp}_${random}`
}

/**
 * Clean up old audit logs (for memory management in development)
 */
export function cleanupOldAuditLogs(olderThan: Date): void {
  if (process.env.NODE_ENV === 'development' || process.env.USE_MOCK_DATA === 'true') {
    const initialCount = auditLogs.length
    auditLogs = auditLogs.filter(log => log.timestamp > olderThan)
    const removed = initialCount - auditLogs.length
    
    if (removed > 0) {
      console.log(`🧹 Cleaned up ${removed} old audit log entries`)
    }
  }
}

// Auto-cleanup old logs every hour in development
if (process.env.NODE_ENV === 'development') {
  setInterval(() => {
    const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    cleanupOldAuditLogs(oneWeekAgo)
  }, 60 * 60 * 1000) // 1 hour
}
