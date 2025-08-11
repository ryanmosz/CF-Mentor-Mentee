// Availability Management API - Get and Set Availability
import { NextRequest } from 'next/server'
import { z } from 'zod'
import { validateAuth } from '@/lib/auth/helpers'
import { successResponse, errorResponse, validationErrorResponse, parseRequestBody } from '@/lib/utils/responses'
import { mockMeetings, MockAvailabilitySlot } from '@/lib/mocks/meetings'
import { getAvailableTimeSlots } from '@/lib/booking/helpers'

// Validation schemas
const createAvailabilitySchema = z.object({
  dayOfWeek: z.number().min(0).max(6), // 0 = Sunday, 6 = Saturday
  startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:MM)'),
  endTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:MM)'),
  timezone: z.string().default('America/Chicago'),
  isRecurring: z.boolean().default(true),
  isAvailable: z.boolean().default(true),
})

const availabilityQuerySchema = z.object({
  userId: z.string().optional(),
  dayOfWeek: z.number().min(0).max(6).optional(),
  date: z.string().datetime().optional(),
  includeUnavailable: z.boolean().default(false),
})

const bulkAvailabilitySchema = z.object({
  availability: z.array(createAvailabilitySchema),
  replaceExisting: z.boolean().default(false),
})

export async function GET(request: NextRequest) {
  try {
    const authResult = await validateAuth(request)
    if (!authResult.user) {
      return errorResponse('Authentication required', 'AUTH_REQUIRED', 401)
    }

    const { searchParams } = new URL(request.url)
    const query = {
      userId: searchParams.get('userId') || authResult.user.id,
      dayOfWeek: searchParams.get('dayOfWeek') ? parseInt(searchParams.get('dayOfWeek')!) : undefined,
      date: searchParams.get('date') || undefined,
      includeUnavailable: searchParams.get('includeUnavailable') === 'true',
    }

    const validatedQuery = availabilityQuerySchema.parse(query)

    // Check permissions - users can only view their own availability unless admin
    if (validatedQuery.userId !== authResult.user.id && authResult.user.role !== 'admin') {
      return errorResponse('Permission denied', 'PERMISSION_DENIED', 403)
    }

    // Get availability slots
    let availabilitySlots = mockMeetings.getAvailabilityByUser(validatedQuery.userId!)

    // Filter by day of week if specified
    if (validatedQuery.dayOfWeek !== undefined) {
      availabilitySlots = availabilitySlots.filter(slot => 
        slot.dayOfWeek === validatedQuery.dayOfWeek
      )
    }

    // Filter by availability status if requested
    if (!validatedQuery.includeUnavailable) {
      availabilitySlots = availabilitySlots.filter(slot => slot.isAvailable)
    }

    // If specific date is requested, get available time slots for that date
    let availableTimeSlots: Date[] = []
    if (validatedQuery.date) {
      const requestedDate = new Date(validatedQuery.date)
      availableTimeSlots = getAvailableTimeSlots(validatedQuery.userId!, requestedDate)
    }

    // Group slots by day of week
    const groupedSlots = availabilitySlots.reduce((groups, slot) => {
      const dayName = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][slot.dayOfWeek]
      if (!groups[dayName]) {
        groups[dayName] = []
      }
      groups[dayName].push(slot)
      return groups
    }, {} as Record<string, MockAvailabilitySlot[]>)

    // Sort slots within each day by start time
    Object.keys(groupedSlots).forEach(day => {
      groupedSlots[day].sort((a, b) => a.startTime.localeCompare(b.startTime))
    })

    return successResponse({
      availability: {
        userId: validatedQuery.userId,
        weeklySchedule: groupedSlots,
        ...(validatedQuery.date && {
          specificDate: {
            date: validatedQuery.date,
            availableSlots: availableTimeSlots.map(slot => ({
              startTime: slot.toISOString(),
              endTime: new Date(slot.getTime() + 60 * 60 * 1000).toISOString(), // 1 hour slots
            }))
          }
        })
      }
    })

  } catch (error) {
    console.error('Availability fetch error:', error)
    
    if (error instanceof z.ZodError) {
      return validationErrorResponse(error)
    }
    
    return errorResponse('Failed to fetch availability', 'FETCH_ERROR', 500)
  }
}

