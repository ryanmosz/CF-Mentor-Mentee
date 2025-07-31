import { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { ZodError, ZodSchema } from 'zod'

export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: {
    code: string
    message: string
    details?: Record<string, unknown>
  }
  meta?: {
    timestamp: string
    requestId?: string
  }
}

export function successResponse<T>(
  data: T,
  status: number = 200
): NextResponse {
  const response: ApiResponse<T> = {
    success: true,
    data,
    meta: {
      timestamp: new Date().toISOString(),
    },
  }

  return NextResponse.json(response, { status })
}

export function errorResponse(
  error: unknown,
  code: string = 'INTERNAL_ERROR',
  status: number = 500
): NextResponse {
  const message =
    error instanceof Error ? error.message : 'An unexpected error occurred'

  const response: ApiResponse = {
    success: false,
    error: {
      code,
      message,
    },
    meta: {
      timestamp: new Date().toISOString(),
    },
  }

  // In development, include error details
  if (process.env.NODE_ENV === 'development') {
    response.error!.details = {
      stack: error instanceof Error ? error.stack : undefined,
      raw: error,
    }
  }

  return NextResponse.json(response, { status })
}

export function validationErrorResponse(error: ZodError): NextResponse {
  const response: ApiResponse = {
    success: false,
    error: {
      code: 'VALIDATION_ERROR',
      message: 'Invalid request data',
      details: {
        issues: error.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
          code: issue.code,
        })),
      },
    },
    meta: {
      timestamp: new Date().toISOString(),
    },
  }

  return NextResponse.json(response, { status: 400 })
}

export function notFoundResponse(
  message: string = 'Resource not found'
): NextResponse {
  return errorResponse(new Error(message), 'NOT_FOUND', 404)
}

export function unauthorizedResponse(
  message: string = 'Unauthorized'
): NextResponse {
  return errorResponse(new Error(message), 'UNAUTHORIZED', 401)
}

export function forbiddenResponse(message: string = 'Forbidden'): NextResponse {
  return errorResponse(new Error(message), 'FORBIDDEN', 403)
}

export async function parseRequestBody<T>(
  request: NextRequest,
  schema: ZodSchema<T>
): Promise<T> {
  try {
    const body = await request.json()
    return schema.parse(body)
  } catch (error) {
    if (error instanceof ZodError) {
      throw error
    }
    throw new Error('Invalid JSON in request body')
  }
}

export function generateRequestId(): string {
  return `req_${Date.now()}_${Math.random().toString(36).substring(2)}`
}
