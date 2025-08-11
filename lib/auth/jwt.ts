import jwt from 'jsonwebtoken'
import { User } from './helpers'

export interface JWTPayload {
  userId: string
  email: string
  role: 'mentor' | 'mentee' | 'admin'
  firstName: string
  lastName: string
  iat: number
  exp: number
  iss: string
  aud: string
}

export interface TokenValidationResult {
  valid: boolean
  payload?: JWTPayload
  error?: string
}

// JWT configuration
const JWT_SECRET = process.env.NEXTAUTH_SECRET || 'your-super-secret-jwt-key-change-in-production'
const JWT_ISSUER = 'capital-factory-platform'
const JWT_AUDIENCE = 'capital-factory-users'
const JWT_EXPIRES_IN = '7d' // 7 days

/**
 * Generate a JWT token for a user
 */
export function generateJWT(user: User): string {
  const payload: Omit<JWTPayload, 'iat' | 'exp' | 'iss' | 'aud'> = {
    userId: user.id,
    email: user.email,
    role: user.role,
    firstName: user.firstName,
    lastName: user.lastName,
  }

  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
  })
}

/**
 * Validate and decode a JWT token
 */
export function validateJWT(token: string): TokenValidationResult {
  try {
    const payload = jwt.verify(token, JWT_SECRET, {
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    }) as JWTPayload

    return {
      valid: true,
      payload,
    }
  } catch (error) {
    let errorMessage = 'Invalid token'
    
    if (error instanceof jwt.TokenExpiredError) {
      errorMessage = 'Token has expired'
    } else if (error instanceof jwt.JsonWebTokenError) {
      errorMessage = 'Malformed token'
    } else if (error instanceof jwt.NotBeforeError) {
      errorMessage = 'Token not active yet'
    }

    return {
      valid: false,
      error: errorMessage,
    }
  }
}

/**
 * Extract user information from JWT payload
 */
export function getUserFromJWT(payload: JWTPayload): User {
  return {
    id: payload.userId,
    email: payload.email,
    role: payload.role,
    firstName: payload.firstName,
    lastName: payload.lastName,
  }
}

/**
 * Check if JWT token is close to expiration (within 1 day)
 */
export function isTokenNearExpiration(payload: JWTPayload): boolean {
  const currentTime = Math.floor(Date.now() / 1000)
  const timeUntilExpiration = payload.exp - currentTime
  const oneDayInSeconds = 24 * 60 * 60
  
  return timeUntilExpiration <= oneDayInSeconds
}

/**
 * Generate a refresh token (longer lived, for token rotation)
 */
export function generateRefreshToken(user: User): string {
  const payload = {
    userId: user.id,
    email: user.email,
    type: 'refresh',
  }

  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: '30d', // 30 days for refresh tokens
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
  })
}

/**
 * Validate refresh token
 */
export function validateRefreshToken(token: string): { valid: boolean; userId?: string; error?: string } {
  try {
    const payload = jwt.verify(token, JWT_SECRET, {
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    }) as { type: string; userId: string; email: string }

    if (payload.type !== 'refresh') {
      return { valid: false, error: 'Invalid token type' }
    }

    return {
      valid: true,
      userId: payload.userId,
    }
  } catch (error) {
    return {
      valid: false,
      error: 'Invalid refresh token',
    }
  }
}
