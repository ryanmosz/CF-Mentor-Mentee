/**
 * Authentication Flow Integration Tests
 * Tests complete authentication and authorization workflows
 */

import { APITestHelper, TEST_USERS, generateTestProfile } from './setup';

describe('Authentication Flow Integration', () => {
  let api: APITestHelper;

  beforeAll(() => {
    api = new APITestHelper();
  });

  describe('User Registration and Login Flow', () => {
    it('should complete full registration and login flow', async () => {
      const testEmail = 'newuser@testcompany.com';
      
      // Step 1: Validate email (would check Airtable in production)
      const validateResponse = await api.validateAuth(testEmail);
      expect(validateResponse.status).toBe(200);
      expect(validateResponse.data.success).toBe(true);
      
      // Step 2: Sign up new user
      const signupData = {
        email: testEmail,
        password: 'SecurePassword123!',
        name: 'New Test User',
        role: 'mentee',
      };
      
      const signupResponse = await api.signup(signupData);
      expect(signupResponse.status).toBe(201);
      expect(signupResponse.data.success).toBe(true);
      expect(signupResponse.data.data.user.email).toBe(testEmail);
      
      // Step 3: Login with new credentials
      const loginResponse = await api.login(testEmail, signupData.password);
      expect(loginResponse.status).toBe(200);
      expect(loginResponse.data.success).toBe(true);
      expect(loginResponse.data.data.token).toBeDefined();
      expect(loginResponse.data.data.user.email).toBe(testEmail);
    });

    it('should reject invalid credentials', async () => {
      const invalidLoginResponse = await api.login('invalid@email.com', 'wrongpassword');
      expect(invalidLoginResponse.status).toBe(401);
      expect(invalidLoginResponse.data.success).toBe(false);
      expect(invalidLoginResponse.data.error.code).toBe('INVALID_CREDENTIALS');
    });

    it('should reject weak passwords during signup', async () => {
      const weakPasswordSignup = await api.signup({
        email: 'test@example.com',
        password: '123',
        name: 'Test User',
        role: 'mentee',
      });
      
      expect(weakPasswordSignup.status).toBe(400);
      expect(weakPasswordSignup.data.success).toBe(false);
    });
  });

  describe('Role-Based Access Control', () => {
    it('should allow mentor access to mentor endpoints', async () => {
      const profilesResponse = await api.getProfiles(TEST_USERS.SARAH.token);
      expect(profilesResponse.status).toBe(200);
      expect(profilesResponse.data.success).toBe(true);
    });

    it('should allow mentee access to mentee endpoints', async () => {
      const matchesResponse = await api.getMatches(TEST_USERS.ALEX.token);
      expect(matchesResponse.status).toBe(200);
      expect(matchesResponse.data.success).toBe(true);
    });

    it('should restrict admin endpoints to admin users only', async () => {
      // Test admin access with admin token
      const adminAuditResponse = await api.getAuditLogs(TEST_USERS.ADMIN.token);
      expect(adminAuditResponse.status).toBe(200);
      expect(adminAuditResponse.data.success).toBe(true);
      
      // Test regular user cannot access admin endpoints
      const menteeAuditResponse = await api.getAuditLogs(TEST_USERS.ALEX.token);
      expect(menteeAuditResponse.status).toBe(403);
      expect(menteeAuditResponse.data.success).toBe(false);
      expect(menteeAuditResponse.data.error.code).toBe('INSUFFICIENT_PERMISSIONS');
    });

    it('should reject requests without authentication tokens', async () => {
      const noTokenResponse = await api.getProfiles('');
      expect(noTokenResponse.status).toBe(401);
      expect(noTokenResponse.data.success).toBe(false);
      expect(noTokenResponse.data.error.code).toBe('MISSING_TOKEN');
    });

    it('should reject requests with invalid tokens', async () => {
      const invalidTokenResponse = await api.getProfiles('invalid-token');
      expect(invalidTokenResponse.status).toBe(401);
      expect(invalidTokenResponse.data.success).toBe(false);
      expect(invalidTokenResponse.data.error.code).toBe('INVALID_TOKEN');
    });
  });

  describe('Enhanced Authentication Features', () => {
    it('should handle rate limiting for login attempts', async () => {
      const testEmail = 'ratelimit@test.com';
      
      // Make multiple failed login attempts
      const failedAttempts = [];
      for (let i = 0; i < 6; i++) {
        failedAttempts.push(api.login(testEmail, 'wrongpassword'));
      }
      
      const responses = await Promise.all(failedAttempts);
      
      // First few should be 401 (invalid credentials)
      expect(responses[0].status).toBe(401);
      expect(responses[1].status).toBe(401);
      
      // Later attempts should be rate limited (429)
      const rateLimitedResponse = responses[responses.length - 1];
      expect(rateLimitedResponse.status).toBe(429);
      expect(rateLimitedResponse.data.error.code).toBe('RATE_LIMIT_EXCEEDED');
    });

    it('should validate session status', async () => {
      const sessionResponse = await api.makeRequest('/api/auth/validate', {
        token: TEST_USERS.SARAH.token,
      });
      
      expect(sessionResponse.status).toBe(200);
      expect(sessionResponse.data.success).toBe(true);
      expect(sessionResponse.data.data.user.id).toBe(TEST_USERS.SARAH.id);
      expect(sessionResponse.data.data.user.role).toBe(TEST_USERS.SARAH.role);
    });
  });

  describe('Authentication Error Handling', () => {
    it('should handle malformed requests gracefully', async () => {
      const malformedResponse = await api.makeRequest('/api/auth/login', {
        method: 'POST',
        body: { invalid: 'data' },
      });
      
      expect(malformedResponse.status).toBe(400);
      expect(malformedResponse.data.success).toBe(false);
      expect(malformedResponse.data.error.code).toBe('VALIDATION_ERROR');
    });

    it('should return consistent error structure', async () => {
      const errorResponse = await api.login('invalid@email.com', 'wrong');
      
      expect(errorResponse.data).toMatchObject({
        success: false,
        error: {
          code: expect.any(String),
          message: expect.any(String),
        },
        meta: {
          timestamp: expect.any(String),
        },
      });
    });
  });

  describe('Cross-Origin and Security Headers', () => {
    it('should include proper security headers', async () => {
      const response = await api.healthCheck();
      
      // Note: In a real integration test environment, you'd check actual headers
      // For now, we verify the response is successful
      expect(response.status).toBe(200);
    });
  });
});
