// Meeting Feedback and Rating API
import { NextRequest } from 'next/server'
import { z } from 'zod'
import { validateAuth } from '@/lib/auth/helpers'
import { successResponse, errorResponse, notFoundResponse, validationErrorResponse, parseRequestBody } from '@/lib/utils/responses'
import { mockMeetings } from '@/lib/mocks/meetings'
import { mockUsers } from '@/lib/mocks/users'
import { updateReputationScores } from '@/lib/reputation/scoring'
import { logBookingEvent, BookingAction } from '@/lib/booking/audit'

// Validation schemas
const feedbackSchema = z.object({
  rating: z.number().min(1).max(5),
  comments: z.string().min(10).max(1000).optional(),
  wouldRecommend: z.boolean().optional(),
  topicsDiscussed: z.array(z.string()).max(10).optional(),
  followUpScheduled: z.boolean().default(false),
  sessionQuality: z.object({
    preparation: z.number().min(1).max(5).optional(),
    communication: z.number().min(1).max(5).optional(),
    helpfulness: z.number().min(1).max(5).optional(),
    punctuality: z.number().min(1).max(5).optional(),
  }).optional(),
  improvementSuggestions: z.string().max(500).optional(),
})

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authResult = await validateAuth(request)
    if (!authResult.user) {
      return errorResponse('Authentication required', 'AUTH_REQUIRED', 401)
    }

    const bookingId = params.id
    
    // Find the meeting/booking
    const meeting = mockMeetings.getMeetingById(bookingId)
    const booking = mockMeetings.getBookingById(bookingId)
    
    if (!meeting && !booking) {
      return notFoundResponse('Meeting or booking not found')
    }

    // Use meeting if exists, otherwise booking
    const session = meeting || booking
    
    // Check if user is part of this session
    if (session!.mentorId !== authResult.user.id && session!.menteeId !== authResult.user.id) {
      return errorResponse('Permission denied', 'PERMISSION_DENIED', 403)
    }

    // Check if session is completed
    if (meeting && meeting.status !== 'completed') {
      return errorResponse('Cannot submit feedback for incomplete meeting', 'INVALID_STATUS', 400)
    }

    const body = await parseRequestBody(request, feedbackSchema)
    
    // Determine if user is mentor or mentee
    const isMentor = session!.mentorId === authResult.user.id
    const isCompletedMeeting = !!meeting

    if (isCompletedMeeting) {
      // Update meeting feedback
      const currentFeedback = meeting.feedback || {}
      
      const updatedFeedback = {
        ...currentFeedback,
        ...(isMentor ? {
          mentorRating: body.rating,
          mentorComments: body.comments,
        } : {
          menteeRating: body.rating,
          menteeComments: body.comments,
        }),
        wouldRecommend: body.wouldRecommend,
      }

      const updatedMeeting = mockMeetings.updateMeeting(meeting.id, {
        feedback: updatedFeedback,
        topicsDiscussed: body.topicsDiscussed,
        followUpScheduled: body.followUpScheduled,
        notes: body.improvementSuggestions ? 
          `${meeting.notes || ''}\nImprovement suggestions: ${body.improvementSuggestions}`.trim() : 
          meeting.notes,
      })

      if (!updatedMeeting) {
        return errorResponse('Failed to save feedback', 'SAVE_ERROR', 500)
      }

      // Update reputation scores based on feedback
      await updateReputationScores(
        isMentor ? session!.menteeId : session!.mentorId, // The person being rated
        {
          rating: body.rating,
          sessionQuality: body.sessionQuality,
          wouldRecommend: body.wouldRecommend,
          followUpScheduled: body.followUpScheduled,
        }
      )

      // Log the feedback submission
      await logBookingEvent(
        authResult.user,
        BookingAction.FEEDBACK_SUBMITTED,
        bookingId,
        {
          rating: body.rating,
          role: isMentor ? 'mentor' : 'mentee',
          hasComments: !!body.comments,
          wouldRecommend: body.wouldRecommend,
        }
      )

      return successResponse({
        feedback: updatedFeedback,
        message: 'Feedback submitted successfully'
      })
    } else {
      // Handle feedback for bookings (future sessions)
      // This could be used for pre-session feedback or post-cancellation feedback
      
      // For now, store as notes on the booking
      const updatedBooking = mockMeetings.updateBooking(booking!.id, {
        notes: `${booking!.notes || ''}\nFeedback: Rating ${body.rating}/5${body.comments ? ` - ${body.comments}` : ''}`.trim()
      })

      if (!updatedBooking) {
        return errorResponse('Failed to save feedback', 'SAVE_ERROR', 500)
      }

      return successResponse({
        message: 'Feedback recorded successfully'
      })
    }

  } catch (error) {
    console.error('Feedback submission error:', error)
    
    if (error instanceof z.ZodError) {
      return validationErrorResponse(error)
    }
    
    return errorResponse('Failed to submit feedback', 'SUBMISSION_ERROR', 500)
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authResult = await validateAuth(request)
    if (!authResult.user) {
      return errorResponse('Authentication required', 'AUTH_REQUIRED', 401)
    }

    const bookingId = params.id
    const meeting = mockMeetings.getMeetingById(bookingId)
    
    if (!meeting) {
      return notFoundResponse('Meeting not found')
    }

    // Check if user is part of this meeting
    if (meeting.mentorId !== authResult.user.id && 
        meeting.menteeId !== authResult.user.id &&
        authResult.user.role !== 'admin') {
      return errorResponse('Permission denied', 'PERMISSION_DENIED', 403)
    }

    // Get user details for context
    const mentor = mockUsers.getUserById(meeting.mentorId)
    const mentee = mockUsers.getUserById(meeting.menteeId)

    const feedbackSummary = {
      meetingId: meeting.id,
      status: meeting.status,
      feedback: meeting.feedback || null,
      topicsDiscussed: meeting.topicsDiscussed || [],
      followUpScheduled: meeting.followUpScheduled || false,
      participants: {
        mentor: mentor ? {
          id: mentor.id,
          name: `${mentor.firstName} ${mentor.lastName}`,
          company: mentor.company,
        } : null,
        mentee: mentee ? {
          id: mentee.id,
          name: `${mentee.firstName} ${mentee.lastName}`,
          company: mentee.company,
        } : null,
      },
      canProvideFeedback: meeting.status === 'completed',
      hasProvidedFeedback: meeting.feedback && (
        authResult.user.id === meeting.mentorId ? 
          !!meeting.feedback.mentorRating : 
          !!meeting.feedback.menteeRating
      ),
    }

    return successResponse({ feedback: feedbackSummary })

  } catch (error) {
    console.error('Feedback fetch error:', error)
    return errorResponse('Failed to fetch feedback', 'FETCH_ERROR', 500)
  }
}
