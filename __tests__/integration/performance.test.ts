/**
 * Performance and Load Testing
 * Tests system performance under various load conditions
 */

import { APITestHelper, TEST_USERS, PerformanceTracker, sleep } from './setup';

describe('Performance and Load Testing', () => {
  let api: APITestHelper;
  let performanceTracker: PerformanceTracker;

  beforeAll(() => {
    api = new APITestHelper();
    performanceTracker = new PerformanceTracker();
  });

  afterEach(() => {
    performanceTracker.reset();
  });

  describe('API Response Time Performance', () => {
    it('should handle authentication requests within acceptable time', async () => {
      const iterations = 10;
      const maxResponseTime = 500; // 500ms

      for (let i = 0; i < iterations; i++) {
        await performanceTracker.track('auth_login', async () => {
          return api.makeRequest('/api/auth/validate', {
            token: TEST_USERS.SARAH.token,
          });
        });
      }

      const averageTime = performanceTracker.getAverageDuration('auth_login');
      const successRate = performanceTracker.getSuccessRate('auth_login');

      expect(averageTime).toBeLessThan(maxResponseTime);
      expect(successRate).toBe(1.0); // 100% success rate
    });

    it('should handle profile requests efficiently', async () => {
      const iterations = 15;
      const maxResponseTime = 300; // 300ms

      for (let i = 0; i < iterations; i++) {
        await performanceTracker.track('profile_get', async () => {
          return api.getProfile(TEST_USERS.SARAH.id, TEST_USERS.SARAH.token);
        });
      }

      const averageTime = performanceTracker.getAverageDuration('profile_get');
      const successRate = performanceTracker.getSuccessRate('profile_get');

      expect(averageTime).toBeLessThan(maxResponseTime);
      expect(successRate).toBe(1.0);
    });

    it('should handle matching requests within time limits', async () => {
      const iterations = 8;
      const maxResponseTime = 2000; // 2 seconds (matching is more complex)

      for (let i = 0; i < iterations; i++) {
        await performanceTracker.track('matching_request', async () => {
          return api.getMatches(TEST_USERS.ALEX.token, { limit: 5 });
        });
      }

      const averageTime = performanceTracker.getAverageDuration('matching_request');
      const successRate = performanceTracker.getSuccessRate('matching_request');

      expect(averageTime).toBeLessThan(maxResponseTime);
      expect(successRate).toBe(1.0);
    });
  });

  describe('Concurrent Request Handling', () => {
    it('should handle concurrent authentication requests', async () => {
      const concurrentRequests = 20;
      const maxResponseTime = 1000; // 1 second

      const requests = Array(concurrentRequests).fill(null).map((_, index) =>
        performanceTracker.track(`concurrent_auth_${index}`, async () => {
          return api.makeRequest('/api/auth/validate', {
            token: TEST_USERS.SARAH.token,
          });
        })
      );

      const startTime = Date.now();
      const results = await Promise.all(requests);
      const totalTime = Date.now() - startTime;

      // All requests should complete successfully
      results.forEach(result => {
        expect(result.status).toBe(200);
      });

      // Total time should be reasonable for concurrent execution
      expect(totalTime).toBeLessThan(maxResponseTime);
      
      const successRate = performanceTracker.getSuccessRate();
      expect(successRate).toBe(1.0);
    });

    it('should handle concurrent profile updates', async () => {
      const concurrentRequests = 10;
      const token = TEST_USERS.ALEX.token;
      const userId = TEST_USERS.ALEX.id;

      const requests = Array(concurrentRequests).fill(null).map((_, index) =>
        performanceTracker.track(`concurrent_profile_update_${index}`, async () => {
          return api.updateProfile(userId, {
            bio: `Updated bio ${index} - ${Date.now()}`,
          }, token);
        })
      );

      const results = await Promise.all(requests);

      // Most requests should succeed (some might conflict)
      const successfulRequests = results.filter(r => r.status === 200);
      expect(successfulRequests.length).toBeGreaterThan(concurrentRequests * 0.7); // At least 70% success

      const averageTime = performanceTracker.getAverageDuration();
      expect(averageTime).toBeLessThan(1000); // 1 second max
    });

    it('should handle concurrent matching requests', async () => {
      const concurrentRequests = 8;
      const token = TEST_USERS.ALEX.token;

      const requests = Array(concurrentRequests).fill(null).map((_, index) =>
        performanceTracker.track(`concurrent_matching_${index}`, async () => {
          return api.getMatches(token, { 
            limit: 3,
            preferences: { tags: ['engineering'] },
          });
        })
      );

      const results = await Promise.all(requests);

      // All requests should succeed due to caching
      results.forEach(result => {
        expect(result.status).toBe(200);
        expect(result.data.success).toBe(true);
      });

      const averageTime = performanceTracker.getAverageDuration();
      expect(averageTime).toBeLessThan(2000); // 2 seconds max
    });
  });

  describe('Database Performance', () => {
    it('should handle large profile searches efficiently', async () => {
      const iterations = 5;
      const maxResponseTime = 1000; // 1 second

      for (let i = 0; i < iterations; i++) {
        await performanceTracker.track('large_profile_search', async () => {
          return api.getProfiles(TEST_USERS.ADMIN.token, {
            limit: '50',
            tags: 'engineering,leadership',
            location: 'Austin',
          });
        });
      }

      const averageTime = performanceTracker.getAverageDuration('large_profile_search');
      const successRate = performanceTracker.getSuccessRate('large_profile_search');

      expect(averageTime).toBeLessThan(maxResponseTime);
      expect(successRate).toBe(1.0);
    });

    it('should handle booking queries with date ranges efficiently', async () => {
      const iterations = 10;
      const maxResponseTime = 800; // 800ms

      for (let i = 0; i < iterations; i++) {
        await performanceTracker.track('booking_date_range', async () => {
          return api.getBookings(TEST_USERS.SARAH.token, {
            startDate: '2024-01-01',
            endDate: '2024-12-31',
            status: 'completed',
          });
        });
      }

      const averageTime = performanceTracker.getAverageDuration('booking_date_range');
      const successRate = performanceTracker.getSuccessRate('booking_date_range');

      expect(averageTime).toBeLessThan(maxResponseTime);
      expect(successRate).toBe(1.0);
    });

    it('should handle admin analytics queries efficiently', async () => {
      const iterations = 5;
      const maxResponseTime = 2000; // 2 seconds (analytics can be complex)

      for (let i = 0; i < iterations; i++) {
        await performanceTracker.track('admin_analytics', async () => {
          return api.makeRequest('/api/admin/analytics?metric=overview', {
            token: TEST_USERS.ADMIN.token,
          });
        });
      }

      const averageTime = performanceTracker.getAverageDuration('admin_analytics');
      const successRate = performanceTracker.getSuccessRate('admin_analytics');

      expect(averageTime).toBeLessThan(maxResponseTime);
      expect(successRate).toBe(1.0);
    });
  });

  describe('Caching Performance', () => {
    it('should demonstrate improved performance with caching', async () => {
      const token = TEST_USERS.ALEX.token;

      // First request (cache miss)
      const firstRequestTime = await performanceTracker.track('cache_miss', async () => {
        return api.getMatches(token, { limit: 5 });
      });

      // Wait brief moment
      await sleep(100);

      // Second request (cache hit)
      const secondRequestTime = await performanceTracker.track('cache_hit', async () => {
        return api.getMatches(token, { limit: 5 });
      });

      const cacheMissTime = performanceTracker.getAverageDuration('cache_miss');
      const cacheHitTime = performanceTracker.getAverageDuration('cache_hit');

      // Cache hit should be faster or similar time
      expect(cacheHitTime).toBeLessThanOrEqual(cacheMissTime * 1.5);
    });

    it('should handle cache invalidation correctly', async () => {
      const token = TEST_USERS.SARAH.token;
      const userId = TEST_USERS.SARAH.id;

      // Get profile (cache it)
      await api.getProfile(userId, token);

      // Update profile (should invalidate cache)
      await api.updateProfile(userId, { 
        bio: `Cache test bio - ${Date.now()}`,
      }, token);

      // Get profile again (should fetch fresh data)
      const updatedProfile = await performanceTracker.track('cache_invalidation', async () => {
        return api.getProfile(userId, token);
      });

      expect(updatedProfile.status).toBe(200);
      expect(updatedProfile.data.data.bio).toContain('Cache test bio');
    });
  });

  describe('Memory and Resource Usage', () => {
    it('should handle repeated large data requests without memory leaks', async () => {
      const iterations = 20;
      const initialMemory = process.memoryUsage().heapUsed;

      for (let i = 0; i < iterations; i++) {
        await performanceTracker.track(`memory_test_${i}`, async () => {
          // Request large datasets
          const promises = [
            api.getProfiles(TEST_USERS.ADMIN.token, { limit: '50' }),
            api.getAuditLogs(TEST_USERS.ADMIN.token, { limit: '100' }),
            api.makeRequest('/api/admin/analytics?metric=overview', {
              token: TEST_USERS.ADMIN.token,
            }),
          ];
          return Promise.all(promises);
        });

        // Force garbage collection periodically
        if (i % 5 === 0 && global.gc) {
          global.gc();
        }
      }

      const finalMemory = process.memoryUsage().heapUsed;
      const memoryIncrease = finalMemory - initialMemory;
      const memoryIncreasePercent = (memoryIncrease / initialMemory) * 100;

      // Memory increase should be reasonable (less than 50% growth)
      expect(memoryIncreasePercent).toBeLessThan(50);

      const averageTime = performanceTracker.getAverageDuration();
      expect(averageTime).toBeLessThan(2000); // Should maintain performance
    });
  });

  describe('Error Rate Under Load', () => {
    it('should maintain low error rates under moderate load', async () => {
      const totalRequests = 50;
      const concurrentBatches = 5;
      const requestsPerBatch = totalRequests / concurrentBatches;

      const batches = [];
      for (let batch = 0; batch < concurrentBatches; batch++) {
        const batchRequests = [];
        for (let i = 0; i < requestsPerBatch; i++) {
          batchRequests.push(
            performanceTracker.track(`load_test_${batch}_${i}`, async () => {
              const endpoints = [
                () => api.makeRequest('/api/health'),
                () => api.getProfile(TEST_USERS.SARAH.id, TEST_USERS.SARAH.token),
                () => api.getMatches(TEST_USERS.ALEX.token, { limit: 3 }),
                () => api.getBookings(TEST_USERS.SARAH.token),
                () => api.getReputation(TEST_USERS.SARAH.token),
              ];
              
              const randomEndpoint = endpoints[Math.floor(Math.random() * endpoints.length)];
              return randomEndpoint();
            })
          );
        }
        batches.push(Promise.all(batchRequests));
      }

      const allResults = await Promise.all(batches);
      const flatResults = allResults.flat();

      // Calculate error rate
      const successfulRequests = flatResults.filter(result => 
        result.status >= 200 && result.status < 400
      );
      const errorRate = 1 - (successfulRequests.length / flatResults.length);

      // Error rate should be very low (less than 5%)
      expect(errorRate).toBeLessThan(0.05);

      const successRate = performanceTracker.getSuccessRate();
      expect(successRate).toBeGreaterThan(0.95); // At least 95% success rate
    });

    it('should handle rate limiting gracefully', async () => {
      const rapidRequests = 30;
      const token = TEST_USERS.ALEX.token;

      const requests = Array(rapidRequests).fill(null).map((_, index) =>
        performanceTracker.track(`rate_limit_test_${index}`, async () => {
          return api.login('test@example.com', 'wrongpassword');
        })
      );

      const results = await Promise.all(requests);

      // Should get a mix of 401 (auth failed) and 429 (rate limited)
      const authFailures = results.filter(r => r.status === 401).length;
      const rateLimited = results.filter(r => r.status === 429).length;

      expect(authFailures + rateLimited).toBe(rapidRequests);
      expect(rateLimited).toBeGreaterThan(0); // Should trigger rate limiting
    });
  });

  describe('Scalability Metrics', () => {
    it('should measure throughput under various loads', async () => {
      const loadLevels = [5, 10, 20];
      const throughputResults: Array<{ load: number; throughput: number }> = [];

      for (const load of loadLevels) {
        const startTime = Date.now();
        
        const requests = Array(load).fill(null).map((_, index) =>
          performanceTracker.track(`throughput_${load}_${index}`, async () => {
            return api.makeRequest('/api/health');
          })
        );

        await Promise.all(requests);
        
        const duration = (Date.now() - startTime) / 1000; // seconds
        const throughput = load / duration; // requests per second

        throughputResults.push({ load, throughput });
      }

      // Verify throughput scales reasonably
      expect(throughputResults.length).toBe(3);
      throughputResults.forEach(result => {
        expect(result.throughput).toBeGreaterThan(0);
      });

      // Log results for analysis
      console.log('Throughput Results:', throughputResults);
    });

    it('should measure response time degradation under load', async () => {
      const baseLevelRequests = 5;
      const highLevelRequests = 25;

      // Measure baseline performance
      const baselineRequests = Array(baseLevelRequests).fill(null).map((_, index) =>
        performanceTracker.track(`baseline_${index}`, async () => {
          return api.getProfile(TEST_USERS.SARAH.id, TEST_USERS.SARAH.token);
        })
      );

      await Promise.all(baselineRequests);
      const baselineTime = performanceTracker.getAverageDuration();
      performanceTracker.reset();

      // Measure high load performance
      const highLoadRequests = Array(highLevelRequests).fill(null).map((_, index) =>
        performanceTracker.track(`high_load_${index}`, async () => {
          return api.getProfile(TEST_USERS.SARAH.id, TEST_USERS.SARAH.token);
        })
      );

      await Promise.all(highLoadRequests);
      const highLoadTime = performanceTracker.getAverageDuration();

      // Response time degradation should be reasonable (less than 3x)
      const degradationFactor = highLoadTime / baselineTime;
      expect(degradationFactor).toBeLessThan(3);

      console.log(`Performance degradation: ${degradationFactor.toFixed(2)}x`);
    });
  });

  describe('Long-Running Operation Performance', () => {
    it('should handle batch operations efficiently', async () => {
      const adminToken = TEST_USERS.ADMIN.token;
      const maxResponseTime = 5000; // 5 seconds

      const batchOperationTime = await performanceTracker.track('batch_operation', async () => {
        return api.makeRequest('/api/admin/analytics?metric=overview&detailed=true', {
          token: adminToken,
        });
      });

      const duration = performanceTracker.getAverageDuration('batch_operation');
      expect(duration).toBeLessThan(maxResponseTime);
      expect(batchOperationTime.status).toBe(200);
    });

    it('should handle data export operations efficiently', async () => {
      const adminToken = TEST_USERS.ADMIN.token;
      const maxResponseTime = 3000; // 3 seconds

      const exportTime = await performanceTracker.track('data_export', async () => {
        return api.makeRequest('/api/admin/audit', {
          method: 'POST',
          body: {
            format: 'json',
            startDate: '2024-01-01',
            endDate: '2024-12-31',
            limit: 1000,
          },
          token: adminToken,
        });
      });

      const duration = performanceTracker.getAverageDuration('data_export');
      expect(duration).toBeLessThan(maxResponseTime);
      expect(exportTime.status).toBe(200);
    });
  });
});
