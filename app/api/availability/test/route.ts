// Simple Availability Test API
import { NextRequest } from 'next/server'
import { successResponse } from '@/lib/utils/responses'

export async function GET(_request: NextRequest) {
  return successResponse({
    message: 'Availability API is working',
    timestamp: new Date().toISOString(),
    endpoints: [
      'GET /api/availability - Get user availability',
      'PUT /api/availability - Update working hours', 
      'POST /api/availability - Check time slot availability',
      'POST /api/availability/optimize - Get schedule optimization'
    ]
  })
}
