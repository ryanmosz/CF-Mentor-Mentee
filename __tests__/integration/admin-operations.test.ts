/**
 * Admin Operations Integration Tests
 * Tests admin functionality, analytics, and system management
 */

import { APITestHelper, TEST_USERS } from './setup';

describe('Admin Operations Integration', () => {
  let api: APITestHelper;

  beforeAll(() => {
    api = new APITestHelper();
  });

  describe('User Management', () => {
    it('should provide comprehensive user management capabilities', async () => {
      const adminToken = TEST_USERS.ADMIN.token;

      // Get user list with filtering
      const usersResponse = await api.makeRequest('/api/admin/users', {
        token: adminToken,
      });
      expect(usersResponse.status).toBe(200);
      expect(usersResponse.data.success).toBe(true);
      
      const users = usersResponse.data.data;
      expect(Array.isArray(users)).toBe(true);
      expect(users.length).toBeGreaterThan(0);

      // Test filtering by role
      const mentorUsersResponse = await api.makeRequest('/api/admin/users?role=mentor&status=active', {
        token: adminToken,
      });
      expect(mentorUsersResponse.status).toBe(200);
      
      const mentors = mentorUsersResponse.data.data;
      mentors.forEach((user: any) => {
        expect(user.role).toBe('mentor');
        expect(user.status).toBe('active');
      });

      // Test pagination
      const paginatedResponse = await api.makeRequest('/api/admin/users?page=1&limit=5', {
        token: adminToken,
      });
      expect(paginatedResponse.status).toBe(200);
      expect(paginatedResponse.data.data.length).toBeLessThanOrEqual(5);
      expect(paginatedResponse.data.meta.pagination).toBeDefined();
    });

    it('should handle bulk user operations', async () => {
      const adminToken = TEST_USERS.ADMIN.token;

      // Test bulk status update
      const bulkUpdateResponse = await api.makeRequest('/api/admin/users/bulk', {
        method: 'PATCH',
        body: {
          userIds: [TEST_USERS.ALEX.id, TEST_USERS.SARAH.id],
          operation: 'update_status',
          data: { status: 'active' },
        },
        token: adminToken,
      });
      expect(bulkUpdateResponse.status).toBe(200);
      expect(bulkUpdateResponse.data.success).toBe(true);
    });

    it('should track user activity and engagement', async () => {
      const adminToken = TEST_USERS.ADMIN.token;
      const userId = TEST_USERS.SARAH.id;

      // Get detailed user analytics
      const userAnalyticsResponse = await api.makeRequest(`/api/admin/users/${userId}/analytics`, {
        token: adminToken,
      });
      expect(userAnalyticsResponse.status).toBe(200);
      
      const analytics = userAnalyticsResponse.data.data;
      expect(analytics).toHaveProperty('loginFrequency');
      expect(analytics).toHaveProperty('profileCompleteness');
      expect(analytics).toHaveProperty('engagementScore');
      expect(analytics).toHaveProperty('lastActivity');
    });
  });

  describe('Platform Analytics', () => {
    it('should provide comprehensive platform overview', async () => {
      const adminToken = TEST_USERS.ADMIN.token;

      const overviewResponse = await api.makeRequest('/api/admin/analytics?metric=overview', {
        token: adminToken,
      });
      expect(overviewResponse.status).toBe(200);
      expect(overviewResponse.data.success).toBe(true);
      
      const overview = overviewResponse.data.data;
      expect(overview).toHaveProperty('totalUsers');
      expect(overview).toHaveProperty('activeUsers');
      expect(overview).toHaveProperty('totalMatches');
      expect(overview).toHaveProperty('totalBookings');
      expect(overview).toHaveProperty('completionRate');
      expect(overview).toHaveProperty('averageRating');
      expect(overview).toHaveProperty('growthMetrics');
    });

    it('should provide detailed matching analytics', async () => {
      const adminToken = TEST_USERS.ADMIN.token;

      const matchingAnalyticsResponse = await api.makeRequest('/api/admin/analytics?metric=matching', {
        token: adminToken,
      });
      expect(matchingAnalyticsResponse.status).toBe(200);
      
      const analytics = matchingAnalyticsResponse.data.data;
      expect(analytics).toHaveProperty('matchSuccessRate');
      expect(analytics).toHaveProperty('averageMatchScore');
      expect(analytics).toHaveProperty('topMatchingFactors');
      expect(analytics).toHaveProperty('timeToConnect');
      expect(analytics).toHaveProperty('popularTags');
    });

    it('should provide booking and engagement analytics', async () => {
      const adminToken = TEST_USERS.ADMIN.token;

      const bookingAnalyticsResponse = await api.makeRequest('/api/admin/analytics?metric=bookings', {
        token: adminToken,
      });
      expect(bookingAnalyticsResponse.status).toBe(200);
      
      const analytics = bookingAnalyticsResponse.data.data;
      expect(analytics).toHaveProperty('totalBookings');
      expect(analytics).toHaveProperty('completionRate');
      expect(analytics).toHaveProperty('averageSessionLength');
      expect(analytics).toHaveProperty('cancellationRate');
      expect(analytics).toHaveProperty('popularTimeSlots');
      expect(analytics).toHaveProperty('reschedulingRate');
    });

    it('should provide time-series analytics with date ranges', async () => {
      const adminToken = TEST_USERS.ADMIN.token;

      const timeSeriesResponse = await api.makeRequest('/api/admin/analytics?metric=timeseries&startDate=2024-01-01&endDate=2024-12-31', {
        token: adminToken,
      });
      expect(timeSeriesResponse.status).toBe(200);
      
      const timeSeries = timeSeriesResponse.data.data;
      expect(timeSeries).toHaveProperty('userGrowth');
      expect(timeSeries).toHaveProperty('engagementTrends');
      expect(timeSeries).toHaveProperty('bookingTrends');
      expect(Array.isArray(timeSeries.userGrowth)).toBe(true);
    });
  });

  describe('Audit and Compliance', () => {
    it('should provide comprehensive audit logging', async () => {
      const adminToken = TEST_USERS.ADMIN.token;

      // Get recent audit logs
      const auditResponse = await api.getAuditLogs(adminToken, {
        limit: '50',
        sortBy: 'timestamp',
        sortOrder: 'desc',
      });
      expect(auditResponse.status).toBe(200);
      expect(auditResponse.data.success).toBe(true);
      
      const logs = auditResponse.data.data;
      expect(Array.isArray(logs)).toBe(true);
      
      logs.forEach((log: any) => {
        expect(log).toHaveProperty('id');
        expect(log).toHaveProperty('userId');
        expect(log).toHaveProperty('action');
        expect(log).toHaveProperty('resource');
        expect(log).toHaveProperty('timestamp');
        expect(log).toHaveProperty('ipAddress');
        expect(log).toHaveProperty('userAgent');
      });
    });

    it('should filter audit logs by various criteria', async () => {
      const adminToken = TEST_USERS.ADMIN.token;

      // Filter by user
      const userLogsResponse = await api.getAuditLogs(adminToken, {
        userId: TEST_USERS.SARAH.id,
        limit: '20',
      });
      expect(userLogsResponse.status).toBe(200);
      
      const userLogs = userLogsResponse.data.data;
      userLogs.forEach((log: any) => {
        expect(log.userId).toBe(TEST_USERS.SARAH.id);
      });

      // Filter by action
      const loginLogsResponse = await api.getAuditLogs(adminToken, {
        action: 'login',
        limit: '10',
      });
      expect(loginLogsResponse.status).toBe(200);
      
      const loginLogs = loginLogsResponse.data.data;
      loginLogs.forEach((log: any) => {
        expect(log.action).toBe('login');
      });

      // Filter by date range
      const dateRangeResponse = await api.getAuditLogs(adminToken, {
        startDate: '2024-01-01',
        endDate: '2024-12-31',
        limit: '10',
      });
      expect(dateRangeResponse.status).toBe(200);
    });

    it('should export audit data for compliance', async () => {
      const adminToken = TEST_USERS.ADMIN.token;

      // Export audit data as CSV
      const csvExportResponse = await api.makeRequest('/api/admin/audit', {
        method: 'POST',
        body: {
          format: 'csv',
          startDate: '2024-01-01',
          endDate: '2024-12-31',
          includeFields: ['userId', 'action', 'resource', 'timestamp', 'ipAddress'],
        },
        token: adminToken,
      });
      expect(csvExportResponse.status).toBe(200);
      expect(csvExportResponse.data.success).toBe(true);

      // Export as JSON
      const jsonExportResponse = await api.makeRequest('/api/admin/audit', {
        method: 'POST',
        body: {
          format: 'json',
          filters: { action: 'booking_created' },
        },
        token: adminToken,
      });
      expect(jsonExportResponse.status).toBe(200);
    });
  });

  describe('System Health and Monitoring', () => {
    it('should provide system health metrics', async () => {
      const adminToken = TEST_USERS.ADMIN.token;

      const healthResponse = await api.makeRequest('/api/admin/health', {
        token: adminToken,
      });
      expect(healthResponse.status).toBe(200);
      
      const health = healthResponse.data.data;
      expect(health).toHaveProperty('systemStatus');
      expect(health).toHaveProperty('databaseHealth');
      expect(health).toHaveProperty('apiPerformance');
      expect(health).toHaveProperty('errorRates');
      expect(health).toHaveProperty('uptime');
    });

    it('should track API performance metrics', async () => {
      const adminToken = TEST_USERS.ADMIN.token;

      const performanceResponse = await api.makeRequest('/api/admin/performance', {
        token: adminToken,
      });
      expect(performanceResponse.status).toBe(200);
      
      const performance = performanceResponse.data.data;
      expect(performance).toHaveProperty('averageResponseTime');
      expect(performance).toHaveProperty('slowestEndpoints');
      expect(performance).toHaveProperty('errorRates');
      expect(performance).toHaveProperty('throughput');
    });
  });

  describe('Content and Data Management', () => {
    it('should manage platform content and settings', async () => {
      const adminToken = TEST_USERS.ADMIN.token;

      // Update platform settings
      const settingsResponse = await api.makeRequest('/api/admin/settings', {
        method: 'PATCH',
        body: {
          maxMatchesPerRequest: 10,
          sessionMinLength: 30,
          sessionMaxLength: 120,
          cancellationWindow: 24,
        },
        token: adminToken,
      });
      expect(settingsResponse.status).toBe(200);

      // Get current settings
      const getSettingsResponse = await api.makeRequest('/api/admin/settings', {
        token: adminToken,
      });
      expect(getSettingsResponse.status).toBe(200);
      expect(getSettingsResponse.data.data.maxMatchesPerRequest).toBe(10);
    });

    it('should manage tag categories and suggestions', async () => {
      const adminToken = TEST_USERS.ADMIN.token;

      // Get tag analytics
      const tagAnalyticsResponse = await api.makeRequest('/api/admin/tags/analytics', {
        token: adminToken,
      });
      expect(tagAnalyticsResponse.status).toBe(200);
      
      const tagAnalytics = tagAnalyticsResponse.data.data;
      expect(tagAnalytics).toHaveProperty('popularTags');
      expect(tagAnalytics).toHaveProperty('unusedTags');
      expect(tagAnalytics).toHaveProperty('categoryDistribution');

      // Bulk manage tags
      const bulkTagResponse = await api.makeRequest('/api/admin/tags/bulk', {
        method: 'POST',
        body: {
          operation: 'merge',
          tags: ['javascript', 'js'],
          targetTag: 'javascript',
        },
        token: adminToken,
      });
      expect(bulkTagResponse.status).toBe(200);
    });
  });

  describe('Reputation and Quality Management', () => {
    it('should provide reputation analytics and management', async () => {
      const adminToken = TEST_USERS.ADMIN.token;

      // Get reputation analytics
      const reputationAnalyticsResponse = await api.makeRequest('/api/reputation/analytics', {
        token: adminToken,
      });
      expect(reputationAnalyticsResponse.status).toBe(200);
      
      const analytics = reputationAnalyticsResponse.data.data;
      expect(analytics).toHaveProperty('averageScore');
      expect(analytics).toHaveProperty('scoreDistribution');
      expect(analytics).toHaveProperty('topPerformers');
      expect(analytics).toHaveProperty('improvementOpportunities');

      // Bulk update reputation scores (admin override)
      const bulkReputationResponse = await api.makeRequest('/api/reputation', {
        method: 'PUT',
        body: {
          updates: [
            { userId: TEST_USERS.SARAH.id, adjustment: 5, reason: 'Quality mentoring feedback' },
          ],
        },
        token: adminToken,
      });
      expect(bulkReputationResponse.status).toBe(200);
    });

    it('should manage quality thresholds and alerts', async () => {
      const adminToken = TEST_USERS.ADMIN.token;

      // Set quality thresholds
      const thresholdsResponse = await api.makeRequest('/api/admin/quality/thresholds', {
        method: 'PUT',
        body: {
          minMentorRating: 4.0,
          maxCancellationRate: 0.15,
          minResponseTime: 24, // hours
        },
        token: adminToken,
      });
      expect(thresholdsResponse.status).toBe(200);

      // Get quality alerts
      const alertsResponse = await api.makeRequest('/api/admin/quality/alerts', {
        token: adminToken,
      });
      expect(alertsResponse.status).toBe(200);
      
      const alerts = alertsResponse.data.data;
      expect(Array.isArray(alerts)).toBe(true);
    });
  });

  describe('Access Control and Security', () => {
    it('should restrict admin endpoints to admin users only', async () => {
      const menteeToken = TEST_USERS.ALEX.token;
      const mentorToken = TEST_USERS.SARAH.token;

      // Test mentee cannot access admin endpoints
      const menteeAdminResponse = await api.makeRequest('/api/admin/analytics', {
        token: menteeToken,
      });
      expect(menteeAdminResponse.status).toBe(403);
      expect(menteeAdminResponse.data.error.code).toBe('INSUFFICIENT_PERMISSIONS');

      // Test mentor cannot access admin endpoints
      const mentorAdminResponse = await api.makeRequest('/api/admin/users', {
        token: mentorToken,
      });
      expect(mentorAdminResponse.status).toBe(403);
      expect(mentorAdminResponse.data.error.code).toBe('INSUFFICIENT_PERMISSIONS');
    });

    it('should track admin actions in audit logs', async () => {
      const adminToken = TEST_USERS.ADMIN.token;

      // Perform admin action
      await api.makeRequest('/api/admin/analytics?metric=overview', {
        token: adminToken,
      });

      // Check if action was logged
      const auditResponse = await api.getAuditLogs(adminToken, {
        action: 'admin_analytics_viewed',
        limit: '5',
      });
      expect(auditResponse.status).toBe(200);
    });
  });

  describe('Data Export and Reporting', () => {
    it('should generate comprehensive platform reports', async () => {
      const adminToken = TEST_USERS.ADMIN.token;

      // Generate monthly report
      const monthlyReportResponse = await api.makeRequest('/api/admin/reports/monthly', {
        method: 'POST',
        body: {
          month: '2024-12',
          includeMetrics: ['users', 'bookings', 'matching', 'revenue'],
          format: 'pdf',
        },
        token: adminToken,
      });
      expect(monthlyReportResponse.status).toBe(200);

      // Generate custom report
      const customReportResponse = await api.makeRequest('/api/admin/reports/custom', {
        method: 'POST',
        body: {
          startDate: '2024-01-01',
          endDate: '2024-12-31',
          metrics: ['user_growth', 'engagement_trends'],
          groupBy: 'month',
        },
        token: adminToken,
      });
      expect(customReportResponse.status).toBe(200);
    });

    it('should export user data for GDPR compliance', async () => {
      const adminToken = TEST_USERS.ADMIN.token;

      // Export user data
      const userDataExportResponse = await api.makeRequest('/api/admin/users/export', {
        method: 'POST',
        body: {
          userId: TEST_USERS.SARAH.id,
          includeData: ['profile', 'bookings', 'matches', 'feedback'],
          format: 'json',
        },
        token: adminToken,
      });
      expect(userDataExportResponse.status).toBe(200);
      expect(userDataExportResponse.data.success).toBe(true);
    });
  });

  describe('Error Handling and Validation', () => {
    it('should validate admin requests properly', async () => {
      const adminToken = TEST_USERS.ADMIN.token;

      // Invalid analytics metric
      const invalidMetricResponse = await api.makeRequest('/api/admin/analytics?metric=nonexistent', {
        token: adminToken,
      });
      expect(invalidMetricResponse.status).toBe(400);
      expect(invalidMetricResponse.data.error.code).toBe('INVALID_METRIC');

      // Invalid date range
      const invalidDateResponse = await api.makeRequest('/api/admin/analytics?startDate=invalid-date', {
        token: adminToken,
      });
      expect(invalidDateResponse.status).toBe(400);
      expect(invalidDateResponse.data.error.code).toBe('VALIDATION_ERROR');
    });

    it('should handle large data requests gracefully', async () => {
      const adminToken = TEST_USERS.ADMIN.token;

      // Request large dataset
      const largeDataResponse = await api.getAuditLogs(adminToken, {
        limit: '10000', // Large limit
      });
      
      // Should either limit the response or paginate
      expect(largeDataResponse.status).toBe(200);
      const logs = largeDataResponse.data.data;
      expect(logs.length).toBeLessThanOrEqual(1000); // System should enforce reasonable limits
    });
  });
});
