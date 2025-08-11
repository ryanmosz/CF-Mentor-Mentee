#!/usr/bin/env node

// Notification System Test Script
const BASE_URL = 'http://localhost:3000'

// Test tokens from AGENT.md
const TOKENS = {
  mentor: 'mentor-token-sarah',
  mentee: 'mentee-token-alex',
  admin: 'admin-token'
}

async function makeRequest(path, options = {}) {
  const url = `${BASE_URL}${path}`
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    ...options
  })
  
  const data = await response.json()
  return { status: response.status, data }
}

async function testNotificationPreferences() {
  console.log('\n🔧 Testing Notification Preferences...')
  
  // Get current preferences
  const { status, data } = await makeRequest('/api/notifications/preferences', {
    headers: { Authorization: `Bearer ${TOKENS.mentee}` }
  })
  
  if (status === 200) {
    console.log('✅ Retrieved notification preferences')
    console.log(`   - Email enabled: ${data.data.summary.emailEnabled}`)
    console.log(`   - SMS enabled: ${data.data.summary.smsEnabled}`)
    console.log(`   - Push enabled: ${data.data.summary.pushEnabled}`)
    console.log(`   - Quiet hours enabled: ${data.data.summary.quietHoursEnabled}`)
  } else {
    console.log('❌ Failed to get preferences:', data.error?.message)
    return false
  }
  
  // Update preferences
  const updateResult = await makeRequest('/api/notifications/preferences', {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${TOKENS.mentee}` },
    body: JSON.stringify({
      channels: {
        email: {
          types: {
            booking_reminder: true,
            new_match_found: false
          }
        }
      },
      quietHours: {
        enabled: true,
        startTime: '22:00',
        endTime: '08:00'
      }
    })
  })
  
  if (updateResult.status === 200) {
    console.log('✅ Updated notification preferences')
  } else {
    console.log('❌ Failed to update preferences:', updateResult.data.error?.message)
  }
  
  return true
}

async function testSendNotification() {
  console.log('\n📨 Testing Send Notification...')
  
  const { status, data } = await makeRequest('/api/notifications', {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKENS.mentor}` },
    body: JSON.stringify({
      type: 'booking_confirmed',
      context: {
        menteeName: 'Alex Thompson',
        mentorName: 'Sarah Chen',
        date: new Date().toLocaleDateString(),
        startTime: '2:00 PM',
        endTime: '3:00 PM',
        timezone: 'America/Chicago',
        duration: 60,
        meetingUrl: 'https://meet.google.com/test-meeting',
        calendarUrl: 'https://calendar.google.com/test-calendar',
        agenda: 'Discuss startup scaling strategies'
      },
      channels: ['email', 'in_app'],
      priority: 'normal'
    })
  })
  
  if (status === 201) {
    console.log('✅ Notification sent successfully')
    console.log(`   - Message IDs: ${data.data.messageIds.join(', ')}`)
    console.log(`   - Count: ${data.data.count}`)
    return data.data.messageIds
  } else {
    console.log('❌ Failed to send notification:', data.error?.message)
    return []
  }
}

async function testGetNotifications() {
  console.log('\n📋 Testing Get Notifications...')
  
  const { status, data } = await makeRequest('/api/notifications?limit=10', {
    headers: { Authorization: `Bearer ${TOKENS.mentor}` }
  })
  
  if (status === 200) {
    console.log('✅ Retrieved notifications')
    console.log(`   - Total notifications: ${data.data.notifications.length}`)
    console.log(`   - Unread count: ${data.data.stats.unreadCount}`)
    console.log(`   - In-app notifications: ${data.data.inAppNotifications.length}`)
    
    if (data.data.notifications.length > 0) {
      const notification = data.data.notifications[0]
      console.log(`   - Latest: ${notification.type} (${notification.status})`)
      return notification.id
    }
  } else {
    console.log('❌ Failed to get notifications:', data.error?.message)
  }
  
  return null
}

async function testMarkAsRead(notificationId) {
  if (!notificationId) return
  
  console.log('\n👁️ Testing Mark as Read...')
  
  const { status, data } = await makeRequest(`/api/notifications/${notificationId}`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${TOKENS.mentor}` },
    body: JSON.stringify({
      markAsRead: true
    })
  })
  
  if (status === 200) {
    console.log('✅ Marked notification as read')
  } else {
    console.log('❌ Failed to mark as read:', data.error?.message)
  }
}

async function testBookingNotificationFlow() {
  console.log('\n📅 Testing Booking Notification Flow...')
  
  // Create a booking (should trigger notification)
  const bookingResult = await makeRequest('/api/bookings', {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKENS.mentee}` },
    body: JSON.stringify({
      mentorId: '550e8400-e29b-41d4-a716-446655440001', // Sarah Chen
      startTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // Tomorrow
      endTime: new Date(Date.now() + 24 * 60 * 60 * 1000 + 60 * 60 * 1000).toISOString(), // +1 hour
      agenda: 'Test booking for notification system',
      meetingType: 'one-on-one'
    })
  })
  
  if (bookingResult.status === 201) {
    console.log('✅ Booking created successfully')
    console.log(`   - Booking ID: ${bookingResult.data.data.booking.id}`)
    
    // Wait a moment for notification to be processed
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Check if mentor received notification
    const mentorNotifications = await makeRequest('/api/notifications?types=booking_created', {
      headers: { Authorization: `Bearer ${TOKENS.mentor}` }
    })
    
    if (mentorNotifications.status === 200) {
      const bookingNotifications = mentorNotifications.data.data.notifications.filter(
        n => n.type === 'booking_created'
      )
      console.log(`   - Mentor received ${bookingNotifications.length} booking notifications`)
    }
    
    return bookingResult.data.data.booking.id
  } else {
    console.log('❌ Failed to create booking:', bookingResult.data.error?.message)
    return null
  }
}

