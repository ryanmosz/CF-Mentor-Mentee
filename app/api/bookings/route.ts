// Booking Management API - List and Create Bookings
import { NextRequest } from 'next/server'
import { z } from 'zod'
import { validateAuth } from '@/lib/auth/helpers'
import { successResponse, errorResponse, validationErrorResponse, parseRequestBody } from '@/lib/utils/responses'
import { mockMeetings, MockBooking } from '@/lib/mocks/meetings'
import { mockUsers } from '@/lib/mocks/users'
import { checkAvailabilityConflicts, validateBookingTime, calculateBookingCost } from '@/lib/booking/helpers'
import { logBookingEvent, BookingAction } from '@/lib/booking/audit'
import { generateMeetingUrl } from '@/lib/booking/meeting-utils'

// Validation schemas
const createBookingSchema = z.object({
  mentorId: z.string(),
  menteeId: z.string().optional(), // If not provided, use authenticated user
  startTime: z.string().datetime(),
  endTime: z.string().datetime(),
  agenda: z.string().min(10).max(500).optional(),
  meetingType: z.enum(['one-on-one', 'group', 'workshop', 'office-hours']).default('one-on-one'),
  notes: z.string().max(1000).optional(),
  recurringWeeks: z.number().min(1).max(52).optional(), // For recurring bookings
  location: z.enum(['online', 'in-person', 'custom']).default('online'),
  customLocation: z.string().max(200).optional(),
})

const bookingFilterSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'cancelled', 'completed', 'in-progress', 'no-show']).optional(),
  mentorId: z.string().optional(),
  menteeId: z.string().optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(20),
  sortBy: z.enum(['startTime', 'createdAt', 'status']).default('startTime'),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
})

export async function GET(request: NextRequest) {
  try {
    const authResult = await validateAuth(request)
    if (!authResult.user) {
      return errorResponse('Authentication required', 'AUTH_REQUIRED', 401)
    }

    const { searchParams } = new URL(request.url)
    const filters = {
      status: searchParams.get('status') || undefined,
      mentorId: searchParams.get('mentorId') || undefined,
      menteeId: searchParams.get('menteeId') || undefined,
      startDate: searchParams.get('startDate') || undefined,
      endDate: searchParams.get('endDate') || undefined,
      page: parseInt(searchParams.get('page') || '1'),
      limit: parseInt(searchParams.get('limit') || '20'),
      sortBy: searchParams.get('sortBy') || 'startTime',
      sortOrder: searchParams.get('sortOrder') || 'asc',
    }

    const validatedFilters = bookingFilterSchema.parse(filters)

    // Get user's bookings
    let bookings = mockMeetings.getAllBookings()

    // Apply user-based filtering (users can only see their own bookings unless admin)
    if (authResult.user.role !== 'admin') {
      bookings = bookings.filter(booking => 
        booking.mentorId === authResult.user!.id || booking.menteeId === authResult.user!.id
      )
    }

    // Apply filters
    if (validatedFilters.status) {
      bookings = bookings.filter(booking => booking.status === validatedFilters.status)
    }
    if (validatedFilters.mentorId) {
      bookings = bookings.filter(booking => booking.mentorId === validatedFilters.mentorId)
    }
    if (validatedFilters.menteeId) {
      bookings = bookings.filter(booking => booking.menteeId === validatedFilters.menteeId)
    }
    if (validatedFilters.startDate) {
      const startDate = new Date(validatedFilters.startDate)
      bookings = bookings.filter(booking => booking.startTime >= startDate)
    }
    if (validatedFilters.endDate) {
      const endDate = new Date(validatedFilters.endDate)
      bookings = bookings.filter(booking => booking.endTime <= endDate)
    }

    // Apply sorting
    bookings.sort((a, b) => {
      const multiplier = validatedFilters.sortOrder === 'desc' ? -1 : 1
      
      switch (validatedFilters.sortBy) {
        case 'startTime':
          return (a.startTime.getTime() - b.startTime.getTime()) * multiplier
        case 'createdAt':
          return (a.createdAt.getTime() - b.createdAt.getTime()) * multiplier
        case 'status':
          return a.status.localeCompare(b.status) * multiplier
        default:
          return 0
      }
    })

    // Apply pagination
    const startIndex = (validatedFilters.page - 1) * validatedFilters.limit
    const endIndex = startIndex + validatedFilters.limit
    const paginatedBookings = bookings.slice(startIndex, endIndex)

    // Enrich bookings with user details
    const enrichedBookings = paginatedBookings.map(booking => {
      const mentor = mockUsers.getUserById(booking.mentorId)
      const mentee = mockUsers.getUserById(booking.menteeId)
      
      return {
        ...booking,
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
      }
    })

    return successResponse({
      bookings: enrichedBookings,
      pagination: {
        page: validatedFilters.page,
        limit: validatedFilters.limit,
        total: bookings.length,
        totalPages: Math.ceil(bookings.length / validatedFilters.limit)
      }
    })

  } catch (error) {
    console.error('Booking list error:', error)
    
    if (error instanceof z.ZodError) {
      return validationErrorResponse(error)
    }
    
    return errorResponse('Failed to fetch bookings', 'FETCH_ERROR', 500)
  }
}