export async function POST(request: NextRequest) {
  try {
    const authResult = await validateAuth(request)
    if (!authResult.user) {
      return errorResponse('Authentication required', 'AUTH_REQUIRED', 401)
    }

    const body = await parseRequestBody(request, createAvailabilitySchema)

    // Validate time range
    const startHour = parseInt(body.startTime.split(':')[0])
    const startMinute = parseInt(body.startTime.split(':')[1])
    const endHour = parseInt(body.endTime.split(':')[0])
    const endMinute = parseInt(body.endTime.split(':')[1])

    const startTotalMinutes = startHour * 60 + startMinute
    const endTotalMinutes = endHour * 60 + endMinute

    if (endTotalMinutes <= startTotalMinutes) {
      return errorResponse('End time must be after start time', 'INVALID_TIME_RANGE', 400)
    }

    // Check for overlapping slots
    const existingSlots = mockMeetings.getAvailabilityByUser(authResult.user.id)
    const overlapping = existingSlots.filter(slot => 
      slot.dayOfWeek === body.dayOfWeek &&
      slot.isAvailable &&
      !(endTotalMinutes <= parseInt(slot.startTime.split(':')[0]) * 60 + parseInt(slot.startTime.split(':')[1]) ||
        startTotalMinutes >= parseInt(slot.endTime.split(':')[0]) * 60 + parseInt(slot.endTime.split(':')[1]))
    )

    if (overlapping.length > 0) {
      return errorResponse('Time slot overlaps with existing availability', 'TIME_OVERLAP', 409)
    }

    // Create the availability slot
    const newSlot: Omit<MockAvailabilitySlot, 'id' | 'createdAt'> = {
      userId: authResult.user.id,
      dayOfWeek: body.dayOfWeek,
      startTime: body.startTime,
      endTime: body.endTime,
      timezone: body.timezone || 'America/Chicago',
      isRecurring: body.isRecurring ?? true,
      isAvailable: body.isAvailable ?? true,
    }

    // Mock implementation - in production, this would save to database
    const savedSlot: MockAvailabilitySlot = {
      ...newSlot,
      id: `slot-${Date.now()}-${Math.random().toString(36).substring(2)}`,
      createdAt: new Date(),
    }

    // Add to mock data
    mockMeetings.getAllAvailabilitySlots().push(savedSlot)

    const dayName = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][body.dayOfWeek]

    return successResponse({
      slot: savedSlot,
      message: `Availability slot created for ${dayName} ${body.startTime} - ${body.endTime}`
    }, 201)

  } catch (error) {
    console.error('Availability creation error:', error)
    
    if (error instanceof z.ZodError) {
      return validationErrorResponse(error)
    }
    
    return errorResponse('Failed to create availability slot', 'CREATION_ERROR', 500)
  }
}

export async function PUT(request: NextRequest) {
  try {
    const authResult = await validateAuth(request)
    if (!authResult.user) {
      return errorResponse('Authentication required', 'AUTH_REQUIRED', 401)
    }

    const body = await parseRequestBody(request, bulkAvailabilitySchema)

    // Validate all time slots
    for (const slot of body.availability) {
      const startHour = parseInt(slot.startTime.split(':')[0])
      const startMinute = parseInt(slot.startTime.split(':')[1])
      const endHour = parseInt(slot.endTime.split(':')[0])
      const endMinute = parseInt(slot.endTime.split(':')[1])

      const startTotalMinutes = startHour * 60 + startMinute
      const endTotalMinutes = endHour * 60 + endMinute

      if (endTotalMinutes <= startTotalMinutes) {
        return errorResponse(`Invalid time range: ${slot.startTime} - ${slot.endTime}`, 'INVALID_TIME_RANGE', 400)
      }
    }

    // If replacing existing, remove old slots
    if (body.replaceExisting) {
      const allSlots = mockMeetings.getAllAvailabilitySlots()
      const filteredSlots = allSlots.filter(slot => slot.userId !== authResult.user?.id)
      // Mock update - in production, this would be a database operation
      mockMeetings.getAllAvailabilitySlots().length = 0
      mockMeetings.getAllAvailabilitySlots().push(...filteredSlots)
    }

    // Create new slots
    const createdSlots: MockAvailabilitySlot[] = []
    
    for (const slotData of body.availability) {
      const newSlot: MockAvailabilitySlot = {
        id: `slot-${Date.now()}-${Math.random().toString(36).substring(2)}`,
        userId: authResult.user!.id,
        dayOfWeek: slotData.dayOfWeek,
        startTime: slotData.startTime,
        endTime: slotData.endTime,
        timezone: slotData.timezone || 'America/Chicago',
        isRecurring: slotData.isRecurring ?? true,
        isAvailable: slotData.isAvailable ?? true,
        createdAt: new Date(),
      }

      mockMeetings.getAllAvailabilitySlots().push(newSlot)
      createdSlots.push(newSlot)
    }

    // Group by day for response
    const groupedSlots = createdSlots.reduce((groups, slot) => {
      const dayName = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][slot.dayOfWeek]
      if (!groups[dayName]) {
        groups[dayName] = []
      }
      groups[dayName].push(slot)
      return groups
    }, {} as Record<string, MockAvailabilitySlot[]>)

    return successResponse({
      slots: createdSlots,
      weeklySchedule: groupedSlots,
      message: `${body.replaceExisting ? 'Replaced' : 'Created'} ${createdSlots.length} availability slots`
    })

  } catch (error) {
    console.error('Bulk availability update error:', error)
    
    if (error instanceof z.ZodError) {
      return validationErrorResponse(error)
    }
    
    return errorResponse('Failed to update availability', 'UPDATE_ERROR', 500)
  }
}