async function testBulkNotifications() {
  console.log('\n📢 Testing Bulk Notifications...')
  
  const { status, data } = await makeRequest('/api/notifications/bulk', {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKENS.admin}` },
    body: JSON.stringify({
      type: 'system',
      title: 'System Maintenance Notification',
      message: 'We will be performing scheduled maintenance on our platform tomorrow from 2:00 AM to 4:00 AM CST. During this time, the platform may be temporarily unavailable.',
      targetAudience: 'all',
      channels: ['email'],
      priority: 'high',
      maintenanceWindow: {
        startTime: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
        endTime: new Date(Date.now() + 48 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000).toISOString(),
        description: 'Database migration and security updates'
      }
    })
  })
  
  if (status === 201) {
    console.log('✅ Bulk notification scheduled')
    console.log(`   - Batch ID: ${data.data.batchId}`)
    console.log(`   - Target users: ${data.data.totalUsers}`)
    console.log(`   - Estimated delivery: ${data.data.estimatedDeliveryTime}`)
    return data.data.batchId
  } else {
    console.log('❌ Failed to send bulk notification:', data.error?.message)
    return null
  }
}

async function testNotificationAnalytics() {
  console.log('\n📊 Testing Notification Analytics...')
  
  const { status, data } = await makeRequest('/api/notifications/analytics?metric=overview', {
    headers: { Authorization: `Bearer ${TOKENS.admin}` }
  })
  
  if (status === 200) {
    console.log('✅ Retrieved notification analytics')
    const summary = data.data.data.summary
    console.log(`   - Total sent: ${summary.totalSent}`)
    console.log(`   - Total delivered: ${summary.totalDelivered}`)
    console.log(`   - Delivery rate: ${summary.deliveryRate}%`)
    console.log(`   - Read rate: ${summary.readRate}%`)
    console.log(`   - Scheduled in queue: ${data.data.data.queue.scheduled}`)
  } else {
    console.log('❌ Failed to get analytics:', data.error?.message)
  }
}

async function testChannelHealth() {
  console.log('\n🏥 Testing Channel Health...')
  
  const { status, data } = await makeRequest('/api/notifications/analytics?metric=channel_health', {
    headers: { Authorization: `Bearer ${TOKENS.admin}` }
  })
  
  if (status === 200) {
    console.log('✅ Retrieved channel health status')
    data.data.data.channels.forEach(channel => {
      console.log(`   - ${channel.channel}: ${channel.status} (${channel.healthy ? 'healthy' : 'degraded'})`)
    })
    console.log(`   - Overall system: ${data.data.data.overall}`)
  } else {
    console.log('❌ Failed to get channel health:', data.error?.message)
  }
}

async function runAllTests() {
  console.log('🚀 Starting Notification System Tests...')
  console.log('=' .repeat(50))
  
  try {
    // Wait for server to be ready
    console.log('Waiting for server...')
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    // Run tests
    await testNotificationPreferences()
    const messageIds = await testSendNotification()
    const notificationId = await testGetNotifications()
    await testMarkAsRead(notificationId)
    await testBookingNotificationFlow()
    const batchId = await testBulkNotifications()
    await testNotificationAnalytics()
    await testChannelHealth()
    
    console.log('\n' + '=' .repeat(50))
    console.log('✅ All notification system tests completed!')
    
    if (batchId) {
      console.log(`\n💡 To check bulk notification status, run:`)
      console.log(`curl -H "Authorization: Bearer ${TOKENS.admin}" "${BASE_URL}/api/notifications/bulk?batchId=${batchId}"`)
    }
    
    console.log('\n📖 API Documentation:')
    console.log('• GET /api/notifications - List user notifications')
    console.log('• POST /api/notifications - Send notification')
    console.log('• GET /api/notifications/preferences - Get preferences')
    console.log('• PATCH /api/notifications/preferences - Update preferences')
    console.log('• POST /api/notifications/bulk - Send bulk notifications')
    console.log('• GET /api/notifications/analytics - View analytics')
    
  } catch (error) {
    console.error('\n❌ Test suite failed:', error.message)
    process.exit(1)
  }
}

// Check if server is running
async function checkServer() {
  try {
    const { status } = await makeRequest('/api/health')
    if (status === 200) {
      return true
    }
  } catch (error) {
    return false
  }
  return false
}

async function main() {
  const serverRunning = await checkServer()
  
  if (!serverRunning) {
    console.log('❌ Server is not running. Please start the development server first:')
    console.log('npm run dev')
    process.exit(1)
  }
  
  await runAllTests()
}

// Run the tests
if (require.main === module) {
  main().catch(console.error)
}

module.exports = {
  runAllTests,
  testNotificationPreferences,
  testSendNotification,
  testGetNotifications,
  testBookingNotificationFlow,
  testBulkNotifications,
  testNotificationAnalytics
}
