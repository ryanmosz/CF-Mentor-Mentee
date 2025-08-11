'use client'

import { useState } from 'react'
import { Navigation } from '@/components/navigation'
import { useDemoUserContext } from '@/components/demo-user-provider'

interface Mentee {
  id: string
  name: string
  title: string
  company: string
  email: string
  phone?: string
  linkedIn?: string
  startDate: string
  status: 'active' | 'paused' | 'completed'
  totalSessions: number
  nextSession?: {
    date: string
    time: string
    agenda: string
  }
  lastSession?: {
    date: string
    rating: number
    feedback: string
  }
  tags: string[]
  notes: string
  profilePic?: string
}

export default function MenteesPage() {
  const { user } = useDemoUserContext()
  
  const [mentees] = useState<Mentee[]>([
    {
      id: '550e8400-e29b-41d4-a716-446655440004',
      name: 'Alex Thompson',
      title: 'CEO',
      company: 'EduTech Solutions',
      email: 'alex.thompson@edutech.com',
      linkedIn: '/in/alex-thompson-edutech',
      startDate: '2024-10-15',
      status: 'active',
      totalSessions: 8,
      nextSession: {
        date: '2024-12-26',
        time: '2:00 PM',
        agenda: 'Scaling engineering teams and technical leadership'
      },
      lastSession: {
        date: '2024-12-19',
        rating: 5,
        feedback: 'Excellent insights on technical architecture!'
      },
      tags: ['Technical Leadership', 'Scaling', 'Engineering Management'],
      notes: 'Highly motivated CEO working on scaling their engineering team. Strong technical background but needs guidance on leadership transition.'
    },
    {
      id: '550e8400-e29b-41d4-a716-446655440005',
      name: 'Maria Gonzalez',
      title: 'Founder',
      company: 'RetailTech',
      email: 'maria@retailtech.com',
      linkedIn: '/in/maria-gonzalez-retail',
      startDate: '2024-11-01',
      status: 'active',
      totalSessions: 4,
      nextSession: {
        date: '2024-12-27',
        time: '4:00 PM',
        agenda: 'Product development and go-to-market strategy'
      },
      lastSession: {
        date: '2024-12-20',
        rating: 4,
        feedback: 'Great advice on product roadmap planning.'
      },
      tags: ['Product Strategy', 'Go-to-Market', 'Retail'],
      notes: 'First-time founder with strong domain expertise in retail. Needs guidance on product development processes and team building.'
    },
    {
      id: '550e8400-e29b-41d4-a716-446655440006',
      name: 'David Park',
      title: 'CTO',
      company: 'HealthTech Innovations',
      email: 'david.park@healthtech.com',
      linkedIn: '/in/david-park-healthtech',
      startDate: '2024-09-20',
      status: 'active',
      totalSessions: 12,
      nextSession: {
        date: '2024-12-28',
        time: '10:00 AM',
        agenda: 'Technical architecture and system design'
      },
      lastSession: {
        date: '2024-12-21',
        rating: 5,
        feedback: 'Amazing deep dive into microservices architecture!'
      },
      tags: ['System Architecture', 'Healthcare', 'AI/ML'],
      notes: 'Experienced engineer transitioning to CTO role. Focus on strategic thinking and architecture decisions for healthcare AI platform.'
    },
    {
      id: '550e8400-e29b-41d4-a716-446655440007',
      name: 'Jennifer Wilson',
      title: 'VP Product',
      company: 'FinanceApp',
      email: 'jennifer@financeapp.com',
      startDate: '2024-08-10',
      status: 'completed',
      totalSessions: 15,
      lastSession: {
        date: '2024-12-15',
        rating: 5,
        feedback: 'Achieved all our goals for product leadership development!'
      },
      tags: ['Product Management', 'Finance', 'Leadership'],
      notes: 'Successfully transitioned from senior PM to VP Product. Completed mentorship program with excellent results.'
    }
  ])

  const [selectedMentee, setSelectedMentee] = useState<Mentee | null>(null)
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'paused' | 'completed'>('all')

  const filteredMentees = filterStatus === 'all' 
    ? mentees 
    : mentees.filter(mentee => mentee.status === filterStatus)

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800'
      case 'paused':
        return 'bg-yellow-100 text-yellow-800'
      case 'completed':
        return 'bg-blue-100 text-blue-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  if (user.role !== 'mentor') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900">Access Restricted</h2>
          <p className="text-gray-600 mt-2">This page is only available for mentors.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="py-10">
        <header className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="md:flex md:items-center md:justify-between">
            <div className="flex-1 min-w-0">
              <h1 className="text-3xl font-bold leading-tight text-gray-900">My Mentees</h1>
              <p className="mt-2 text-gray-600">Manage your current and past mentee relationships</p>
            </div>
            <div className="mt-4 md:mt-0">
              <div className="flex space-x-2">
                {['all', 'active', 'paused', 'completed'].map((status) => (
                  <button
                    key={status}
                    onClick={() => setFilterStatus(status as any)}
                    className={`px-3 py-2 text-sm font-medium rounded-md capitalize ${
                      filterStatus === status
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </header>
        
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Mentees List */}
            <div className="lg:col-span-2">
              <div className="bg-white shadow rounded-lg">
                <div className="px-6 py-5 border-b border-gray-200">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">
                    Mentees ({filteredMentees.length})
                  </h3>
                </div>
                <div className="divide-y divide-gray-200">
                  {filteredMentees.map((mentee) => (
                    <div
                      key={mentee.id}
                      className={`p-6 hover:bg-gray-50 cursor-pointer transition-colors ${
                        selectedMentee?.id === mentee.id ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                      }`}
                      onClick={() => setSelectedMentee(mentee)}
                    >
                      <div className="flex items-start space-x-4">
                        <div className="h-12 w-12 rounded-full bg-blue-600 flex items-center justify-center">
                          <span className="text-sm font-medium text-white">
                            {mentee.name.split(' ').map(n => n[0]).join('')}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <div>
                              <h4 className="text-lg font-medium text-gray-900">{mentee.name}</h4>
                              <p className="text-sm text-gray-600">{mentee.title} at {mentee.company}</p>
                            </div>
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(mentee.status)}`}>
                              {mentee.status}
                            </span>
                          </div>
                          
                          <div className="mt-2">
                            <div className="flex items-center text-sm text-gray-500 space-x-4">
                              <span>{mentee.totalSessions} sessions</span>
                              <span>Since {new Date(mentee.startDate).toLocaleDateString()}</span>
                              {mentee.lastSession && (
                                <span>Last: {new Date(mentee.lastSession.date).toLocaleDateString()}</span>
                              )}
                            </div>
                          </div>
                          
                          {mentee.nextSession && mentee.status === 'active' && (
                            <div className="mt-3 p-3 bg-green-50 rounded-md">
                              <p className="text-sm font-medium text-green-800">Next Session</p>
                              <p className="text-sm text-green-700">
                                {new Date(mentee.nextSession.date).toLocaleDateString()} at {mentee.nextSession.time}
                              </p>
                              <p className="text-xs text-green-600 mt-1">{mentee.nextSession.agenda}</p>
                            </div>
                          )}
                          
                          <div className="mt-3 flex flex-wrap gap-1">
                            {mentee.tags.slice(0, 3).map((tag) => (
                              <span
                                key={tag}
                                className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800"
                              >
                                {tag}
                              </span>
                            ))}
                            {mentee.tags.length > 3 && (
                              <span className="text-xs text-gray-500">+{mentee.tags.length - 3} more</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Mentee Detail Panel */}
            <div className="space-y-6">
              {selectedMentee ? (
                <>
                  {/* Mentee Profile */}
                  <div className="bg-white shadow rounded-lg">
                    <div className="px-6 py-5 border-b border-gray-200">
                      <h3 className="text-lg leading-6 font-medium text-gray-900">Mentee Profile</h3>
                    </div>
                    <div className="p-6">
                      <div className="text-center mb-6">
                        <div className="h-16 w-16 rounded-full bg-blue-600 flex items-center justify-center mx-auto mb-3">
                          <span className="text-lg font-medium text-white">
                            {selectedMentee.name.split(' ').map(n => n[0]).join('')}
                          </span>
                        </div>
                        <h4 className="text-xl font-medium text-gray-900">{selectedMentee.name}</h4>
                        <p className="text-sm text-gray-600">{selectedMentee.title}</p>
                        <p className="text-sm text-gray-600">{selectedMentee.company}</p>
                      </div>

                      <div className="space-y-3">
                        <div>
                          <span className="text-sm font-medium text-gray-700">Email:</span>
                          <p className="text-sm text-gray-900">{selectedMentee.email}</p>
                        </div>
                        
                        {selectedMentee.linkedIn && (
                          <div>
                            <span className="text-sm font-medium text-gray-700">LinkedIn:</span>
                            <p className="text-sm text-blue-600 hover:text-blue-800">
                              <a href={`https://linkedin.com${selectedMentee.linkedIn}`} target="_blank" rel="noopener noreferrer">
                                {selectedMentee.linkedIn}
                              </a>
                            </p>
                          </div>
                        )}
                        
                        <div>
                          <span className="text-sm font-medium text-gray-700">Start Date:</span>
                          <p className="text-sm text-gray-900">{new Date(selectedMentee.startDate).toLocaleDateString()}</p>
                        </div>
                        
                        <div>
                          <span className="text-sm font-medium text-gray-700">Total Sessions:</span>
                          <p className="text-sm text-gray-900">{selectedMentee.totalSessions}</p>
                        </div>

                        <div>
                          <span className="text-sm font-medium text-gray-700">Focus Areas:</span>
                          <div className="mt-1 flex flex-wrap gap-1">
                            {selectedMentee.tags.map((tag) => (
                              <span
                                key={tag}
                                className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-800"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Session History */}
                  <div className="bg-white shadow rounded-lg">
                    <div className="px-6 py-5 border-b border-gray-200">
                      <h3 className="text-lg leading-6 font-medium text-gray-900">Recent Activity</h3>
                    </div>
                    <div className="p-6">
                      {selectedMentee.lastSession && (
                        <div className="space-y-4">
                          <div>
                            <h4 className="text-sm font-medium text-gray-900">Last Session</h4>
                            <p className="text-sm text-gray-600 mt-1">
                              {new Date(selectedMentee.lastSession.date).toLocaleDateString()}
                            </p>
                            <div className="flex items-center mt-2">
                              <span className="text-yellow-400">
                                {'★'.repeat(selectedMentee.lastSession.rating)}{'☆'.repeat(5 - selectedMentee.lastSession.rating)}
                              </span>
                              <span className="ml-2 text-sm text-gray-500">({selectedMentee.lastSession.rating}/5)</span>
                            </div>
                            <p className="text-sm text-gray-700 mt-2 italic">
                              &ldquo;{selectedMentee.lastSession.feedback}&rdquo;
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Notes */}
                  <div className="bg-white shadow rounded-lg">
                    <div className="px-6 py-5 border-b border-gray-200">
                      <h3 className="text-lg leading-6 font-medium text-gray-900">Notes</h3>
                    </div>
                    <div className="p-6">
                      <p className="text-sm text-gray-700">{selectedMentee.notes}</p>
                      <div className="mt-4">
                        <button className="text-blue-600 hover:text-blue-800 text-sm">
                          Add Note
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="bg-white shadow rounded-lg">
                    <div className="px-6 py-5 border-b border-gray-200">
                      <h3 className="text-lg leading-6 font-medium text-gray-900">Quick Actions</h3>
                    </div>
                    <div className="p-6 space-y-3">
                      <button className="w-full bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700">
                        Schedule Session
                      </button>
                      <button className="w-full bg-white text-gray-700 px-4 py-2 rounded-md text-sm font-medium border border-gray-300 hover:bg-gray-50">
                        Send Message
                      </button>
                      <button className="w-full bg-white text-gray-700 px-4 py-2 rounded-md text-sm font-medium border border-gray-300 hover:bg-gray-50">
                        View Full History
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="bg-white shadow rounded-lg p-6">
                  <div className="text-center text-gray-500">
                    <p>Select a mentee to view details</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
