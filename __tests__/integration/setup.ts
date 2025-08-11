/**
 * Integration Test Setup
 * Provides utilities and configuration for integration testing
 */

import { NextRequest, NextResponse } from 'next/server';

// Test authentication tokens from AGENT.md
export const TEST_TOKENS = {
  MENTOR_SARAH: 'mentor-token-sarah',
  MENTOR_MIKE: 'mentor-token-mike', 
  MENTOR_JENNIFER: 'mentor-token-jennifer',
  MENTEE_ALEX: 'mentee-token-alex',
  MENTEE_MARIA: 'mentee-token-maria',
  MENTEE_DAVID: 'mentee-token-david',
  ADMIN: 'admin-token',
};

// Test user data
export const TEST_USERS = {
  SARAH: {
    id: '550e8400-e29b-41d4-a716-446655440001',
    email: 'sarah.chen@techstartup.com',
    name: 'Sarah Chen',
    role: 'mentor' as const,
    token: TEST_TOKENS.MENTOR_SARAH,
  },
  ALEX: {
    id: '550e8400-e29b-41d4-a716-446655440004',
    email: 'alex.thompson@edutechco.com',
    name: 'Alex Thompson',
    role: 'mentee' as const,
    token: TEST_TOKENS.MENTEE_ALEX,
  },
  ADMIN: {
    id: 'admin-user-id',
    email: 'admin@capitalfactory.com',
    name: 'Admin User',
    role: 'admin' as const,
    token: TEST_TOKENS.ADMIN,
  },
};

// Mock API helper
export class APITestHelper {
  private baseUrl = 'http://localhost:3000';

  async makeRequest(
    endpoint: string,
    options: {
      method?: string;
      headers?: Record<string, string>;
      body?: any;
      token?: string;
    } = {}
  ) {
    const {
      method = 'GET',
      headers = {},
      body,
      token,
    } = options;

    const requestHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
      ...headers,
    };

    if (token) {
      requestHeaders.Authorization = `Bearer ${token}`;
    }

    const requestOptions: RequestInit = {
      method,
      headers: requestHeaders,
    };

    if (body && method !== 'GET') {
      requestOptions.body = JSON.stringify(body);
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, requestOptions);
    
    let responseData;
    try {
      responseData = await response.json();
    } catch {
      responseData = null;
    }

    return {
      status: response.status,
      data: responseData,
      headers: response.headers,
    };
  }

  // Authentication helpers
  async login(email: string, password: string) {
    return this.makeRequest('/api/auth/login', {
      method: 'POST',
      body: { email, password },
    });
  }

  async signup(userData: any) {
    return this.makeRequest('/api/auth/signup', {
      method: 'POST',
      body: userData,
    });
  }

  async validateAuth(email: string) {
    return this.makeRequest('/api/auth/validate', {
      method: 'POST',
      body: { email },
    });
  }

  // Profile helpers
  async getProfiles(token: string, params?: Record<string, string>) {
    const queryString = params ? `?${new URLSearchParams(params)}` : '';
    return this.makeRequest(`/api/profiles${queryString}`, { token });
  }

  async getProfile(id: string, token: string) {
    return this.makeRequest(`/api/profiles/${id}`, { token });
  }

  async updateProfile(id: string, data: any, token: string) {
    return this.makeRequest(`/api/profiles/${id}`, {
      method: 'PATCH',
      body: data,
      token,
    });
  }

  // Matching helpers
  async getMatches(token: string, params?: any) {
    const method = params ? 'POST' : 'GET';
    return this.makeRequest('/api/matches', {
      method,
      body: params,
      token,
    });
  }

  async updateMatchStatus(matchId: string, status: string, token: string) {
    return this.makeRequest(`/api/matches?id=${matchId}`, {
      method: 'PATCH',
      body: { status },
      token,
    });
  }

  // Booking helpers
  async getBookings(token: string, params?: Record<string, string>) {
    const queryString = params ? `?${new URLSearchParams(params)}` : '';
    return this.makeRequest(`/api/bookings${queryString}`, { token });
  }

  async createBooking(bookingData: any, token: string) {
    return this.makeRequest('/api/bookings', {
      method: 'POST',
      body: bookingData,
      token,
    });
  }

  async submitFeedback(bookingId: string, feedback: any, token: string) {
    return this.makeRequest(`/api/bookings/${bookingId}/feedback`, {
      method: 'POST',
      body: feedback,
      token,
    });
  }

  // Availability helpers
  async getAvailability(token: string) {
    return this.makeRequest('/api/availability', { token });
  }

  async createAvailability(availabilityData: any, token: string) {
    return this.makeRequest('/api/availability', {
      method: 'POST',
      body: availabilityData,
      token,
    });
  }

  // Reputation helpers
  async getReputation(token: string, userId?: string) {
    const queryString = userId ? `?userId=${userId}` : '';
    return this.makeRequest(`/api/reputation${queryString}`, { token });
  }

  // Admin helpers
  async getAuditLogs(token: string, params?: Record<string, string>) {
    const queryString = params ? `?${new URLSearchParams(params)}` : '';
    return this.makeRequest(`/api/admin/audit${queryString}`, { token });
  }

  // Health check
  async healthCheck() {
    return this.makeRequest('/api/health');
  }
}

