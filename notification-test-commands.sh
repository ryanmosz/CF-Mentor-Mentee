#!/bin/bash

# Notification System Test Commands
# Run these commands after starting the development server with: npm run dev

BASE_URL="http://localhost:3000"

echo "🚀 Capital Factory Notification System Test Commands"
echo "================================================="

echo ""
echo "1. 🔧 Get Notification Preferences"
echo "curl -H \"Authorization: Bearer mentee-token-alex\" \\"
echo "  ${BASE_URL}/api/notifications/preferences"

echo ""
echo "2. ⚙️ Update Notification Preferences"
echo "curl -X PATCH -H \"Authorization: Bearer mentee-token-alex\" \\"
echo "  -H \"Content-Type: application/json\" \\"
echo "  -d '{\"channels\":{\"email\":{\"types\":{\"booking_reminder\":false}}}}' \\"
echo "  ${BASE_URL}/api/notifications/preferences"

echo ""
echo "3. 📨 Send Test Notification"
echo "curl -X POST -H \"Authorization: Bearer mentor-token-sarah\" \\"
echo "  -H \"Content-Type: application/json\" \\"
echo "  -d '{\"type\":\"booking_confirmed\",\"context\":{\"menteeName\":\"Alex Thompson\",\"mentorName\":\"Sarah Chen\",\"date\":\"December 25, 2024\",\"startTime\":\"2:00 PM\",\"endTime\":\"3:00 PM\",\"timezone\":\"America/Chicago\",\"duration\":60,\"meetingUrl\":\"https://meet.google.com/test\",\"agenda\":\"Discuss startup scaling\"}}' \\"
echo "  ${BASE_URL}/api/notifications"

echo ""
echo "4. 📋 List User Notifications"
echo "curl -H \"Authorization: Bearer mentee-token-alex\" \\"
echo "  ${BASE_URL}/api/notifications"

echo ""
echo "5. 📊 View Notification Analytics (Admin)"
echo "curl -H \"Authorization: Bearer admin-token\" \\"
echo "  ${BASE_URL}/api/notifications/analytics?metric=overview"

echo ""
echo "6. 📢 Send Bulk System Notification (Admin)"
echo "curl -X POST -H \"Authorization: Bearer admin-token\" \\"
echo "  -H \"Content-Type: application/json\" \\"
echo "  -d '{\"type\":\"system\",\"title\":\"System Maintenance\",\"message\":\"Scheduled maintenance from 2-4 AM CST\",\"targetAudience\":\"all\",\"channels\":[\"email\"]}' \\"
echo "  ${BASE_URL}/api/notifications/bulk"

echo ""
echo "7. 📅 Create Booking (Triggers Notifications)"
echo "curl -X POST -H \"Authorization: Bearer mentee-token-alex\" \\"
echo "  -H \"Content-Type: application/json\" \\"
echo "  -d '{\"mentorId\":\"550e8400-e29b-41d4-a716-446655440001\",\"startTime\":\"2024-12-25T20:00:00Z\",\"endTime\":\"2024-12-25T21:00:00Z\",\"agenda\":\"Notification test booking\"}' \\"
echo "  ${BASE_URL}/api/bookings"

echo ""
echo "8. 🏥 Check Channel Health"
echo "curl -H \"Authorization: Bearer admin-token\" \\"
echo "  ${BASE_URL}/api/notifications/analytics?metric=channel_health"

echo ""
echo "================================================="
echo "✅ All endpoints ready for testing!"
echo ""
echo "💡 Tips:"
echo "• Start the server with: npm run dev"
echo "• Use the provided auth tokens for different user roles"
echo "• Check the console logs for notification delivery simulation"
echo "• Notifications are stored in-memory for development"
echo ""
echo "📖 Full Documentation: See NOTIFICATION_SYSTEM_OVERVIEW.md"
