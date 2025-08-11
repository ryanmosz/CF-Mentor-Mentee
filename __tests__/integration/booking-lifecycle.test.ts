/**
 * Booking Lifecycle Integration Tests
 * Tests complete booking workflow from creation to completion with feedback
 */

import { APITestHelper, TEST_USERS, generateTestBooking, sleep } from './setup';

describe('Booking Lifecycle Integration', () => {
  let api: APITestHelper;

  beforeAll(() => {
    api = new APITestHelper();
  });

  describe('Complete Booking Workflow', () => {
    it('should complete full booking lifecycle', async () => {
      const menteeToken = TEST_USERS.ALEX.token;
      const mentorToken = TEST_USERS.SARAH.token;
      const mentorId = TEST_USERS.SARAH.id;
      const menteeId = TEST_USERS.ALEX.id;

      // Step 1: Check mentor availability
      const availabilityResponse = await api.makeRequest('/api/availability', {
        token: mentorToken,
      });
      expect(availabilityResponse.status).toBe(200);
      expect(availabilityResponse.data.success).toBe(true);

      // Step 2: Create booking request
      const bookingData = generateTestBooking(mentorId, menteeId, {
        startTime: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(), // 2 days from now
        endTime: new Date(Date.now() + 49 * 60 * 60 * 1000).toISOString(), // 1 hour meeting
        agenda: 'Discuss scaling engineering teams and technical leadership',
        notes: 'First mentoring session - introduction and goal setting',
        type: 'video',
      });

      const createBookingResponse = await api.createBooking(bookingData, menteeToken);
      expect(createBookingResponse.status).toBe(201);
      expect(createBookingResponse.data.success).toBe(true);
      
      const bookingId = createBookingResponse.data.data.id;
      expect(bookingId).toBeDefined();

      // Step 3: Verify booking appears in both users' calendars
      const menteeBookingsResponse = await api.getBookings(menteeToken, {
        status: 'confirmed',
      });
      expect(menteeBookingsResponse.status).toBe(200);
      
      const mentorBookingsResponse = await api.getBookings(mentorToken, {
        status: 'confirmed',
      });
      expect(mentorBookingsResponse.status).toBe(200);

      // Verify booking exists in both calendars
      const menteeBookings = menteeBookingsResponse.data.data;
      const mentorBookings = mentorBookingsResponse.data.data;
      
      expect(menteeBookings.some((b: any) => b.id === bookingId)).toBe(true);
      expect(mentorBookings.some((b: any) => b.id === bookingId)).toBe(true);

      // Step 4: Simulate meeting completion and feedback submission
      // Update booking status to completed (would normally happen automatically)
      const completeBookingResponse = await api.makeRequest(`/api/bookings/${bookingId}`, {
        method: 'PATCH',
        body: { status: 'completed' },
        token: mentorToken,
      });
      expect(completeBookingResponse.status).toBe(200);

      // Step 5: Submit feedback from mentee
      const menteeFeedback = {
        rating: 5,
        feedback: 'Excellent session! Sarah provided great insights on scaling teams.',
        topics: ['Technical Leadership', 'Team Scaling', 'Career Growth'],
        wouldRecommend: true,
        helpfulnessRating: 5,
        preparationRating: 5,
      };

      const submitFeedbackResponse = await api.submitFeedback(
        bookingId,
        menteeFeedback,
        menteeToken
      );
      expect(submitFeedbackResponse.status).toBe(201);
      expect(submitFeedbackResponse.data.success).toBe(true);

      // Step 6: Submit feedback from mentor
      const mentorFeedback = {
        rating: 4,
        feedback: 'Great mentee - well-prepared and thoughtful questions.',
        topics: ['Technical Leadership', 'Team Scaling'],
        engagement: 'high',
        preparation: 'excellent',
        followUpNeeded: true,
      };

      const mentorFeedbackResponse = await api.submitFeedback(
        bookingId,
        mentorFeedback,
        mentorToken
      );
      expect(mentorFeedbackResponse.status).toBe(201);

      // Step 7: Verify feedback is recorded
      const getFeedbackResponse = await api.makeRequest(`/api/bookings/${bookingId}/feedback`, {
        token: menteeToken,
      });
      expect(getFeedbackResponse.status).toBe(200);
      expect(getFeedbackResponse.data.success).toBe(true);
      
      const feedback = getFeedbackResponse.data.data;
      expect(feedback.mentee).toBeDefined();
      expect(feedback.mentor).toBeDefined();
      expect(feedback.mentee.rating).toBe(5);
      expect(feedback.mentor.rating).toBe(4);

      // Step 8: Verify reputation updates
      const mentorReputationResponse = await api.getReputation(mentorToken, mentorId);
      expect(mentorReputationResponse.status).toBe(200);
      
      const menteeReputationResponse = await api.getReputation(menteeToken, menteeId);
      expect(menteeReputationResponse.status).toBe(200);

      // Both users should have reputation data
      expect(mentorReputationResponse.data.data.score).toBeGreaterThan(0);
      expect(menteeReputationResponse.data.data.score).toBeGreaterThan(0);
    });

    it('should handle booking modifications within 24-hour window', async () => {
      const menteeToken = TEST_USERS.ALEX.token;
      const mentorId = TEST_USERS.SARAH.id;
      const menteeId = TEST_USERS.ALEX.id;

      // Create booking for 48+ hours in future
      const originalBookingData = generateTestBooking(mentorId, menteeId, {
        startTime: new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString(), // 3 days from now
        endTime: new Date(Date.now() + 73 * 60 * 60 * 1000).toISOString(),
      });

      const createResponse = await api.createBooking(originalBookingData, menteeToken);
      expect(createResponse.status).toBe(201);
      
      const bookingId = createResponse.data.data.id;

      // Modify booking (should be allowed)
      const modificationResponse = await api.makeRequest(`/api/bookings/${bookingId}`, {
        method: 'PATCH',
        body: {
          agenda: 'Updated agenda - focus on system architecture',
          notes: 'Updated notes for the session',
        },
        token: menteeToken,
      });
      expect(modificationResponse.status).toBe(200);

      // Verify modification was applied
      const updatedBookingResponse = await api.makeRequest(`/api/bookings/${bookingId}`, {
        token: menteeToken,
      });
      expect(updatedBookingResponse.status).toBe(200);
      expect(updatedBookingResponse.data.data.agenda).toContain('system architecture');
    });

    it('should prevent modifications within 24-hour window', async () => {
      const menteeToken = TEST_USERS.ALEX.token;
      const mentorId = TEST_USERS.SARAH.id;
      const menteeId = TEST_USERS.ALEX.id;

      // Create booking for near future (within 24 hours)
      const nearFutureBooking = generateTestBooking(mentorId, menteeId, {
        startTime: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString(), // 12 hours from now
        endTime: new Date(Date.now() + 13 * 60 * 60 * 1000).toISOString(),
      });

      const createResponse = await api.createBooking(nearFutureBooking, menteeToken);
      expect(createResponse.status).toBe(201);
      
      const bookingId = createResponse.data.data.id;

      // Try to modify booking (should be prevented)
      const modificationResponse = await api.makeRequest(`/api/bookings/${bookingId}`, {
        method: 'PATCH',
        body: { agenda: 'Attempted modification' },
        token: menteeToken,
      });
      expect(modificationResponse.status).toBe(400);
      expect(modificationResponse.data.error.code).toBe('MODIFICATION_WINDOW_EXPIRED');
    });
  });

  describe('Booking Conflict Detection', () => {
    it('should detect and prevent scheduling conflicts', async () => {
      const menteeToken = TEST_USERS.ALEX.token;
      const mentorToken = TEST_USERS.SARAH.token;
      const mentorId = TEST_USERS.SARAH.id;
      const menteeId = TEST_USERS.ALEX.id;

      const baseTime = new Date(Date.now() + 96 * 60 * 60 * 1000); // 4 days from now

      // Create first booking
      const firstBooking = generateTestBooking(mentorId, menteeId, {
        startTime: baseTime.toISOString(),
        endTime: new Date(baseTime.getTime() + 60 * 60 * 1000).toISOString(), // 1 hour
      });

      const firstResponse = await api.createBooking(firstBooking, menteeToken);
      expect(firstResponse.status).toBe(201);

      // Try to create overlapping booking
      const conflictingBooking = generateTestBooking(mentorId, menteeId, {
        startTime: new Date(baseTime.getTime() + 30 * 60 * 1000).toISOString(), // 30 min overlap
        endTime: new Date(baseTime.getTime() + 90 * 60 * 1000).toISOString(),
      });

      const conflictResponse = await api.createBooking(conflictingBooking, menteeToken);
      expect(conflictResponse.status).toBe(409);
      expect(conflictResponse.data.error.code).toBe('SCHEDULING_CONFLICT');
    });

    it('should respect mentor availability constraints', async () => {
      const menteeToken = TEST_USERS.ALEX.token;
      const mentorToken = TEST_USERS.SARAH.token;
      const mentorId = TEST_USERS.SARAH.id;
      const menteeId = TEST_USERS.ALEX.id;

      // Try to book outside mentor's available hours
      const unavailableTime = new Date();
      unavailableTime.setDate(unavailableTime.getDate() + 2);
      unavailableTime.setHours(2, 0, 0, 0); // 2 AM (likely outside availability)

      const unavailableBooking = generateTestBooking(mentorId, menteeId, {
        startTime: unavailableTime.toISOString(),
        endTime: new Date(unavailableTime.getTime() + 60 * 60 * 1000).toISOString(),
      });

      const unavailableResponse = await api.createBooking(unavailableBooking, menteeToken);
      expect(unavailableResponse.status).toBe(400);
      expect(unavailableResponse.data.error.code).toBe('MENTOR_UNAVAILABLE');
    });
  });

  describe('Booking Analytics and Reporting', () => {
    it('should provide booking analytics', async () => {
      const menteeToken = TEST_USERS.ALEX.token;
      const mentorToken = TEST_USERS.SARAH.token;

      // Get booking analytics for both users
      const menteeAnalyticsResponse = await api.makeRequest('/api/bookings/analytics', {
        token: menteeToken,
      });
      expect(menteeAnalyticsResponse.status).toBe(200);
      expect(menteeAnalyticsResponse.data.success).toBe(true);

      const mentorAnalyticsResponse = await api.makeRequest('/api/bookings/analytics', {
        token: mentorToken,
      });
      expect(mentorAnalyticsResponse.status).toBe(200);

      // Verify analytics data structure
      const menteeAnalytics = menteeAnalyticsResponse.data.data;
      expect(menteeAnalytics).toHaveProperty('totalBookings');
      expect(menteeAnalytics).toHaveProperty('completedSessions');
      expect(menteeAnalytics).toHaveProperty('averageRating');
      expect(menteeAnalytics).toHaveProperty('upcomingBookings');
    });

    it('should track booking completion rates', async () => {
      const adminToken = TEST_USERS.ADMIN.token;

      // Get admin-level booking analytics
      const adminAnalyticsResponse = await api.makeRequest('/api/admin/analytics?metric=bookings', {
        token: adminToken,
      });
      expect(adminAnalyticsResponse.status).toBe(200);
      
      const analytics = adminAnalyticsResponse.data.data;
      expect(analytics).toHaveProperty('completionRate');
      expect(analytics).toHaveProperty('averageSessionLength');
      expect(analytics).toHaveProperty('popularTimeSlots');
    });
  });

  describe('Cancellation and Rescheduling', () => {
    it('should handle booking cancellations', async () => {
      const menteeToken = TEST_USERS.ALEX.token;
      const mentorId = TEST_USERS.SARAH.id;
      const menteeId = TEST_USERS.ALEX.id;

      // Create booking for future
      const bookingData = generateTestBooking(mentorId, menteeId, {
        startTime: new Date(Date.now() + 120 * 60 * 60 * 1000).toISOString(), // 5 days from now
        endTime: new Date(Date.now() + 121 * 60 * 60 * 1000).toISOString(),
      });

      const createResponse = await api.createBooking(bookingData, menteeToken);
      expect(createResponse.status).toBe(201);
      
      const bookingId = createResponse.data.data.id;

      // Cancel the booking
      const cancelResponse = await api.makeRequest(`/api/bookings/${bookingId}`, {
        method: 'PATCH',
        body: { 
          status: 'cancelled',
          cancellationReason: 'Schedule conflict',
        },
        token: menteeToken,
      });
      expect(cancelResponse.status).toBe(200);

      // Verify cancellation
      const bookingResponse = await api.makeRequest(`/api/bookings/${bookingId}`, {
        token: menteeToken,
      });
      expect(bookingResponse.data.data.status).toBe('cancelled');
    });

    it('should handle rescheduling requests', async () => {
      const menteeToken = TEST_USERS.ALEX.token;
      const mentorId = TEST_USERS.SARAH.id;
      const menteeId = TEST_USERS.ALEX.id;

      // Create original booking
      const originalBooking = generateTestBooking(mentorId, menteeId, {
        startTime: new Date(Date.now() + 144 * 60 * 60 * 1000).toISOString(), // 6 days from now
        endTime: new Date(Date.now() + 145 * 60 * 60 * 1000).toISOString(),
      });

      const createResponse = await api.createBooking(originalBooking, menteeToken);
      expect(createResponse.status).toBe(201);
      
      const bookingId = createResponse.data.data.id;

      // Reschedule to new time
      const rescheduleResponse = await api.makeRequest(`/api/bookings/${bookingId}`, {
        method: 'PATCH',
        body: {
          startTime: new Date(Date.now() + 168 * 60 * 60 * 1000).toISOString(), // 7 days from now
          endTime: new Date(Date.now() + 169 * 60 * 60 * 1000).toISOString(),
          rescheduleReason: 'Travel conflict resolved',
        },
        token: menteeToken,
      });
      expect(rescheduleResponse.status).toBe(200);

      // Verify rescheduling
      const updatedBookingResponse = await api.makeRequest(`/api/bookings/${bookingId}`, {
        token: menteeToken,
      });
      const updatedBooking = updatedBookingResponse.data.data;
      expect(new Date(updatedBooking.startTime).getTime())
        .toBeGreaterThan(new Date(originalBooking.startTime).getTime());
    });
  });

  describe('Notification and Communication', () => {
    it('should track notification delivery for bookings', async () => {
      const adminToken = TEST_USERS.ADMIN.token;

      // Check audit logs for booking notifications
      const auditResponse = await api.getAuditLogs(adminToken, {
        action: 'notification_sent',
        resource: 'booking',
        limit: '10',
      });

      expect(auditResponse.status).toBe(200);
      expect(auditResponse.data.success).toBe(true);
      
      // Should have notification logs
      const logs = auditResponse.data.data;
      expect(Array.isArray(logs)).toBe(true);
    });
  });

  describe('Error Handling and Edge Cases', () => {
    it('should handle invalid booking data', async () => {
      const menteeToken = TEST_USERS.ALEX.token;

      const invalidBooking = {
        mentorId: 'invalid-id',
        menteeId: TEST_USERS.ALEX.id,
        startTime: 'invalid-date',
        endTime: 'also-invalid',
        agenda: '', // Empty agenda
      };

      const invalidResponse = await api.createBooking(invalidBooking, menteeToken);
      expect(invalidResponse.status).toBe(400);
      expect(invalidResponse.data.success).toBe(false);
      expect(invalidResponse.data.error.code).toBe('VALIDATION_ERROR');
    });

    it('should handle bookings with non-existent users', async () => {
      const menteeToken = TEST_USERS.ALEX.token;

      const nonExistentUserBooking = generateTestBooking(
        'non-existent-mentor-id',
        TEST_USERS.ALEX.id
      );

      const response = await api.createBooking(nonExistentUserBooking, menteeToken);
      expect(response.status).toBe(404);
      expect(response.data.error.code).toBe('MENTOR_NOT_FOUND');
    });

    it('should handle past date bookings', async () => {
      const menteeToken = TEST_USERS.ALEX.token;

      const pastBooking = generateTestBooking(
        TEST_USERS.SARAH.id,
        TEST_USERS.ALEX.id,
        {
          startTime: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // Yesterday
          endTime: new Date(Date.now() - 23 * 60 * 60 * 1000).toISOString(),
        }
      );

      const response = await api.createBooking(pastBooking, menteeToken);
      expect(response.status).toBe(400);
      expect(response.data.error.code).toBe('INVALID_BOOKING_TIME');
    });
  });
});
