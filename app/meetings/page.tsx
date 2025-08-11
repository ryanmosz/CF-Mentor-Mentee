'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Navigation } from '@/components/navigation'
import { FeedbackModal } from '@/components/ui/feedback-modal'
import { useDemoUserContext } from '@/components/demo-user-provider'
import { mockFeedback } from '@/lib/mocks/feedback'

interface Meeting {
  id: string
  mentorName: string
  mentorTitle: string
  mentorCompany: string
  date: string
  time: string
  duration: number
  status: 'upcoming' | 'completed' | 'cancelled'
  topic: string
  meetingType: 'video' | 'phone' | 'in-person'
  joinUrl?: string
  notes?: string
}

export default function MeetingsPage() {
  const searchParams = useSearchParams()
  const justBooked = searchParams.get('booked') === 'true'
  const { user } = useDemoUserContext()
  
  const [meetings, setMeetings] = useState<Meeting[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'completed'>('all')
  const [feedbackModal, setFeedbackModal] = useState<{
    isOpen: boolean
    meetingId: string
    toUserId: string
    toUserName: string
    meetingTitle: string
  }>({
    isOpen: false,
    meetingId: '',
    toUserId: '',
    toUserName: '',
    meetingTitle: ''
  })

  useEffect(() => {
    // Fetch meetings from API
    const fetchMeetings = async () => {
      try {
        const response = await fetch('/api/bookings', {
          headers: {
            'Authorization': 'Bearer mentee-token-alex'
          }
        })
        
        if (response.ok) {
          const data = await response.json()
          setMeetings(data.data?.bookings || [])
        } else {
          // Fallback to mock data
          setMeetings(mockMeetings)
        }
      } catch (error) {
        console.error('Error fetching meetings:', error)
        setMeetings(mockMeetings)
      } finally {
        setIsLoading(false)
      }
    }

    fetchMeetings()
  }, [])

  // Mock meetings data
  const mockMeetings: Meeting[] = [
    {
      id: '1',
      mentorName: 'Mike Rodriguez',
      mentorTitle: 'Head of Growth',
      mentorCompany: 'GrowthCorp',
      date: '2024-12-26',
      time: '14:00',
      duration: 60,
      status: 'upcoming',
      topic: 'Growth Strategy Deep Dive',
      meetingType: 'video',
      joinUrl: 'https://meet.google.com/abc-def-ghi'
    },
    {
      id: '2',
      mentorName: 'Jennifer Kim',
      mentorTitle: 'CFO',
      mentorCompany: 'FinanceHub',
      date: '2024-12-28',
      time: '10:00',
      duration: 60,
      status: 'upcoming',
      topic: 'Fundraising Preparation',
      meetingType: 'video',
      joinUrl: 'https://zoom.us/j/123456789'
    },
    {
      id: '3',
      mentorName: 'Sarah Chen',
      mentorTitle: 'VP Engineering',
      mentorCompany: 'TechStartup Inc',
      date: '2024-12-20',
      time: '15:00',
      duration: 60,
      status: 'completed',
      topic: 'Engineering Team Scaling',
      meetingType: 'video',
      notes: 'Great session on hiring processes and team structure. Follow up on engineering metrics dashboard.'
    },
    {
      id: '4',
      mentorName: 'David Park',
      mentorTitle: 'CTO',
      mentorCompany: 'HealthTech Solutions',
      date: '2024-12-15',
      time: '11:00',
      duration: 60,
      status: 'completed',
      topic: 'Technology Stack Review',
      meetingType: 'video',
      notes: 'Discussed microservices architecture and AI integration. Recommended serverless approach for MVP.'
    }
  ]

  const filteredMeetings = meetings.filter(meeting => {
    if (filter === 'all') return true
    return meeting.status === filter
  })

  const upcomingMeetings = meetings.filter(m => m.status === 'upcoming')
  const completedMeetings = meetings.filter(m => m.status === 'completed')

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    })
  }

  const formatTime = (timeStr: string) => {
    const [hours, minutes] = timeStr.split(':')
    const date = new Date()
    date.setHours(parseInt(hours), parseInt(minutes))
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    })
  }

  const isToday = (dateStr: string) => {
    const today = new Date().toDateString()
    const meetingDate = new Date(dateStr).toDateString()
    return today === meetingDate
  }

  const isTomorrow = (dateStr: string) => {
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    const meetingDate = new Date(dateStr).toDateString()
    return tomorrow.toDateString() === meetingDate
  }

  const handleLeaveFeedback = (meeting: Meeting) => {
    // Determine who to give feedback to
    const isUserMentor = user?.role === 'mentor'
    const toUserId = isUserMentor ? 'mentee-id' : 'mentor-id' // In real app, this would come from meeting data
    const toUserName = meeting.mentorName // In real app, would be dynamic based on role
    
    setFeedbackModal({
      isOpen: true,
      meetingId: meeting.id,
      toUserId,
      toUserName,
      meetingTitle: meeting.topic
    })
  }

  const hasFeedbackBeenGiven = (meetingId: string) => {
    if (!user) return false
    const existingFeedback = mockFeedback.getFeedbackForMeeting(meetingId)
    return existingFeedback.some(f => f.fromUserId === user.id)
  }

  const closeFeedbackModal = () => {
    setFeedbackModal({
      isOpen: false,
      meetingId: '',
      toUserId: '',
      toUserName: '',
      meetingTitle: ''
    })
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="py-8">
        <header className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold leading-tight text-gray-900">Your Meetings</h1>
              <p className="mt-2 text-lg text-gray-600">
                Manage your scheduled mentoring sessions
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <Link
                href="/matches"
                className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Book New Meeting
              </Link>
            </div>
          </div>
        </header>
        
        {/* Success Message */}
        {justBooked && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center">
                <svg className="w-5 h-5 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span className="text-green-800 font-medium">Meeting booked successfully! Check your email for confirmation details.</span>
              </div>
            </div>
          </div>
        )}
        
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="h-12 w-12 rounded-lg bg-blue-100 flex items-center justify-center">
                  <svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Upcoming</p>
                  <p className="text-2xl font-semibold text-gray-900">{upcomingMeetings.length}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="h-12 w-12 rounded-lg bg-green-100 flex items-center justify-center">
                  <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Completed</p>
                  <p className="text-2xl font-semibold text-gray-900">{completedMeetings.length}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="h-12 w-12 rounded-lg bg-purple-100 flex items-center justify-center">
                  <svg className="w-6 h-6 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Total Hours</p>
                  <p className="text-2xl font-semibold text-gray-900">{meetings.length}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="bg-white rounded-lg shadow mb-6">
            <div className="border-b border-gray-200">
              <nav className="-mb-px flex space-x-8 px-6">
                {[
                  { key: 'all', label: 'All Meetings', count: meetings.length },
                  { key: 'upcoming', label: 'Upcoming', count: upcomingMeetings.length },
                  { key: 'completed', label: 'Completed', count: completedMeetings.length }
                ].map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setFilter(tab.key as typeof filter)}
                    className={`py-4 px-1 border-b-2 font-medium text-sm ${
                      filter === tab.key
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    {tab.label} ({tab.count})
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Meetings List */}
          {isLoading ? (
            <div className="space-y-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white rounded-lg shadow p-6 animate-pulse">
                  <div className="flex items-center space-x-4">
                    <div className="h-12 w-12 bg-gray-200 rounded-full"></div>
                    <div className="space-y-2 flex-1">
                      <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/3"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredMeetings.length === 0 ? (
            <div className="text-center py-12">
              <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                <path d="M8 14v20c0 4.418 7.163 8 16 8 1.381 0 2.721-.087 4-.252M8 14c0 4.418 7.163 8 16 8s16-3.582 16-8M8 14c0-4.418 7.163-8 16-8s16 3.582 16 8m0 0v14m-16-4h.01M32 32v6m-16-6h.01m16-18h.01M16 14h.01" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <h3 className="mt-2 text-lg font-medium text-gray-900">No meetings found</h3>
              <p className="mt-1 text-sm text-gray-500">
                {filter === 'upcoming' 
                  ? "You don't have any upcoming meetings scheduled."
                  : filter === 'completed'
                  ? "You haven't completed any meetings yet."
                  : "You haven't scheduled any meetings yet."
                }
              </p>
              <div className="mt-6">
                <Link
                  href="/matches"
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                >
                  Book Your First Meeting
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {filteredMeetings.map((meeting) => (
                <div key={meeting.id} className="bg-white rounded-lg shadow-lg hover:shadow-xl transition-shadow">
                  <div className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-4">
                        <div className="h-14 w-14 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center">
                          <span className="text-lg font-semibold text-white">
                            {meeting.mentorName.split(' ').map(n => n[0]).join('')}
                          </span>
                        </div>
                        
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="text-lg font-semibold text-gray-900">{meeting.mentorName}</h3>
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              meeting.status === 'upcoming' 
                                ? 'bg-blue-100 text-blue-800'
                                : meeting.status === 'completed'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {meeting.status}
                            </span>
                            {isToday(meeting.date) && (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                                Today
                              </span>
                            )}
                            {isTomorrow(meeting.date) && (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                Tomorrow
                              </span>
                            )}
                          </div>
                          
                          <p className="text-sm text-gray-600 mb-1">{meeting.mentorTitle} at {meeting.mentorCompany}</p>
                          <p className="text-lg font-medium text-gray-900 mb-2">{meeting.topic}</p>
                          
                          <div className="flex items-center space-x-6 text-sm text-gray-500 mb-4">
                            <div className="flex items-center">
                              <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                              </svg>
                              {formatDate(meeting.date)}
                            </div>
                            <div className="flex items-center">
                              <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                              </svg>
                              {formatTime(meeting.time)}
                            </div>
                            <div className="flex items-center">
                              <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
                              </svg>
                              {meeting.duration} min
                            </div>
                          </div>
                          
                          {meeting.notes && (
                            <div className="bg-gray-50 rounded-lg p-3 mb-4">
                              <p className="text-sm text-gray-700">{meeting.notes}</p>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex flex-col space-y-2">
                        {meeting.status === 'upcoming' && meeting.joinUrl && (
                          <a
                            href={meeting.joinUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-green-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-green-700 transition-colors text-center"
                          >
                            Join Meeting
                          </a>
                        )}
                        
                        <button className="bg-gray-100 text-gray-700 px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-200 transition-colors">
                          View Details
                        </button>
                        
                        {meeting.status === 'completed' && !hasFeedbackBeenGiven(meeting.id) && (
                          <button 
                            onClick={() => handleLeaveFeedback(meeting)}
                            className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
                          >
                            Leave Feedback
                          </button>
                        )}
                        
                        {meeting.status === 'completed' && hasFeedbackBeenGiven(meeting.id) && (
                          <span className="text-green-600 text-sm font-medium px-4 py-2">
                            ✓ Feedback Given
                          </span>
                        )}
                        
                        {meeting.status === 'upcoming' && (
                          <button className="text-red-600 hover:text-red-800 text-sm font-medium">
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Feedback Modal */}
      <FeedbackModal
        isOpen={feedbackModal.isOpen}
        onClose={closeFeedbackModal}
        meetingId={feedbackModal.meetingId}
        toUserId={feedbackModal.toUserId}
        toUserName={feedbackModal.toUserName}
        meetingTitle={feedbackModal.meetingTitle}
      />
    </div>
  )
}
