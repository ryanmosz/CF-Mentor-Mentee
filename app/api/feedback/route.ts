// Feedback API - Get and submit feedback for completed meetings
import { NextRequest } from 'next/server'
import { validateAuth } from '@/lib/auth/helpers'
import { successResponse, errorResponse, validationErrorResponse } from '@/lib/utils/responses'
import { mockFeedback, MockFeedback } from '@/lib/mocks/feedback'
import { mockMeetings } from '@/lib/mocks/meetings'
import { z } from 'zod'

const submitFeedbackSchema = z.object({
  meetingId: z.string(),
  toUserId: z.string(),
  rating: z.number().min(1).max(5),
  comment: z.string().min(1, 'Comment is required'),
  helpful: z.boolean().optional().default(true),
  categories: z.array(z.string()).optional().default([]),
  isPublic: z.boolean().optional().default(true)
})

export async function GET(request: NextRequest) {
  try {
    const authResult = await validateAuth(request)
    if (!authResult.user) {
      return errorResponse(new Error('Unauthorized'), 'UNAUTHORIZED', 401)
    }

    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type') // 'given', 'received', or 'all'
    const meetingId = searchParams.get('meetingId')
    
    let feedback: MockFeedback[]
    
    if (meetingId) {
      // Get feedback for specific meeting
      feedback = mockFeedback.getFeedbackForMeeting(meetingId)
    } else if (type === 'given') {
      feedback = mockFeedback.getFeedbackGivenByUser(authResult.user.id)
    } else if (type === 'received') {
      feedback = mockFeedback.getFeedbackReceivedByUser(authResult.user.id)
    } else {
      feedback = mockFeedback.getFeedbackByUser(authResult.user.id)
    }

    return successResponse({
      feedback: feedback.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()),
      averageRating: mockFeedback.getAverageRatingForUser(authResult.user.id)
    })
  } catch (error) {
    console.error('Feedback API Error:', error)
    return errorResponse(error, 'INTERNAL_ERROR', 500)
  }
}

export async function POST(request: NextRequest) {
  try {
    const authResult = await validateAuth(request)
    if (!authResult.user) {
      return errorResponse(new Error('Unauthorized'), 'UNAUTHORIZED', 401)
    }

    const body = await request.json()
    const validation = submitFeedbackSchema.safeParse(body)
    
    if (!validation.success) {
      return validationErrorResponse(validation.error)
    }

    const { meetingId, toUserId, rating, comment, helpful, categories, isPublic } = validation.data

    // Verify the meeting exists and user was a participant
    const meeting = mockMeetings.getMeetingById(meetingId)
    if (!meeting) {
      return errorResponse(new Error('Meeting not found'), 'NOT_FOUND', 404)
    }

    if (meeting.mentorId !== authResult.user.id && meeting.menteeId !== authResult.user.id) {
      return errorResponse(new Error('You are not authorized to provide feedback for this meeting'), 'FORBIDDEN', 403)
    }

    if (meeting.status !== 'completed') {
      return errorResponse(new Error('Feedback can only be submitted for completed meetings'), 'BAD_REQUEST', 400)
    }

    // Check if feedback already exists from this user for this meeting
    const existingFeedback = mockFeedback.getFeedbackForMeeting(meetingId)
      .find(f => f.fromUserId === authResult.user.id && f.toUserId === toUserId)
    
    if (existingFeedback) {
      return errorResponse(new Error('Feedback already submitted for this meeting'), 'BAD_REQUEST', 400)
    }

    // Create the feedback
    const feedback = mockFeedback.createFeedback({
      meetingId,
      fromUserId: authResult.user.id,
      toUserId,
      rating,
      comment,
      helpful,
      categories,
      isPublic,
      status: 'submitted'
    })

    return successResponse(feedback, 201)
  } catch (error) {
    console.error('Submit Feedback Error:', error)
    return errorResponse(error, 'INTERNAL_ERROR', 500)
  }
}
