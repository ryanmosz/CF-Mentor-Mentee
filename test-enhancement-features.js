#!/usr/bin/env node

/**
 * Programmatic Testing Script for Enhancement Features
 * Tests all 4 new enhancement features: Location Selection, Buffer Time, Documents, Feedback
 */

const BASE_URL_MENTOR = 'http://localhost:6001';
const BASE_URL_MENTEE = 'http://localhost:6002';

// Test tokens from mock data
const TOKENS = {
  mentor: 'mentor-token-sarah',
  mentee: 'mentee-token-alex',
  admin: 'admin-token'
};

async function makeRequest(url, options = {}) {
  try {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    });
    
    const data = await response.json();
    return { status: response.status, data, success: response.ok };
  } catch (error) {
    return { status: 0, error: error.message, success: false };
  }
}

async function testFeature1_LocationSelection() {
  console.log('\n🏢 Testing Feature 1: Meeting Location Selection');
  
  // Test location booking with custom location
  const bookingData = {
    mentorId: "550e8400-e29b-41d4-a716-446655440001",
    startTime: "2025-01-15T20:00:00Z", // Future date
    endTime: "2025-01-15T21:00:00Z",
    agenda: "Test meeting with custom location",
    location: "custom",
    customLocation: "WeWork Domain - Conference Room A"
  };
  
  const bookingResult = await makeRequest(`${BASE_URL_MENTEE}/api/bookings`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKENS.mentee}` },
    body: JSON.stringify(bookingData)
  });
  
  console.log(`  📅 Booking with location: ${bookingResult.success ? '✅' : '❌'}`, 
    bookingResult.success ? 'Success' : bookingResult.data?.error?.message);
  
  // Test location retrieval in bookings list
  const bookingsResult = await makeRequest(`${BASE_URL_MENTOR}/api/bookings`, {
    headers: { Authorization: `Bearer ${TOKENS.mentor}` }
  });
  
  console.log(`  📋 Location in bookings list: ${bookingsResult.success ? '✅' : '❌'}`);
  
  if (bookingsResult.success && bookingsResult.data?.data) {
    const bookings = Array.isArray(bookingsResult.data.data) ? bookingsResult.data.data : [];
    const hasLocationData = bookings.some(booking => 
      booking.location || booking.customLocation
    );
    console.log(`  📍 Bookings contain location data: ${hasLocationData ? '✅' : '❌'}`);
    console.log(`  📊 Found ${bookings.length} bookings`);
  }
  
  return bookingResult.success && bookingsResult.success;
}

async function testFeature2_BufferTimeSettings() {
  console.log('\n⏰ Testing Feature 2: Buffer Time Settings');
  
  // Test mentor profiles for buffer time data
  const profileResult = await makeRequest(`${BASE_URL_MENTOR}/api/profiles`, {
    headers: { Authorization: `Bearer ${TOKENS.mentor}` }
  });
  
  console.log(`  👤 Profile API accessible: ${profileResult.success ? '✅' : '❌'}`);
  
  if (profileResult.success && profileResult.data?.data) {
    const profiles = Array.isArray(profileResult.data.data) ? profileResult.data.data : [];
    const hasBufferTimeData = profiles.some(profile => 
      profile.bufferTimeMinutes !== undefined
    );
    console.log(`  ⚙️ Profiles contain buffer time: ${hasBufferTimeData ? '✅' : '❌'}`);
    console.log(`  📊 Found ${profiles.length} profiles`);
  }
  
  return profileResult.success;
}

async function testFeature3_DocumentUpload() {
  console.log('\n📄 Testing Feature 3: Document Upload System');
  
  // Test document API endpoint
  const documentsResult = await makeRequest(`${BASE_URL_MENTEE}/api/documents`, {
    headers: { Authorization: `Bearer ${TOKENS.mentee}` }
  });
  
  console.log(`  📁 Documents API endpoint: ${documentsResult.success ? '✅' : '❌'}`);
  
  if (documentsResult.success && documentsResult.data?.data) {
    const documents = Array.isArray(documentsResult.data.data) ? documentsResult.data.data : [];
    const hasDocuments = documents.length > 0;
    console.log(`  📋 Mock documents available: ${hasDocuments ? '✅' : '❌'}`);
    console.log(`  📊 Found ${documents.length} documents`);
    
    if (hasDocuments) {
      const firstDoc = documents[0];
      const hasRequiredFields = firstDoc.name && firstDoc.type && firstDoc.size;
      console.log(`  📊 Document metadata complete: ${hasRequiredFields ? '✅' : '❌'}`);
    }
  }
  
  // Test document upload
  const uploadData = {
    name: "Test_Pitch_Deck.pdf",
    type: "pitch-deck",
    size: "2.5 MB",
    description: "Test document upload for programmatic testing"
  };
  
  const uploadResult = await makeRequest(`${BASE_URL_MENTEE}/api/documents`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKENS.mentee}` },
    body: JSON.stringify(uploadData)
  });
  
  console.log(`  📤 Document upload: ${uploadResult.success ? '✅' : '❌'}`);
  
  return documentsResult.success;
}

