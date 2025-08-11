'use client'

import Link from 'next/link'
import { Navigation } from '@/components/navigation'
import { useDemoUserContext } from '@/components/demo-user-provider'
import { useState, useEffect } from 'react'

interface BookingRequest {
  id: string
  menteeId: string
  menteeName: string
  menteeTitle: string
  menteeCompany: string
  proposedTime: string
  agenda: string
  requestDate: string
  status: 'pending' | 'accepted' | 'declined'
  location: 'online' | 'in-person' | 'custom'
  customLocation?: string
  locationDisplay: string
}

interface MentorStats {
  utilizationRate: number
  reputationScore: number
  totalMentees: number
  upcomingSessions: number
  completedSessions: number
  pendingRequests: number
}

export function MentorDashboard() {
  const { user } = useDemoUserContext()
  const [mentorStats, setMentorStats] = useState<MentorStats>({
    utilizationRate: 75,
    reputationScore: 4.8,
    totalMentees: 12,
    upcomingSessions: 4,
    completedSessions: 28,
    pendingRequests: 3
  })

  const [bookingRequests, setBookingRequests] = useState<BookingRequest[]>([
    {
      id: 'req-001',
      menteeId: '550e8400-e29b-41d4-a716-446655440004',
      menteeName: 'Alex Thompson',
      menteeTitle: 'CEO',
      menteeCompany: 'EduTech Solutions',
      proposedTime: '2024-12-26T14:00:00Z',
      agenda: 'Scaling engineering teams and technical leadership',
      requestDate: '2024-12-20T10:30:00Z',
      status: 'pending',
      location: 'online',
      locationDisplay: '📹 Online (Google Meet)'
    },
    {
      id: 'req-002',
      menteeId: '550e8400-e29b-41d4-a716-446655440005',
      menteeName: 'Maria Gonzalez',
      menteeTitle: 'Founder',
      menteeCompany: 'RetailTech',
      proposedTime: '2024-12-27T16:00:00Z',
      agenda: 'Product development and go-to-market strategy',
      requestDate: '2024-12-21T14:15:00Z',
      status: 'pending',
      location: 'custom',
      customLocation: 'WeWork Domain',
      locationDisplay: '☕ WeWork Domain'
    },
    {
      id: 'req-003',
      menteeId: '550e8400-e29b-41d4-a716-446655440006',
      menteeName: 'David Park',
      menteeTitle: 'CTO',
      menteeCompany: 'HealthTech',
      proposedTime: '2024-12-28T10:00:00Z',
      agenda: 'Technical architecture and system design',
      requestDate: '2024-12-22T09:45:00Z',
      status: 'pending',
      location: 'in-person',
      locationDisplay: '🏢 Capital Factory - Main Conference Room'
    }
  ])

  const upcomingMeetings = [
    {
      id: 1,
      menteeName: 'Jennifer Wilson',
      menteeTitle: 'Founder',
      date: '2024-12-24',
      time: '2:00 PM',
      topic: 'Engineering Culture',
      duration: '1 hour',
      location: 'online',
      locationDisplay: '📹 Online (Google Meet)'
    },
    {
      id: 2,
      menteeName: 'Robert Chen',
      menteeTitle: 'VP Product',
      date: '2024-12-26',
      time: '10:00 AM',
      topic: 'Technical Strategy',
      duration: '45 mins',
      location: 'in-person',
      locationDisplay: '🏢 Capital Factory - Main Conference Room'
    }
  ]

  const recentActivity = [
    {
      id: 1,
      type: 'meeting_completed',
      message: 'Completed session with Emily Davis',
      time: '2 hours ago',
      icon: '✅'
    },
    {
      id: 2,
      type: 'booking_request',
      message: 'New booking request from Alex Thompson',
      time: '4 hours ago',
      icon: '📅'
    },
    {
      id: 3,
      type: 'feedback_received',
      message: 'Received 5-star feedback from Maria Rodriguez',
      time: '1 day ago',
      icon: '⭐'
    }
  ]

  const handleBookingAction = async (requestId: string, action: 'accept' | 'decline') => {
    try {
      // Update local state immediately for better UX
      setBookingRequests(prev => 
        prev.map(req => 
          req.id === requestId 
            ? { ...req, status: action === 'accept' ? 'accepted' : 'declined' }
            : req
        )
      )
      
      // In a real app, we'd make an API call here
      console.log(`${action === 'accept' ? 'Accepting' : 'Declining'} booking request ${requestId}`)
      
    } catch (error) {
      console.error('Error updating booking request:', error)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="py-6">
        <header className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold leading-tight text-gray-900">
                Welcome back, {user.name}
              </h1>
              <p className="mt-1 text-sm text-gray-600">
                Your mentor dashboard for managing mentee relationships
              </p>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-500">{user.title}</div>
              <div className="text-sm text-gray-500">{user.company}</div>
            </div>
          </div>
        </header>
        
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
          {/* Quick Stats */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-blue-500 rounded-md flex items-center justify-center">
                      <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Utilization Rate</dt>
                      <dd className="text-lg font-medium text-gray-900">{mentorStats.utilizationRate}%</dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-yellow-500 rounded-md flex items-center justify-center">
                      <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Reputation Score</dt>
                      <dd className="text-lg font-medium text-gray-900">{mentorStats.reputationScore}/5.0</dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-green-500 rounded-md flex items-center justify-center">
                      <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3z" />
                      </svg>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Active Mentees</dt>
                      <dd className="text-lg font-medium text-gray-900">{mentorStats.totalMentees}</dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-purple-500 rounded-md flex items-center justify-center">
                      <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                      </svg>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Pending Requests</dt>
                      <dd className="text-lg font-medium text-gray-900">{mentorStats.pendingRequests}</dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Incoming Booking Requests - Takes 2/3 width */}
            <div className="lg:col-span-2">
              <div className="bg-white shadow rounded-lg">
                <div className="px-6 py-5 border-b border-gray-200">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">
                    Incoming Booking Requests
                  </h3>
                </div>
                <div className="p-6">
                  <div className="space-y-6">
                    {bookingRequests.filter(req => req.status === 'pending').map((request) => (
                      <div key={request.id} className="border border-gray-200 rounded-lg p-6">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-3">
                              <div className="h-10 w-10 rounded-full bg-blue-600 flex items-center justify-center">
                                <span className="text-sm font-medium text-white">
                                  {request.menteeName.split(' ').map(n => n[0]).join('')}
                                </span>
                              </div>
                              <div>
                                <h4 className="text-lg font-medium text-gray-900">{request.menteeName}</h4>
                                <p className="text-sm text-gray-500">{request.menteeTitle} at {request.menteeCompany}</p>
                              </div>
                            </div>
                            
                            <div className="mb-4">
                              <p className="text-sm font-medium text-gray-700 mb-2">Proposed Meeting:</p>
                              <p className="text-sm text-gray-600">
                              {new Date(request.proposedTime).toLocaleDateString('en-US', { 
                                year: 'numeric', 
                                  month: 'short', 
                                   day: 'numeric',
                                   timeZone: 'America/Chicago'
                                 })} at{' '}
                                 {new Date(request.proposedTime).toLocaleTimeString('en-US', { 
                                   hour: '2-digit', 
                                   minute: '2-digit',
                                   timeZone: 'America/Chicago'
                                 })}
                               </p>
                            </div>

                            <div className="mb-4">
                              <p className="text-sm font-medium text-gray-700 mb-2">Agenda:</p>
                              <p className="text-sm text-gray-600">{request.agenda}</p>
                            </div>

                            <div className="mb-4">
                              <p className="text-sm font-medium text-gray-700 mb-2">Location:</p>
                              <p className="text-sm text-gray-600">{request.locationDisplay}</p>
                            </div>

                            <div className="text-xs text-gray-500">
                              Requested {new Date(request.requestDate).toLocaleDateString('en-US', { 
                                 year: 'numeric', 
                                 month: 'short', 
                                 day: 'numeric',
                                 timeZone: 'America/Chicago'
                               })}
                            </div>
                          </div>

                          <div className="flex flex-col space-y-2 ml-6">
                            <button
                              onClick={() => handleBookingAction(request.id, 'accept')}
                              className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                            >
                              Accept
                            </button>
                            <button
                              onClick={() => handleBookingAction(request.id, 'decline')}
                              className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                            >
                              Decline
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                    
                    {bookingRequests.filter(req => req.status === 'pending').length === 0 && (
                      <div className="text-center py-8">
                        <div className="text-gray-400 mb-2">
                          <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <p className="text-sm text-gray-500">No pending booking requests</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Sidebar */}
            <div className="space-y-8">
              {/* Upcoming Meetings */}
              <div className="bg-white shadow rounded-lg">
                <div className="px-6 py-5 border-b border-gray-200">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">Next Sessions</h3>
                </div>
                <div className="p-6">
                  <div className="space-y-4">
                    {upcomingMeetings.map((meeting) => (
                      <div key={meeting.id} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900">{meeting.menteeName}</p>
                          <p className="text-xs text-gray-500">{meeting.menteeTitle}</p>
                          <p className="text-xs text-gray-600 mt-1">{meeting.topic}</p>
                          <p className="text-xs text-blue-600 mt-1">{meeting.locationDisplay}</p>
                          <div className="flex items-center justify-between mt-2">
                            <p className="text-xs font-medium text-gray-700">{meeting.date}</p>
                            <p className="text-xs text-gray-500">{meeting.time}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4">
                    <Link href="/schedule" className="w-full flex justify-center items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100">
                      View Schedule
                    </Link>
                  </div>
                </div>
              </div>

              {/* Recent Activity */}
              <div className="bg-white shadow rounded-lg">
                <div className="px-6 py-5 border-b border-gray-200">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">Recent Activity</h3>
                </div>
                <div className="p-6">
                  <div className="space-y-4">
                    {recentActivity.map((activity) => (
                      <div key={activity.id} className="flex items-start space-x-3">
                        <div className="text-lg">{activity.icon}</div>
                        <div className="flex-1">
                          <p className="text-sm text-gray-900">{activity.message}</p>
                          <p className="text-xs text-gray-500">{activity.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
