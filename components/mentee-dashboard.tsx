'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { Navigation } from '@/components/navigation'

interface AIMatch {
  id: string
  name: string
  title: string
  company: string
  expertise: string[]
  matchScore: number
  availability: string
  profilePic?: string
  bio: string
}

interface MenteeStats {
  aiMatches: number
  meetingsBooked: number
  profileViews: number
  responseRate: number
}

export function MenteeDashboard() {
  const [aiMatches, setAiMatches] = useState<AIMatch[]>([])
  const [stats, setStats] = useState<MenteeStats>({
    aiMatches: 0,
    meetingsBooked: 0,
    profileViews: 0,
    responseRate: 0
  })
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Fetch AI matches
    const fetchMatches = async () => {
      try {
        const response = await fetch('/api/matches', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer mentee-token-alex'
          },
          body: JSON.stringify({
            userId: '550e8400-e29b-41d4-a716-446655440004',
            limit: 5
          })
        })
        
        if (response.ok) {
          const data = await response.json()
          setAiMatches(data.data?.matches || [])
          setStats({
            aiMatches: data.data?.matches?.length || 0,
            meetingsBooked: 3,
            profileViews: 28,
            responseRate: 85
          })
        }
      } catch (error) {
        console.error('Error fetching matches:', error)
        // Fallback to mock data
        setAiMatches([
          {
            id: '1',
            name: 'Sarah Chen',
            title: 'VP Engineering',
            company: 'TechStartup Inc',
            expertise: ['Engineering Leadership', 'Team Scaling', 'Product Development'],
            matchScore: 95,
            availability: 'Available this week',
            bio: 'Experienced engineering leader with 8+ years scaling tech teams'
          },
          {
            id: '2', 
            name: 'Mike Rodriguez',
            title: 'Head of Growth',
            company: 'GrowthCorp',
            expertise: ['Growth Strategy', 'Marketing', 'User Acquisition'],
            matchScore: 92,
            availability: 'Available next week',
            bio: 'Growth expert who scaled 3 startups from 0 to $10M+ revenue'
          },
          {
            id: '3',
            name: 'Jennifer Kim',
            title: 'CFO',
            company: 'FinanceHub',
            expertise: ['Financial Planning', 'Fundraising', 'Operations'],
            matchScore: 88,
            availability: 'Available in 2 days',
            bio: 'Former investment banker turned startup CFO with 5 exits'
          }
        ])
        setStats({
          aiMatches: 3,
          meetingsBooked: 2,
          profileViews: 28,
          responseRate: 85
        })
      } finally {
        setIsLoading(false)
      }
    }

    fetchMatches()
  }, [])

  const upcomingMeetings = [
    {
      id: 1,
      mentorName: 'Mike Rodriguez',
      date: 'Tomorrow',
      time: '2:00 PM',
      topic: 'Growth Strategy Deep Dive',
      type: 'video'
    },
    {
      id: 2,
      mentorName: 'Jennifer Kim',
      date: 'Friday',
      time: '10:00 AM',
      topic: 'Fundraising Preparation',
      type: 'coffee'
    }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="py-8">
        <header className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold leading-tight text-gray-900">
                Welcome back, Alex
              </h1>
              <p className="mt-2 text-lg text-gray-600">
                Your AI-powered mentor discovery dashboard
              </p>
            </div>
            <Link
              href="/matches"
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
              Find More Mentors
            </Link>
          </div>
        </header>
        
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
            <div className="bg-white overflow-hidden shadow rounded-lg border-l-4 border-blue-500">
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
                      <dt className="text-sm font-medium text-gray-500 truncate">AI Matches</dt>
                      <dd className="text-2xl font-semibold text-gray-900">{stats.aiMatches}</dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg border-l-4 border-green-500">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-green-500 rounded-md flex items-center justify-center">
                      <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                      </svg>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Meetings Booked</dt>
                      <dd className="text-2xl font-semibold text-gray-900">{stats.meetingsBooked}</dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg border-l-4 border-purple-500">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-purple-500 rounded-md flex items-center justify-center">
                      <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM4.332 8.027a6.012 6.012 0 011.912-2.706C6.512 5.73 6.974 6 7.5 6A1.5 1.5 0 019 7.5V8a2 2 0 004 0v-.5A1.5 1.5 0 0114.5 6c.526 0 .988-.27 1.256-.679a6.012 6.012 0 011.912 2.706A8.002 8.002 0 0110 18a8.002 8.002 0 01-5.668-9.973z" clipRule="evenodd" />
                      </svg>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">Profile Views</dt>
                      <dd className="text-2xl font-semibold text-gray-900">{stats.profileViews}</dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg border-l-4 border-yellow-500">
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
                      <dt className="text-sm font-medium text-gray-500 truncate">Response Rate</dt>
                      <dd className="text-2xl font-semibold text-gray-900">{stats.responseRate}%</dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* AI Recommendations Section - Prominently Featured */}
          <div className="mb-8">
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg shadow-lg p-6 text-white mb-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold mb-2">🤖 AI-Powered Mentor Recommendations</h2>
                  <p className="text-blue-100">Personalized matches based on your goals, industry, and expertise needs</p>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold">{stats.aiMatches}</div>
                  <div className="text-sm text-blue-100">New matches</div>
                </div>
              </div>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="bg-white rounded-lg shadow p-6 animate-pulse">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2 mb-3"></div>
                    <div className="h-3 bg-gray-200 rounded w-full mb-4"></div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {aiMatches.map((match) => (
                  <div key={match.id} className="bg-white rounded-lg shadow-lg hover:shadow-xl transition-shadow border border-gray-200">
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center">
                        <div className="h-12 w-12 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center">
                        <span className="text-lg font-semibold text-white">
                        {(match.user.firstName[0] + match.user.lastName[0]).toUpperCase()}
                        </span>
                        </div>
                        <div className="ml-3">
                        <h3 className="text-lg font-semibold text-gray-900">{match.user.firstName} {match.user.lastName}</h3>
                        <p className="text-sm text-gray-600">{match.user.title}</p>
                        <p className="text-xs text-gray-500">{match.user.company}</p>
                        </div>
                        </div>
                        <div className="text-right">
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                            {Math.round(match.score * 100)}% match
                          </span>
                        </div>
                      </div>
                      
                      <p className="text-sm text-gray-700 mb-4 line-clamp-2">{match.user.bio}</p>
                      
                      <div className="mb-4">
                        <div className="flex flex-wrap gap-2">
                          {match.user.expertiseAreas.slice(0, 2).map((skill, index) => (
                            <span key={index} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                              {skill}
                            </span>
                          ))}
                          {match.user.expertiseAreas.length > 2 && (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                              +{match.user.expertiseAreas.length - 2}
                            </span>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center text-sm text-gray-500">
                          <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                          </svg>
                          Available
                        </div>
                        <Link
                          href={`/book?mentor=${match.user.id}`}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
                        >
                          Book Meeting
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Upcoming Meetings */}
            <div className="bg-white shadow-lg rounded-lg">
              <div className="px-6 py-5 border-b border-gray-200">
                <h3 className="text-lg leading-6 font-semibold text-gray-900">Upcoming Meetings</h3>
                <p className="text-sm text-gray-600">Your scheduled mentor sessions</p>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  {upcomingMeetings.map((meeting) => (
                    <div key={meeting.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
                      <div className="flex items-center">
                        <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                          <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                            {meeting.type === 'video' ? (
                              <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
                            ) : (
                              <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                            )}
                          </svg>
                        </div>
                        <div className="ml-4">
                          <p className="text-sm font-medium text-gray-900">{meeting.mentorName}</p>
                          <p className="text-sm text-gray-600">{meeting.topic}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-900">{meeting.date}</p>
                        <p className="text-sm text-gray-500">{meeting.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-6">
                  <Link href="/meetings" className="w-full flex justify-center items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 transition-colors">
                    View All Meetings
                  </Link>
                </div>
              </div>
            </div>

            {/* Quick Actions & Tips */}
            <div className="bg-white shadow-lg rounded-lg">
              <div className="px-6 py-5 border-b border-gray-200">
                <h3 className="text-lg leading-6 font-semibold text-gray-900">Quick Actions</h3>
                <p className="text-sm text-gray-600">Make the most of your mentorship journey</p>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  <Link href="/profile" className="block p-4 bg-yellow-50 rounded-lg border border-yellow-200 hover:bg-yellow-100 transition-colors">
                    <div className="flex items-center">
                      <div className="h-8 w-8 bg-yellow-500 rounded-md flex items-center justify-center">
                        <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div className="ml-3">
                        <p className="text-sm font-medium text-gray-900">Complete Your Profile</p>
                        <p className="text-xs text-gray-600">80% complete - add your goals and background</p>
                      </div>
                    </div>
                  </Link>
                  
                  <Link href="/matches" className="block p-4 bg-blue-50 rounded-lg border border-blue-200 hover:bg-blue-100 transition-colors">
                    <div className="flex items-center">
                      <div className="h-8 w-8 bg-blue-500 rounded-md flex items-center justify-center">
                        <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div className="ml-3">
                        <p className="text-sm font-medium text-gray-900">Explore More Mentors</p>
                        <p className="text-xs text-gray-600">Browse our full network of industry experts</p>
                      </div>
                    </div>
                  </Link>
                  
                  <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                    <div className="flex items-center">
                      <div className="h-8 w-8 bg-green-500 rounded-md flex items-center justify-center">
                        <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      </div>
                      <div className="ml-3">
                        <p className="text-sm font-medium text-gray-900">Pro Tip</p>
                        <p className="text-xs text-gray-600">Set specific goals before each meeting to maximize value</p>
                      </div>
                    </div>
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