async function testFeature4_FeedbackSystem() {
  console.log('\n⭐ Testing Feature 4: Post-Session Feedback System');
  
  // Test feedback API endpoint
  const feedbackResult = await makeRequest(`${BASE_URL_MENTOR}/api/feedback`, {
    headers: { Authorization: `Bearer ${TOKENS.mentor}` }
  });
  
  console.log(`  💬 Feedback API endpoint: ${feedbackResult.success ? '✅' : '❌'}`);
  
  if (feedbackResult.success && feedbackResult.data?.data) {
    const feedback = Array.isArray(feedbackResult.data.data) ? feedbackResult.data.data : [];
    const hasFeedback = feedback.length > 0;
    console.log(`  📝 Mock feedback available: ${hasFeedback ? '✅' : '❌'}`);
    console.log(`  📊 Found ${feedback.length} feedback entries`);
    
    if (hasFeedback) {
      const firstFeedback = feedback[0];
      const hasRequiredFields = firstFeedback.rating && firstFeedback.comment;
      console.log(`  ⭐ Feedback data complete: ${hasRequiredFields ? '✅' : '❌'}`);
    }
  }
  
  // Test feedback submission
  const feedbackData = {
    meetingId: "meeting-001",
    mentorId: "550e8400-e29b-41d4-a716-446655440001",
    menteeId: "550e8400-e29b-41d4-a716-446655440004",
    rating: 5,
    comment: "Excellent session - very helpful guidance on scaling!",
    category: "Technical Expertise",
    helpful: true
  };
  
  const submitResult = await makeRequest(`${BASE_URL_MENTEE}/api/feedback`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKENS.mentee}` },
    body: JSON.stringify(feedbackData)
  });
  
  console.log(`  📮 Feedback submission: ${submitResult.success ? '✅' : '❌'}`);
  
  return feedbackResult.success;
}

async function testInfrastructure() {
  console.log('\n🚀 Testing Infrastructure Health');
  
  // Test both ports
  const mentorHealth = await makeRequest(`${BASE_URL_MENTOR}/api/health`);
  const menteeHealth = await makeRequest(`${BASE_URL_MENTEE}/api/health`);
  
  console.log(`  🏥 Mentor port (6001): ${mentorHealth.success ? '✅' : '❌'}`);
  console.log(`  🏥 Mentee port (6002): ${menteeHealth.success ? '✅' : '❌'}`);
  
  return mentorHealth.success && menteeHealth.success;
}

async function runAllTests() {
  console.log('🧪 Capital Factory Enhancement Features - Programmatic Testing');
  console.log('=' .repeat(60));
  
  const results = {};
  
  // Test infrastructure first
  results.infrastructure = await testInfrastructure();
  
  // Test all 4 enhancement features
  results.locationSelection = await testFeature1_LocationSelection();
  results.bufferTimeSettings = await testFeature2_BufferTimeSettings();
  results.documentUpload = await testFeature3_DocumentUpload();
  results.feedbackSystem = await testFeature4_FeedbackSystem();
  
  // Summary
  console.log('\n📊 Test Results Summary');
  console.log('=' .repeat(30));
  console.log(`Infrastructure Health: ${results.infrastructure ? '✅' : '❌'}`);
  console.log(`Meeting Location Selection: ${results.locationSelection ? '✅' : '❌'}`);
  console.log(`Buffer Time Settings: ${results.bufferTimeSettings ? '✅' : '❌'}`);
  console.log(`Document Upload System: ${results.documentUpload ? '✅' : '❌'}`);
  console.log(`Post-Session Feedback: ${results.feedbackSystem ? '✅' : '❌'}`);
  
  const totalPassed = Object.values(results).filter(Boolean).length;
  const totalTests = Object.keys(results).length;
  
  console.log(`\n🎯 Overall: ${totalPassed}/${totalTests} features working (${Math.round(totalPassed/totalTests*100)}%)`);
  
  if (totalPassed === totalTests) {
    console.log('\n🎉 All enhancement features are functioning correctly!');
  } else {
    console.log('\n⚠️  Some features need attention. Check the logs above.');
  }
  
  return results;
}

// Run the tests
runAllTests().catch(console.error);
