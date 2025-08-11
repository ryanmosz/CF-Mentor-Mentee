// Individual Availability Slot Management API
import { NextRequest } from 'next/server'
import { z } from 'zod'
import { validateAuth } from '@/lib/auth/helpers'
import { successResponse, errorResponse, notFoundResponse, validationErrorResponse, parseRequestBody } from '@/lib/utils/responses'
import { mockMeetings } from '@/lib/mocks/meetings'

// Validation schemas
const updateAvailabilitySchema = z.object({
  startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:MM)').optional(),
  endTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:MM)').optional(),
  timezone: z.string().optional(),
  isAvailable: z.boolean().optional(),
  isRecurring: z.boolean().optional(),
})

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authResult = await validateAuth(request)
    if (!authResult.user) {
      return errorResponse('Authentication required', 'AUTH_REQUIRED', 401)
    }

    const slotId = params.id
    const allSlots = mockMeetings.getAllAvailabilitySlots()
    const slot = allSlots.find(s => s.id === slotId)

    if (!slot) {
      return notFoundResponse('Availability slot not found')
    }

    // Check if user owns this slot or is admin
    if (slot.userId !== authResult.user.id && authResult.user.role !== 'admin') {
      return errorResponse('Permission denied', 'PERMISSION_DENIED', 403)
    }

    const dayName = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][slot.dayOfWeek]

    return successResponse({
      slot: {
        ...slot,
        dayName,
      }
    })

  } catch (error) {
    console.error('Availability slot fetch error:', error)
    return errorResponse('Failed to fetch availability slot', 'FETCH_ERROR', 500)
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authResult = await validateAuth(request)
    if (!authResult.user) {
      return errorResponse('Authentication required', 'AUTH_REQUIRED', 401)
    }

    const slotId = params.id
    const allSlots = mockMeetings.getAllAvailabilitySlots()
    const slotIndex = allSlots.findIndex(s => s.id === slotId)

    if (slotIndex === -1) {
      return notFoundResponse('Availability slot not found')
    }

    const slot = allSlots[slotIndex]

    // Check if user owns this slot or is admin
    if (slot.userId !== authResult.user.id && authResult.user.role !== 'admin') {
      return errorResponse('Permission denied', 'PERMISSION_DENIED', 403)
    }

    const body = await parseRequestBody(request, updateAvailabilitySchema)

    // Validate time range if both times are provided
    if (body.startTime || body.endTime) {
      const startTime = body.startTime || slot.startTime
      const endTime = body.endTime || slot.endTime

      const startHour = parseInt(startTime.split(':')[0])
      const startMinute = parseInt(startTime.split(':')[1])
      const endHour = parseInt(endTime.split(':')[0])
      const endMinute = parseInt(endTime.split(':')[1])

      const startTotalMinutes = startHour * 60 + startMinute
      const endTotalMinutes = endHour * 60 + endMinute

      if (endTotalMinutes <= startTotalMinutes) {
        return errorResponse('End time must be after start time', 'INVALID_TIME_RANGE', 400)
      }

      // Check for overlapping slots (exclude current slot)
      const overlapping = allSlots.filter(s => 
        s.id !== slotId &&
        s.userId === slot.userId &&
        s.dayOfWeek === slot.dayOfWeek &&
        s.isAvailable &&
        !(endTotalMinutes <= parseInt(s.startTime.split(':')[0]) * 60 + parseInt(s.startTime.split(':')[1]) ||
          startTotalMinutes >= parseInt(s.endTime.split(':')[0]) * 60 + parseInt(s.endTime.split(':')[1]))
      )

      if (overlapping.length > 0) {
        return errorResponse('Time slot overlaps with existing availability', 'TIME_OVERLAP', 409)
      }
    }

    // Update the slot
    const updatedSlot = {
      ...slot,
      ...body,
    }

    allSlots[slotIndex] = updatedSlot

    const dayName = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][slot.dayOfWeek]

    return successResponse({
      slot: {
        ...updatedSlot,
        dayName,
      },
      message: 'Availability slot updated successfully'
    })

  } catch (error) {
    console.error('Availability slot update error:', error)
    
    if (error instanceof z.ZodError) {
      return validationErrorResponse(error)
    }
    
    return errorResponse('Failed to update availability slot', 'UPDATE_ERROR', 500)
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authResult = await validateAuth(request)
    if (!authResult.user) {
      return errorResponse('Authentication required', 'AUTH_REQUIRED', 401)
    }

    const slotId = params.id
    const allSlots = mockMeetings.getAllAvailabilitySlots()
    const slotIndex = allSlots.findIndex(s => s.id === slotId)

    if (slotIndex === -1) {
      return notFoundResponse('Availability slot not found')
    }

    const slot = allSlots[slotIndex]

    // Check if user owns this slot or is admin
    if (slot.userId !== authResult.user.id && authResult.user.role !== 'admin') {
      return errorResponse('Permission denied', 'PERMISSION_DENIED', 403)
    }

    // Check if there are any upcoming bookings for this slot
    const upcomingBookings = mockMeetings.getAllBookings().filter(booking =>
      booking.slotId === slotId &&
      booking.status !== 'cancelled' &&
      booking.startTime > new Date()
    )

    if (upcomingBookings.length > 0) {
      return errorResponse(
        'Cannot delete availability slot with upcoming bookings',
        'HAS_UPCOMING_BOOKINGS',
        409
      )
    }

    // Remove the slot
    allSlots.splice(slotIndex, 1)

    return successResponse({
      message: 'Availability slot deleted successfully'
    })

  } catch (error) {
    console.error('Availability slot deletion error:', error)
    return errorResponse('Failed to delete availability slot', 'DELETION_ERROR', 500)
  }
}