// Test data generators
export const generateTestProfile = (overrides: any = {}) => ({
  name: 'Test User',
  email: 'test@example.com',
  role: 'mentee',
  bio: 'Test bio for integration testing',
  tags: ['testing', 'integration'],
  experience: 'Mid-level',
  location: 'Austin, TX',
  timezone: 'America/Chicago',
  ...overrides,
});

export const generateTestBooking = (mentorId: string, menteeId: string, overrides: any = {}) => ({
  mentorId,
  menteeId,
  startTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // Tomorrow
  endTime: new Date(Date.now() + 25 * 60 * 60 * 1000).toISOString(), // Tomorrow + 1 hour
  agenda: 'Integration test meeting',
  notes: 'Test booking for integration testing',
  ...overrides,
});

export const generateTestAvailability = (overrides: any = {}) => ({
  dayOfWeek: 1, // Monday
  startTime: '09:00',
  endTime: '17:00',
  timezone: 'America/Chicago',
  isRecurring: true,
  ...overrides,
});

// Test utilities
export const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const waitForCondition = async (
  condition: () => Promise<boolean>,
  timeout = 10000,
  interval = 100
): Promise<boolean> => {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    if (await condition()) {
      return true;
    }
    await sleep(interval);
  }
  return false;
};

// Performance testing utilities
export class PerformanceTracker {
  private metrics: Array<{
    operation: string;
    duration: number;
    timestamp: number;
    success: boolean;
  }> = [];

  async track<T>(operation: string, fn: () => Promise<T>): Promise<T> {
    const start = performance.now();
    let success = true;
    let result: T;

    try {
      result = await fn();
      return result;
    } catch (error) {
      success = false;
      throw error;
    } finally {
      const duration = performance.now() - start;
      this.metrics.push({
        operation,
        duration,
        timestamp: Date.now(),
        success,
      });
    }
  }

  getMetrics() {
    return [...this.metrics];
  }

  getAverageDuration(operation?: string) {
    const filteredMetrics = operation 
      ? this.metrics.filter(m => m.operation === operation)
      : this.metrics;
    
    if (filteredMetrics.length === 0) return 0;
    
    return filteredMetrics.reduce((sum, m) => sum + m.duration, 0) / filteredMetrics.length;
  }

  getSuccessRate(operation?: string) {
    const filteredMetrics = operation 
      ? this.metrics.filter(m => m.operation === operation)
      : this.metrics;
    
    if (filteredMetrics.length === 0) return 0;
    
    const successCount = filteredMetrics.filter(m => m.success).length;
    return successCount / filteredMetrics.length;
  }

  reset() {
    this.metrics = [];
  }
}

export const performanceTracker = new PerformanceTracker();
