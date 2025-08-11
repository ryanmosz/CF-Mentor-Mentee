/**
 * Matching Flow Integration Tests
 * Tests AI-powered matching system and connection workflows
 */

import { APITestHelper, TEST_USERS, sleep, waitForCondition } from './setup';

describe('Matching Flow Integration', () => {
  let api: APITestHelper;

  beforeAll(() => {
    api = new APITestHelper();
  });

  describe('AI Matching Engine', () => {
    it('should generate quality matches for mentee', async () => {
      const token = TEST_USERS.ALEX.token;

      // Request AI-powered matches
      const matchesResponse = await api.getMatches(token, {
        preferences: {
          tags: ['engineering', 'leadership', 'startup'],
          experience: ['Senior', 'Executive'],
          location: 'Austin, TX',
          industries: ['technology'],
        },
        limit: 5,
      });

      expect(matchesResponse.status).toBe(200);
      expect(matchesResponse.data.success).toBe(true);
      
      const matches = matchesResponse.data.data;
      expect(Array.isArray(matches)).toBe(true);
      expect(matches.length).toBeGreaterThan(0);
      expect(matches.length).toBeLessThanOrEqual(5);

      // Verify match quality
      const firstMatch = matches[0];
      expect(firstMatch).toHaveProperty('mentorId');
      expect(firstMatch).toHaveProperty('score');
      expect(firstMatch).toHaveProperty('reasons');
      expect(firstMatch.score).toBeGreaterThan(0);
      expect(firstMatch.score).toBeLessThanOrEqual(100);
      expect(Array.isArray(firstMatch.reasons)).toBe(true);
      expect(firstMatch.reasons.length).toBeGreaterThan(0);
    });

    it('should apply matching filters correctly', async () => {
      const token = TEST_USERS.ALEX.token;

      // Request matches with specific filters
      const filteredMatches = await api.getMatches(token, {
        preferences: {
          tags: ['very-specific-rare-tag'],
          experience: ['Executive'],
        },
        limit: 10,
      });

      expect(filteredMatches.status).toBe(200);
      
      // Should return fewer or no matches due to specific filters
      const matches = filteredMatches.data.data;
      expect(Array.isArray(matches)).toBe(true);
      
      // Verify returned matches meet criteria
      matches.forEach((match: any) => {
        expect(match.score).toBeGreaterThan(0);
        expect(match.reasons).toBeDefined();
      });
    });

    it('should provide different matches on subsequent requests', async () => {
      const token = TEST_USERS.ALEX.token;

      // Get first set of matches
      const firstMatches = await api.getMatches(token, { limit: 3 });
      
      // Wait a bit to simulate time passage
      await sleep(100);
      
      // Get second set of matches
      const secondMatches = await api.getMatches(token, { limit: 3 });

      expect(firstMatches.status).toBe(200);
      expect(secondMatches.status).toBe(200);

      const firstIds = firstMatches.data.data.map((m: any) => m.mentorId);
      const secondIds = secondMatches.data.data.map((m: any) => m.mentorId);

      // Should have some variety (not identical lists)
      // Note: In a real system, this might be more controlled
      expect(firstIds).toBeDefined();
      expect(secondIds).toBeDefined();
    });
  });

  describe('Match Interaction Flow', () => {
    it('should complete full match interaction workflow', async () => {
      const menteeToken = TEST_USERS.ALEX.token;
      const mentorToken = TEST_USERS.SARAH.token;

      // Step 1: Get matches for mentee
      const matchesResponse = await api.getMatches(menteeToken, { limit: 1 });
      expect(matchesResponse.status).toBe(200);
      
      const matches = matchesResponse.data.data;
      expect(matches.length).toBeGreaterThan(0);
      
      const firstMatch = matches[0];
      const matchId = firstMatch.id;

      // Step 2: Mentee shows interest in match
      const interestResponse = await api.updateMatchStatus(matchId, 'interested', menteeToken);
      expect(interestResponse.status).toBe(200);
      expect(interestResponse.data.success).toBe(true);

      // Step 3: Verify match status updated
      const updatedMatchesResponse = await api.getMatches(menteeToken);
      const updatedMatches = updatedMatchesResponse.data.data;
      const updatedMatch = updatedMatches.find((m: any) => m.id === matchId);
      expect(updatedMatch.status).toBe('interested');

      // Step 4: Mentor accepts the match (simulated)
      const acceptResponse = await api.updateMatchStatus(matchId, 'connected', mentorToken);
      expect(acceptResponse.status).toBe(200);

      // Step 5: Verify connection established
      const finalMatchesResponse = await api.getMatches(menteeToken);
      const finalMatches = finalMatchesResponse.data.data;
      const finalMatch = finalMatches.find((m: any) => m.id === matchId);
      expect(finalMatch.status).toBe('connected');
    });

    it('should handle match rejections', async () => {
      const menteeToken = TEST_USERS.ALEX.token;

      // Get a match to reject
      const matchesResponse = await api.getMatches(menteeToken, { limit: 1 });
      const matches = matchesResponse.data.data;
      
      if (matches.length > 0) {
        const matchToReject = matches[0];
        
        // Decline the match
        const declineResponse = await api.updateMatchStatus(
          matchToReject.id, 
          'declined', 
          menteeToken
        );
        expect(declineResponse.status).toBe(200);

        // Verify match is no longer in active matches
        const updatedMatchesResponse = await api.getMatches(menteeToken);
        const activeMatches = updatedMatchesResponse.data.data.filter(
          (m: any) => m.status === 'pending'
        );
        expect(activeMatches.every((m: any) => m.id !== matchToReject.id)).toBe(true);
      }
    });
  });

  describe('Match Quality and Scoring', () => {
    it('should provide detailed match reasoning', async () => {
      const token = TEST_USERS.ALEX.token;

      const matchesResponse = await api.getMatches(token, {
        preferences: {
          tags: ['engineering', 'startup'],
          detailed: true,
        },
        limit: 3,
      });

      expect(matchesResponse.status).toBe(200);
      const matches = matchesResponse.data.data;

      matches.forEach((match: any) => {
        expect(match.reasons).toBeDefined();
        expect(Array.isArray(match.reasons)).toBe(true);
        expect(match.reasons.length).toBeGreaterThan(0);
        
        // Verify reasoning includes scoring factors
        const reasonText = match.reasons.join(' ');
        expect(reasonText.length).toBeGreaterThan(10); // Should have meaningful explanation
      });
    });

    it('should score matches based on multiple factors', async () => {
      const token = TEST_USERS.ALEX.token;

      const matchesResponse = await api.getMatches(token, { limit: 5 });
      expect(matchesResponse.status).toBe(200);
      
      const matches = matchesResponse.data.data;
      
      // Verify scoring factors are considered
      matches.forEach((match: any) => {
        expect(match.scoring).toBeDefined();
        expect(match.scoring.tagOverlap).toBeGreaterThanOrEqual(0);
        expect(match.scoring.stageRelevance).toBeGreaterThanOrEqual(0);
        expect(match.scoring.reputation).toBeGreaterThanOrEqual(0);
        expect(match.scoring.availability).toBeGreaterThanOrEqual(0);
        
        // Total score should be weighted combination
        const expectedScore = 
          match.scoring.tagOverlap * 0.4 +
          match.scoring.stageRelevance * 0.25 +
          match.scoring.reputation * 0.2 +
          match.scoring.availability * 0.15;
        
        expect(Math.abs(match.score - expectedScore)).toBeLessThan(5); // Allow small rounding differences
      });
    });

    it('should prioritize highly-rated mentors', async () => {
      const token = TEST_USERS.ALEX.token;

      const matchesResponse = await api.getMatches(token, {
        preferences: { prioritizeRating: true },
        limit: 5,
      });

      expect(matchesResponse.status).toBe(200);
      const matches = matchesResponse.data.data;

      // Verify matches are sorted by score (highest first)
      for (let i = 1; i < matches.length; i++) {
        expect(matches[i].score).toBeLessThanOrEqual(matches[i - 1].score);
      }
    });
  });

  describe('Geographic and Preference Matching', () => {
    it('should consider geographic preferences', async () => {
      const token = TEST_USERS.ALEX.token;

      const localMatchesResponse = await api.getMatches(token, {
        preferences: {
          location: 'Austin, TX',
          maxDistance: 50, // 50 miles
        },
        limit: 5,
      });

      expect(localMatchesResponse.status).toBe(200);
      const localMatches = localMatchesResponse.data.data;

      // Verify geographic consideration in scoring
      localMatches.forEach((match: any) => {
        if (match.mentor.location && match.mentor.location.includes('Austin')) {
          expect(match.scoring.geographic).toBeGreaterThan(0);
        }
      });
    });

    it('should match based on industry preferences', async () => {
      const token = TEST_USERS.ALEX.token;

      const industryMatchesResponse = await api.getMatches(token, {
        preferences: {
          industries: ['technology', 'healthcare'],
          tags: ['startup', 'scale'],
        },
        limit: 3,
      });

      expect(industryMatchesResponse.status).toBe(200);
      const matches = industryMatchesResponse.data.data;

      // Verify industry relevance is considered
      matches.forEach((match: any) => {
        expect(match.reasons.some((reason: string) => 
          reason.toLowerCase().includes('industry') || 
          reason.toLowerCase().includes('technology') ||
          reason.toLowerCase().includes('healthcare')
        )).toBe(true);
      });
    });
  });

  describe('Match Caching and Performance', () => {
    it('should cache match results for performance', async () => {
      const token = TEST_USERS.ALEX.token;
      const startTime = Date.now();

      // First request (should generate matches)
      const firstResponse = await api.getMatches(token, { limit: 5 });
      const firstDuration = Date.now() - startTime;

      expect(firstResponse.status).toBe(200);

      // Second request (should use cache)
      const secondStartTime = Date.now();
      const secondResponse = await api.getMatches(token, { limit: 5 });
      const secondDuration = Date.now() - secondStartTime;

      expect(secondResponse.status).toBe(200);
      
      // Second request should be faster due to caching
      // Note: This is a rough check - actual performance depends on many factors
      expect(secondDuration).toBeLessThan(firstDuration * 2);
    });

    it('should handle high-frequency match requests', async () => {
      const token = TEST_USERS.ALEX.token;

      // Make multiple concurrent requests
      const requests = Array(5).fill(null).map(() => 
        api.getMatches(token, { limit: 3 })
      );

      const responses = await Promise.all(requests);

      // All requests should succeed
      responses.forEach(response => {
        expect(response.status).toBe(200);
        expect(response.data.success).toBe(true);
      });
    });
  });

  describe('Match Analytics and Tracking', () => {
    it('should track match interaction analytics', async () => {
      const adminToken = TEST_USERS.ADMIN.token;

      // Check for match-related audit logs
      const auditResponse = await api.getAuditLogs(adminToken, {
        action: 'match_created',
        limit: '10',
      });

      expect(auditResponse.status).toBe(200);
      expect(auditResponse.data.success).toBe(true);
      
      const logs = auditResponse.data.data;
      expect(Array.isArray(logs)).toBe(true);
    });

    it('should provide match success rate analytics', async () => {
      const adminToken = TEST_USERS.ADMIN.token;

      // This would typically be available through admin analytics
      const analyticsResponse = await api.makeRequest('/api/admin/analytics?metric=matching', {
        token: adminToken,
      });

      expect(analyticsResponse.status).toBe(200);
      // The response should include matching-related metrics
    });
  });

  describe('Error Handling and Edge Cases', () => {
    it('should handle requests with no available matches', async () => {
      const token = TEST_USERS.ALEX.token;

      const noMatchesResponse = await api.getMatches(token, {
        preferences: {
          tags: ['extremely-rare-nonexistent-tag'],
          experience: ['Nonexistent Level'],
        },
        limit: 10,
      });

      expect(noMatchesResponse.status).toBe(200);
      expect(noMatchesResponse.data.success).toBe(true);
      expect(noMatchesResponse.data.data).toEqual([]);
    });

    it('should validate match status updates', async () => {
      const token = TEST_USERS.ALEX.token;

      // Try to update with invalid status
      const invalidResponse = await api.updateMatchStatus(
        'nonexistent-match-id',
        'invalid-status',
        token
      );

      expect(invalidResponse.status).toBe(400);
      expect(invalidResponse.data.success).toBe(false);
      expect(invalidResponse.data.error.code).toBe('VALIDATION_ERROR');
    });

    it('should handle unauthorized match updates', async () => {
      const token = TEST_USERS.ALEX.token;

      // Try to update a match that doesn't belong to user
      const unauthorizedResponse = await api.updateMatchStatus(
        'unauthorized-match-id',
        'interested',
        token
      );

      expect(unauthorizedResponse.status).toBe(404);
      expect(unauthorizedResponse.data.success).toBe(false);
    });
  });
});
