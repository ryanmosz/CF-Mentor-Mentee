// Documents API - Get user documents and upload new ones
import { NextRequest } from 'next/server'
import { validateAuth } from '@/lib/auth/helpers'
import { successResponse, errorResponse, validationErrorResponse } from '@/lib/utils/responses'
import { mockDocuments, MockDocument } from '@/lib/mocks/documents'
import { z } from 'zod'

const uploadDocumentSchema = z.object({
  fileName: z.string().min(1, 'File name is required'),
  fileType: z.enum(['pitch-deck', 'business-plan', 'product-demo', 'financial-projections', 'market-analysis', 'technical-spec']),
  fileSize: z.string(),
  description: z.string().optional(),
  tags: z.array(z.string()).optional().default([])
})

export async function GET(request: NextRequest) {
  try {
    const authResult = await validateAuth(request)
    if (!authResult.user) {
      return errorResponse(new Error('Unauthorized'), 'UNAUTHORIZED', 401)
    }

    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    
    // If userId is provided and user is mentor, get documents for that mentee
    // If no userId, get documents for current user (mentees only)
    let documents: MockDocument[]
    
    if (userId && authResult.user.role === 'mentor') {
      documents = mockDocuments.getDocumentsByUser(userId)
    } else if (authResult.user.role === 'mentee') {
      documents = mockDocuments.getDocumentsByUser(authResult.user.id)
    } else {
      return errorResponse(new Error('Access denied. Only mentees can upload documents.'), 'FORBIDDEN', 403)
    }

    return successResponse(documents.sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime()))
  } catch (error) {
    console.error('Documents API Error:', error)
    return errorResponse(error, 'INTERNAL_ERROR', 500)
  }
}

export async function POST(request: NextRequest) {
  try {
    const authResult = await validateAuth(request)
    if (!authResult.user) {
      return errorResponse(new Error('Unauthorized'), 'UNAUTHORIZED', 401)
    }

    // Only mentees can upload documents
    if (authResult.user.role !== 'mentee') {
      return errorResponse(new Error('Only mentees can upload documents'), 'FORBIDDEN', 403)
    }

    const body = await request.json()
    const validation = uploadDocumentSchema.safeParse(body)
    
    if (!validation.success) {
      return validationErrorResponse(validation.error)
    }

    const { fileName, fileType, fileSize, description, tags } = validation.data

    // Mock file upload - in production this would handle actual file storage
    const document = mockDocuments.createDocument({
      userId: authResult.user.id,
      fileName,
      fileType,
      fileSize,
      description,
      tags,
      status: 'uploaded',
      downloadUrl: `https://documents.capitalfactory.com/${authResult.user.id}/${Date.now()}_${fileName}`,
      previewUrl: `https://preview.capitalfactory.com/${authResult.user.id}/${Date.now()}_preview`
    })

    return successResponse(document, 201)
  } catch (error) {
    console.error('Document Upload Error:', error)
    return errorResponse(error, 'INTERNAL_ERROR', 500)
  }
}
