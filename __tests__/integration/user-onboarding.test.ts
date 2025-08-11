/**
 * User Onboarding Integration Tests
 * Tests complete user onboarding workflow from registration to profile completion
 */

import { APITestHelper, TEST_USERS, generateTestProfile, sleep } from './setup';

describe('User Onboarding Integration', () => {
  let api: APITestHelper;

  beforeAll(() => {
    api = new APITestHelper();
  });

  describe('Complete Onboarding Flow', () => {
    it('should complete full onboarding workflow', async () => {
      const testUser = {
        email: 'onboarding@testcompany.com',
        password: 'SecurePassword123!',
        name: 'Onboarding Test User',
        role: 'mentee' as const,
      };

      // Step 1: Email validation
      const validateResponse = await api.validateAuth(testUser.email);
      expect(validateResponse.status).toBe(200);
      expect(validateResponse.data.success).toBe(true);

      // Step 2: User registration
      const signupResponse = await api.signup(testUser);
      expect(signupResponse.status).toBe(201);
      expect(signupResponse.data.success).toBe(true);
      
      const newUserId = signupResponse.data.data.user.id;
      const userToken = signupResponse.data.data.token;

      // Step 3: Initial profile setup
      const profileData = generateTestProfile({
        bio: 'I am a startup CEO looking for mentorship in scaling my company.',
        experience: 'Mid-level',
        location: 'Austin, TX',
        timezone: 'America/Chicago',
        tags: ['startup', 'scaling', 'leadership'],
        preferences: {
          meetingTypes: ['video', 'phone'],
          sessionLengths: [30, 60],
          industries: ['technology', 'healthcare'],
        },
      });

      const updateProfileResponse = await api.updateProfile(newUserId, profileData, userToken);
      expect(updateProfileResponse.status).toBe(200);
      expect(updateProfileResponse.data.success).toBe(true);

      // Step 4: Set availability
      const availabilityData = {
        slots: [
          {
            dayOfWeek: 1, // Monday
            startTime: '09:00',
            endTime: '12:00',
            timezone: 'America/Chicago',
            isRecurring: true,
          },
          {
            dayOfWeek: 3, // Wednesday
            startTime: '14:00',
            endTime: '17:00',
            timezone: 'America/Chicago',
            isRecurring: true,
          },
        ],
      };

      const availabilityResponse = await api.makeRequest('/api/availability', {
        method: 'PUT',
        body: availabilityData,
        token: userToken,
      });
      expect(availabilityResponse.status).toBe(200);
      expect(availabilityResponse.data.success).toBe(true);

      // Step 5: Profile enrichment (LinkedIn simulation)
      const enrichResponse = await api.makeRequest(`/api/profiles/${newUserId}/enrich`, {
        method: 'POST',
        body: { source: 'linkedin' },
        token: userToken,
      });
      expect(enrichResponse.status).toBe(200);
      expect(enrichResponse.data.success).toBe(true);

      // Step 6: Add profile tags with AI suggestions
      const tagsResponse = await api.makeRequest(`/api/profiles/${newUserId}/tags`, {
        method: 'POST',
        body: { tags: ['entrepreneurship', 'product-management'] },
        token: userToken,
      });
      expect(tagsResponse.status).toBe(200);
      expect(tagsResponse.data.success).toBe(true);

      // Step 7: Verify profile completeness
      const finalProfileResponse = await api.getProfile(newUserId, userToken);
      expect(finalProfileResponse.status).toBe(200);
      expect(finalProfileResponse.data.success).toBe(true);
      
      const profile = finalProfileResponse.data.data;
      expect(profile.completeness.score).toBeGreaterThan(70); // Should be well-populated
      expect(profile.tags.length).toBeGreaterThan(2);
      expect(profile.bio).toBeTruthy();
      expect(profile.location).toBeTruthy();
    });

    it('should handle mentor onboarding with expertise areas', async () => {
      const mentorUser = {
        email: 'mentor.onboarding@company.com',
        password: 'SecurePassword123!',
        name: 'Mentor Test User',
        role: 'mentor' as const,
      };

      // Complete basic signup
      const signupResponse = await api.signup(mentorUser);
      const userId = signupResponse.data.data.user.id;
      const token = signupResponse.data.data.token;

      // Mentor-specific profile setup
      const mentorProfile = generateTestProfile({
        role: 'mentor',
        bio: 'Senior VP of Engineering with 15+ years experience scaling tech teams.',
        experience: 'Senior',
        expertise: ['engineering', 'leadership', 'team-building', 'architecture'],
        tags: ['engineering', 'leadership', 'scaling', 'architecture'],
        mentoring: {
          specialties: ['Technical Leadership', 'Team Scaling', 'System Architecture'],
          maxMentees: 5,
          sessionPreferences: ['1-on-1', 'group'],
        },
      });

      const updateResponse = await api.updateProfile(userId, mentorProfile, token);
      expect(updateResponse.status).toBe(200);

      // Verify mentor-specific fields
      const profileResponse = await api.getProfile(userId, token);
      const profile = profileResponse.data.data;
      expect(profile.role).toBe('mentor');
      expect(profile.expertise).toContain('engineering');
      expect(profile.mentoring).toBeDefined();
    });
  });

  describe('Profile Completion Tracking', () => {
    it('should track profile completion score accurately', async () => {
      const token = TEST_USERS.ALEX.token;
      const userId = TEST_USERS.ALEX.id;

      // Get initial profile state
      const initialResponse = await api.getProfile(userId, token);
      const initialScore = initialResponse.data.data.completeness.score;

      // Add missing fields progressively
      await api.updateProfile(userId, { bio: 'Updated bio for testing' }, token);
      
      const updatedResponse = await api.getProfile(userId, token);
      const updatedScore = updatedResponse.data.data.completeness.score;
      
      expect(updatedScore).toBeGreaterThanOrEqual(initialScore);
    });

    it('should provide completion suggestions', async () => {
      const token = TEST_USERS.ALEX.token;
      const userId = TEST_USERS.ALEX.id;

      const profileResponse = await api.getProfile(userId, token);
      const completeness = profileResponse.data.data.completeness;
      
      expect(completeness).toHaveProperty('score');
      expect(completeness).toHaveProperty('suggestions');
      expect(Array.isArray(completeness.suggestions)).toBe(true);
    });
  });

  describe('Profile Tag Management', () => {
    it('should handle tag operations during onboarding', async () => {
      const token = TEST_USERS.ALEX.token;
      const userId = TEST_USERS.ALEX.id;

      // Get AI tag suggestions
      const suggestionsResponse = await api.makeRequest(`/api/profiles/${userId}/tags`, {
        token,
      });
      expect(suggestionsResponse.status).toBe(200);
      expect(suggestionsResponse.data.data.suggestions).toBeDefined();

      // Add multiple tags
      const addTagsResponse = await api.makeRequest(`/api/profiles/${userId}/tags`, {
        method: 'POST',
        body: { tags: ['onboarding-test', 'integration-testing'] },
        token,
      });
      expect(addTagsResponse.status).toBe(200);

      // Verify tags were added
      const profileResponse = await api.getProfile(userId, token);
      const tags = profileResponse.data.data.tags;
      expect(tags.some((tag: any) => tag.name === 'onboarding-test')).toBe(true);
      expect(tags.some((tag: any) => tag.name === 'integration-testing')).toBe(true);

      // Remove a tag
      const removeTagResponse = await api.makeRequest(`/api/profiles/${userId}/tags`, {
        method: 'DELETE',
        body: { tag: 'onboarding-test' },
        token,
      });
      expect(removeTagResponse.status).toBe(200);
    });
  });

  describe('Availability Setup', () => {
    it('should handle availability configuration during onboarding', async () => {
      const token = TEST_USERS.SARAH.token;

      // Set up comprehensive availability
      const availabilityData = {
        slots: [
          { dayOfWeek: 1, startTime: '09:00', endTime: '12:00', timezone: 'America/Chicago' },
          { dayOfWeek: 2, startTime: '14:00', endTime: '17:00', timezone: 'America/Chicago' },
          { dayOfWeek: 4, startTime: '10:00', endTime: '15:00', timezone: 'America/Chicago' },
        ],
      };

      const setAvailabilityResponse = await api.makeRequest('/api/availability', {
        method: 'PUT',
        body: availabilityData,
        token,
      });
      expect(setAvailabilityResponse.status).toBe(200);

      // Verify availability was set
      const getAvailabilityResponse = await api.getAvailability(token);
      expect(getAvailabilityResponse.status).toBe(200);
      expect(getAvailabilityResponse.data.data.length).toBe(3);
    });

    it('should validate availability time conflicts', async () => {
      const token = TEST_USERS.SARAH.token;

      // Try to set overlapping availability
      const conflictingData = {
        dayOfWeek: 1,
        startTime: '10:00',
        endTime: '14:00',
        timezone: 'America/Chicago',
      };

      const conflictResponse = await api.createAvailability(conflictingData, token);
      // Should either merge with existing or show validation warning
      expect([200, 400]).toContain(conflictResponse.status);
    });
  });

  describe('Profile Analytics and Insights', () => {
    it('should generate profile analytics after onboarding', async () => {
      const token = TEST_USERS.SARAH.token;
      const userId = TEST_USERS.SARAH.id;

      const analyticsResponse = await api.makeRequest(`/api/profiles/${userId}/analytics`, {
        token,
      });
      expect(analyticsResponse.status).toBe(200);
      expect(analyticsResponse.data.success).toBe(true);
      
      const analytics = analyticsResponse.data.data;
      expect(analytics).toHaveProperty('profileViews');
      expect(analytics).toHaveProperty('matchRate');
      expect(analytics).toHaveProperty('completenessScore');
    });

    it('should track onboarding funnel metrics', async () => {
      // This would typically be tracked in analytics/admin endpoints
      const token = TEST_USERS.ADMIN.token;
      
      // Check for onboarding-related audit logs
      const auditResponse = await api.getAuditLogs(token, {
        action: 'profile_created',
        limit: '10',
      });
      expect(auditResponse.status).toBe(200);
      expect(auditResponse.data.success).toBe(true);
    });
  });

  describe('Error Handling During Onboarding', () => {
    it('should handle invalid profile data gracefully', async () => {
      const token = TEST_USERS.ALEX.token;
      const userId = TEST_USERS.ALEX.id;

      const invalidData = {
        email: 'invalid-email', // Invalid email format
        experience: 'InvalidLevel', // Invalid experience level
        tags: 'should-be-array', // Invalid tag format
      };

      const response = await api.updateProfile(userId, invalidData, token);
      expect(response.status).toBe(400);
      expect(response.data.success).toBe(false);
      expect(response.data.error.code).toBe('VALIDATION_ERROR');
    });

    it('should handle partial onboarding state gracefully', async () => {
      // Test accessing features with incomplete profile
      const incompleteUser = {
        email: 'incomplete@test.com',
        password: 'SecurePassword123!',
        name: 'Incomplete User',
        role: 'mentee' as const,
      };

      const signupResponse = await api.signup(incompleteUser);
      const token = signupResponse.data.data.token;

      // Try to get matches with incomplete profile
      const matchesResponse = await api.getMatches(token);
      expect(matchesResponse.status).toBe(200); // Should work but may return limited results
    });
  });
});
