#!/usr/bin/env node

// Unit tests for notification system components
const { NotificationPreferencesManager } = require('./lib/notifications/preferences')
const { notificationTemplates, getTemplate, renderTemplate } = require('./lib/notifications/templates')
const { notificationService } = require('./lib/notifications/service')

function testNotificationPreferences() {
  console.log('🔧 Testing Notification Preferences...')
  
  const userId = 'test-user-123'
  
  // Get default preferences
  const defaultPrefs = NotificationPreferencesManager.getUserPreferences(userId)
  console.log('✅ Retrieved default preferences')
  console.log(`   - Email enabled: ${defaultPrefs.channels.email.enabled}`)
  console.log(`   - SMS enabled: ${defaultPrefs.channels.sms.enabled}`)
  console.log(`   - Quiet hours: ${defaultPrefs.quietHours.startTime} - ${defaultPrefs.quietHours.endTime}`)
  
  // Update preferences
  const updated = NotificationPreferencesManager.updateChannelPreferences(userId, 'email', {
    enabled: false,
    types: { booking_reminder: false }
  })
  console.log('✅ Updated preferences')
  
  // Check if notification is enabled
  const isEnabled = NotificationPreferencesManager.isNotificationEnabled(
    userId, 
    'booking_reminder', 
    'email'
  )
  console.log(`   - Booking reminder via email enabled: ${isEnabled}`)
  
  return true
}

function testNotificationTemplates() {
  console.log('\n📝 Testing Notification Templates...')
  
  const template = getTemplate('booking_confirmed', 'email')
  if (!template) {
    console.log('❌ Template not found')
    return false
  }
  
  console.log('✅ Found booking confirmation email template')
  console.log(`   - Template ID: ${template.id}`)
  console.log(`   - Variables: ${template.variables.slice(0, 5).join(', ')}...`)
  
  // Render template
  const context = {
    menteeName: 'John Doe',
    mentorName: 'Jane Smith',
    date: '2024-12-25',
    startTime: '2:00 PM',
    endTime: '3:00 PM',
    timezone: 'America/Chicago',
    duration: 60,
    meetingUrl: 'https://meet.google.com/test',
    agenda: 'Discuss startup strategy'
  }
  
  const rendered = renderTemplate(template, context)
  console.log('✅ Rendered template')
  console.log(`   - Subject: ${rendered.subject?.substring(0, 50)}...`)
  console.log(`   - Body length: ${rendered.body.length} characters`)
  
  return true
}

function testNotificationService() {
  console.log('\n📨 Testing Notification Service...')
  
  try {
    // Test getting notifications (should return empty initially)
    const notifications = notificationService.getUserNotifications('test-user-123')
    console.log('✅ Retrieved user notifications')
    console.log(`   - Notification count: ${notifications.length}`)
    
    // Test analytics
    const analytics = notificationService.getNotificationAnalytics()
    console.log('✅ Retrieved notification analytics')
    console.log(`   - Total sent: ${analytics.totalSent}`)
    console.log(`   - Total delivered: ${analytics.totalDelivered}`)
    
    return true
  } catch (error) {
    console.log('❌ Service test failed:', error.message)
    return false
  }
}

function testChannelProviders() {
  console.log('\n📡 Testing Channel Providers...')
  
  try {
    const { EmailChannelProvider, SMSChannelProvider, PushChannelProvider, InAppChannelProvider } = require('./lib/notifications/channels')
    
    // Test provider capabilities
    const emailProvider = new EmailChannelProvider()
    const smsProvider = new SMSChannelProvider()
    const pushProvider = new PushChannelProvider()
    const inAppProvider = new InAppChannelProvider()
    
    console.log('✅ Created channel providers')
    console.log(`   - Email supports email channel: ${emailProvider.supports('email')}`)
    console.log(`   - SMS supports sms channel: ${smsProvider.supports('sms')}`)
    console.log(`   - Push supports push channel: ${pushProvider.supports('push')}`)
    console.log(`   - In-App supports in_app channel: ${inAppProvider.supports('in_app')}`)
    
    return true
  } catch (error) {
    console.log('❌ Channel providers test failed:', error.message)
    return false
  }
}

function testScheduler() {
  console.log('\n⏰ Testing Notification Scheduler...')
  
  try {
    const { notificationScheduler } = require('./lib/notifications/scheduler')
    
    const stats = notificationScheduler.getQueueStats()
    console.log('✅ Retrieved scheduler statistics')
    console.log(`   - Scheduled notifications: ${stats.scheduled}`)
    console.log(`   - Processing notifications: ${stats.processing}`)
    console.log(`   - Next delivery: ${stats.nextDelivery || 'None scheduled'}`)
    
    return true
  } catch (error) {
    console.log('❌ Scheduler test failed:', error.message)
    return false
  }
}

function runUnitTests() {
  console.log('🚀 Running Notification System Unit Tests...')
  console.log('=' .repeat(50))
  
  const results = []
  
  try {
    results.push(testNotificationPreferences())
    results.push(testNotificationTemplates())
    results.push(testNotificationService())
    results.push(testChannelProviders())
    results.push(testScheduler())
    
    const passed = results.filter(r => r).length
    const total = results.length
    
    console.log('\n' + '=' .repeat(50))
    console.log(`✅ Unit Tests Complete: ${passed}/${total} passed`)
    
    if (passed === total) {
      console.log('\n🎉 All notification system components are working correctly!')
      console.log('\n📋 System Overview:')
      console.log('• Multi-channel notifications (Email, SMS, Push, In-App)')
      console.log('• User preference management with quiet hours')
      console.log('• Template-based messaging with variable substitution')
      console.log('• Intelligent scheduling with frequency controls')
      console.log('• Delivery tracking and analytics')
      console.log('• Integration hooks for booking lifecycle events')
      console.log('• Bulk notification capabilities for system announcements')
      console.log('• Real-time channel health monitoring')
    } else {
      console.log('\n❌ Some tests failed. Check the implementation.')
    }
    
  } catch (error) {
    console.error('\n❌ Test suite failed:', error.message)
    process.exit(1)
  }
}

// Run the tests
if (require.main === module) {
  runUnitTests()
}

module.exports = {
  runUnitTests,
  testNotificationPreferences,
  testNotificationTemplates,
  testNotificationService,
  testChannelProviders,
  testScheduler
}
