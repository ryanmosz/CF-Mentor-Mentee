// Booking Confirmation API
import { NextRequest } from 'next/server'
import { z } from 'zod'
import { validateAuth } from '@/lib/auth/helpers'
import { successResponse, errorResponse, validationErrorResponse, notFoundResponse, parseRequestBody } from '@/lib/utils/responses'
import { mockMeetings } from '@/lib/mocks/meetings'
import { mockUsers } from '@/lib/mocks/users'
import { logBookingEvent, BookingAction } from '@/lib/booking/audit'

const confirmBookingSchema = z.object({
  confirmed: z.boolean(),
  notes: z.string().max(500).optional(),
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
    const booking = mockMeetings.getBookingById(bookingId)
    
    if (!booking) {
      return notFoundResponse('Booking not found')
    }

    // Only mentor can confirm bookings
    if (booking.mentorId !== authResult.user.id) {
      return errorResponse('Only the mentor can confirm this booking', 'PERMISSION_DENIED', 403)
    }

    // Can only confirm pending bookings
    if (booking.status !== 'pending') {
      return errorResponse('Booking is not in pending status', 'INVALID_STATUS', 400)
    }

    const body = await parseRequestBody(request, confirmBookingSchema)

    // Update booking status
    const updatedBooking = mockMeetings.updateBooking(bookingId, {
      status: body.confirmed ? 'confirmed' : 'cancelled',
      notes: body.notes,
      updatedAt: new Date(),
    })

    if (!updatedBooking) {
      return errorResponse('Failed to update booking', 'UPDATE_ERROR', 500)
    }

    // Log the confirmation/cancellation
    await logBookingEvent(
      authResult.user,
      body.confirmed ? BookingAction.CONFIRMED : BookingAction.CANCELLED,
      bookingId,
      {
        confirmed: body.confirmed,
        notes: body.notes,
      }
    )

    // Send notification to mentee
    try {
      const { BookingNotificationIntegration } = await import('@/lib/notifications/integrations')
      
      if (body.confirmed) {
        await BookingNotificationIntegration.notifyBookingConfirmed(bookingId)
      } else {
        await BookingNotificationIntegration.notifyBookingCancelled(
          bookingId,
          authResult.user.id,
          body.notes || 'Mentor declined the booking request'
        )
      }
    } catch (error) {
      console.error('Failed to send confirmation notification:', error)
      // Don't fail the confirmation if notification fails
    }

    // Get user details for response
    const mentor = mockUsers.getUserById(booking.mentorId)
    const mentee = mockUsers.getUserById(booking.menteeId)

    return successResponse({
      booking: {
        ...updatedBooking,
        mentor: mentor ? {
          id: mentor.id,
          firstName: mentor.firstName,
          lastName: mentor.lastName,
          email: mentor.email,
          company: mentor.company,
        } : null,
        mentee: mentee ? {
          id: mentee.id,
          firstName: mentee.firstName,
          lastName: mentee.lastName,
          email: mentee.email,
          company: mentee.company,
        } : null,
      },
      message: body.confirmed ? 
        'Booking confirmed successfully' : 
        'Booking cancelled successfully'
    })

  } catch (error) {
    console.error('Booking confirmation error:', error)
    
    if (error instanceof z.ZodError) {
      return validationErrorResponse(error)
    }
    
    return errorResponse('Failed to process booking confirmation', 'CONFIRMATION_ERROR', 500)
  }
}
