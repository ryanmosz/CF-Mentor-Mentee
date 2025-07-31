import { NextResponse } from 'next/server'

export async function GET() {
  return NextResponse.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
    version: '1.0.0',
    services: {
      database: process.env.USE_MOCK_DATA === 'true' ? 'mock' : 'supabase',
      ai: process.env.USE_MOCK_DATA === 'true' ? 'mock' : 'openai',
      auth: process.env.USE_MOCK_DATA === 'true' ? 'mock' : 'supabase',
    },
  })
}