export async function POST(request: NextRequest) {
  try {
    const authResult = await validateAuth(request)
    if (!authResult.user) {
      return errorResponse('Authentication required', 'AUTH_REQUIRED', 401)
    }

    const body = await parseRequestBody(request, createBookingSchema)
    
    // Use authenticated user as mentee if not specified
    const menteeId = body.menteeId || authResult.user.id
    
    // Validate that the mentee can create this booking
    if (menteeId !== authResult.user.id && authResult.user.role !== 'admin') {
      return errorResponse('Cannot create booking for another user', 'PERMISSION_DENIED', 403)
    }

    // Validate mentor exists and is active
    const mentor = mockUsers.getUserById(body.mentorId)
    if (!mentor || mentor.role !== 'mentor' || mentor.status !== 'active') {
      return errorResponse('Invalid or inactive mentor', 'INVALID_MENTOR', 400)
    }

    // Validate mentee exists and is active
    const mentee = mockUsers.getUserById(menteeId)
    if (!mentee || mentee.status !== 'active') {
      return errorResponse('Invalid or inactive mentee', 'INVALID_MENTEE', 400)
    }

    const startTime = new Date(body.startTime)
    const endTime = new Date(body.endTime)

    // Validate booking time constraints
    const timeValidation = validateBookingTime(startTime, endTime)
    if (!timeValidation.valid) {
      return errorResponse(timeValidation.error!, 'INVALID_TIME', 400)
    }

    // Check for conflicts
    const conflicts = checkAvailabilityConflicts(body.mentorId, startTime, endTime)
    if (conflicts.length > 0) {
      return errorResponse('Time slot conflicts with existing bookings', 'TIME_CONFLICT', 409)
    }

    // Calculate cost (if applicable)
    const cost = calculateBookingCost(mentor, startTime, endTime)

    // Generate meeting URL
    const meetingUrl = generateMeetingUrl()

    // Create the booking
    const newBooking: Omit<MockBooking, 'id' | 'createdAt' | 'updatedAt'> = {
      mentorId: body.mentorId,
      menteeId,
      slotId: `slot-${Date.now()}`, // Would be actual slot ID in production
      startTime,
      endTime,
      status: 'pending', // Mentor needs to confirm
      agenda: body.agenda,
      meetingUrl,
      location: body.location,
      customLocation: body.customLocation,
    }

    // Save booking (mock implementation)
    const savedBooking = mockMeetings.createBooking(newBooking)

    // Log the booking creation
    await logBookingEvent(
      authResult.user,
      BookingAction.CREATED,
      savedBooking.id,
      {
        mentorId: body.mentorId,
        menteeId,
        startTime: body.startTime,
        endTime: body.endTime,
        cost: cost?.total,
      }
    )

    // Send notification to mentor
    try {
      const { BookingNotificationIntegration } = await import('@/lib/notifications/integrations')
      await BookingNotificationIntegration.notifyBookingCreated(savedBooking.id)
    } catch (error) {
      console.error('Failed to send booking notification:', error)
      // Don't fail the booking creation if notification fails
    }

    return successResponse({
      booking: {
        ...savedBooking,
        mentor: {
          id: mentor.id,
          firstName: mentor.firstName,
          lastName: mentor.lastName,
          email: mentor.email,
          company: mentor.company,
        },
        mentee: {
          id: mentee.id,
          firstName: mentee.firstName,
          lastName: mentee.lastName,
          email: mentee.email,
          company: mentee.company,
        },
        cost,
      },
      message: 'Booking created successfully. Waiting for mentor confirmation.'
    }, 201)

  } catch (error) {
    console.error('Booking creation error:', error)
    
    if (error instanceof z.ZodError) {
      return validationErrorResponse(error)
    }
    
    return errorResponse('Failed to create booking', 'CREATION_ERROR', 500)
  }
}
