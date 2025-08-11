/**
 * Unit tests for PerformanceTracker utility
 */

import { PerformanceTracker } from '../integration/setup';

describe('PerformanceTracker', () => {
  let tracker: PerformanceTracker;

  beforeEach(() => {
    tracker = new PerformanceTracker();
  });

  it('should track operation duration', async () => {
    await tracker.track('test_operation', async () => {
      await new Promise(resolve => setTimeout(resolve, 100));
      return 'result';
    });

    const averageDuration = tracker.getAverageDuration('test_operation');
    expect(averageDuration).toBeGreaterThan(90);
    expect(averageDuration).toBeLessThan(200);
  });

  it('should track operation success rate', async () => {
    // Successful operation
    await tracker.track('success_op', async () => {
      return 'success';
    });

    // Failed operation
    try {
      await tracker.track('fail_op', async () => {
        throw new Error('Test error');
      });
    } catch (error) {
      // Expected to fail
    }

    expect(tracker.getSuccessRate('success_op')).toBe(1.0);
    expect(tracker.getSuccessRate('fail_op')).toBe(0.0);
  });

  it('should calculate average duration correctly', async () => {
    await tracker.track('avg_test', async () => {
      await new Promise(resolve => setTimeout(resolve, 50));
    });
    
    await tracker.track('avg_test', async () => {
      await new Promise(resolve => setTimeout(resolve, 150));
    });

    const average = tracker.getAverageDuration('avg_test');
    expect(average).toBeGreaterThan(80);
    expect(average).toBeLessThan(120);
  });

  it('should reset metrics correctly', async () => {
    await tracker.track('reset_test', async () => {
      return 'test';
    });

    expect(tracker.getMetrics()).toHaveLength(1);
    
    tracker.reset();
    
    expect(tracker.getMetrics()).toHaveLength(0);
    expect(tracker.getAverageDuration('reset_test')).toBe(0);
  });
});
