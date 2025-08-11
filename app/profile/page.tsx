'use client'

import Link from 'next/link'
import { Navigation } from '@/components/navigation'
import { DocumentUpload } from '@/components/profile/document-upload'
import { useDemoUserContext } from '@/components/demo-user-provider'

export default function ProfilePage() {
  const { user } = useDemoUserContext()
  
  if (!user) {
    return <div>Loading...</div>
  }

  // Use the demo user data
  const userProfile = {
    id: user.id,
    name: `${user.firstName} ${user.lastName}`,
    email: user.email,
    role: user.role,
    title: user.title || 'Member',
    company: user.company || 'N/A',
    location: user.location || 'Austin, TX',
    bio: user.bio || 'No bio available.',
    expertise: user.expertiseAreas || [],
    interests: user.technologies || [],
    stage: (user as any).stage || 'growth',
    availabilityStatus: user.status === 'active' ? 'available' : 'busy',
    reputationScore: 4.8,
    totalMeetings: 45,
    responseRate: 95,
    joinedDate: user.joinedAt?.toISOString().split('T')[0] || '2023-06-15',
    lastActive: user.lastActive?.toISOString() || new Date().toISOString()
  }

  const recentActivity = [
    {
      id: 1,
      type: 'meeting_completed',
      date: '2024-12-23',
      description: 'Completed mentoring session with Alex Thompson'
    },
    {
      id: 2,
      type: 'profile_updated',
      date: '2024-12-20',
      description: 'Updated expertise tags and availability'
    },
    {
      id: 3,
      type: 'match_created',
      date: '2024-12-18',
      description: 'Matched with Maria Gonzalez for product strategy'
    }
  ]

  const stats = [
    { label: 'Total Meetings', value: userProfile.totalMeetings },
    { label: 'Response Rate', value: `${userProfile.responseRate}%` },
    { label: 'Reputation Score', value: `${userProfile.reputationScore}/5.0` },
    { label: 'Member Since', value: new Date(userProfile.joinedDate).getFullYear() }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="py-10">
        <header className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="md:flex md:items-center md:justify-between">
            <div className="flex-1 min-w-0">
              <h1 className="text-3xl font-bold leading-tight text-gray-900">Profile</h1>
            </div>
            <div className="mt-4 flex md:mt-0 md:ml-4">
              <Link
                href="/profile/edit"
                className="ml-3 inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
              >
                Edit Profile
              </Link>
            </div>
          </div>
        </header>
        
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Profile Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Basic Info Card */}
              <div className="bg-white shadow rounded-lg">
                <div className="p-6">
                  <div className="flex items-center">
                    <div className="h-20 w-20 rounded-full bg-blue-600 flex items-center justify-center">
                      <span className="text-2xl font-medium text-white">
                        {userProfile.name.split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                    <div className="ml-6">
                      <h2 className="text-2xl font-bold text-gray-900">{userProfile.name}</h2>
                      <p className="text-lg text-gray-600">{userProfile.title} at {userProfile.company}</p>
                      <p className="text-sm text-gray-500">{userProfile.location}</p>
                      <div className="mt-2 flex items-center">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          userProfile.availabilityStatus === 'available' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {userProfile.availabilityStatus === 'available' ? 'Available' : 'Busy'}
                        </span>
                        <span className="ml-2 text-sm text-gray-500 capitalize">
                          {userProfile.role}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bio Section */}
              <div className="bg-white shadow rounded-lg">
                <div className="px-6 py-5 border-b border-gray-200">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">About</h3>
                </div>
                <div className="p-6">
                  <p className="text-gray-700 leading-relaxed">{userProfile.bio}</p>
                </div>
              </div>

              {/* Expertise & Interests */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white shadow rounded-lg">
                  <div className="px-6 py-5 border-b border-gray-200">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">Expertise</h3>
                  </div>
                  <div className="p-6">
                    <div className="flex flex-wrap gap-2">
                      {userProfile.expertise.map((skill, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="bg-white shadow rounded-lg">
                  <div className="px-6 py-5 border-b border-gray-200">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">Interests</h3>
                  </div>
                  <div className="p-6">
                    <div className="flex flex-wrap gap-2">
                      {userProfile.interests.map((interest, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800"
                        >
                          {interest}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Documents Section - Only for mentees */}
              {userProfile.role === 'mentee' && (
                <DocumentUpload userId={userProfile.id} />
              )}

              {/* Recent Activity */}
              <div className="bg-white shadow rounded-lg">
                <div className="px-6 py-5 border-b border-gray-200">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">Recent Activity</h3>
                </div>
                <div className="p-6">
                  <div className="flow-root">
                    <ul className="-mb-8">
                      {recentActivity.map((activity, activityIdx) => (
                        <li key={activity.id}>
                          <div className="relative pb-8">
                            {activityIdx !== recentActivity.length - 1 ? (
                              <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200" />
                            ) : null}
                            <div className="relative flex space-x-3">
                              <div>
                                <span className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white ${
                                  activity.type === 'meeting_completed' ? 'bg-green-500' :
                                  activity.type === 'profile_updated' ? 'bg-blue-500' :
                                  'bg-purple-500'
                                }`}>
                                  <svg className="h-5 w-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                  </svg>
                                </span>
                              </div>
                              <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                                <div>
                                  <p className="text-sm text-gray-700">{activity.description}</p>
                                </div>
                                <div className="text-right text-sm whitespace-nowrap text-gray-500">
                                  {new Date(activity.date).toLocaleDateString()}
                                </div>
                              </div>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Stats Card */}
              <div className="bg-white shadow rounded-lg">
                <div className="px-6 py-5 border-b border-gray-200">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">Statistics</h3>
                </div>
                <div className="p-6">
                  <dl className="space-y-4">
                    {stats.map((stat, index) => (
                      <div key={index} className="flex justify-between">
                        <dt className="text-sm font-medium text-gray-500">{stat.label}</dt>
                        <dd className="text-sm font-medium text-gray-900">{stat.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-white shadow rounded-lg">
                <div className="px-6 py-5 border-b border-gray-200">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">Quick Actions</h3>
                </div>
                <div className="p-6 space-y-3">
                  <Link
                    href="/matches"
                    className="w-full flex justify-center items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
                  >
                    Find Matches
                  </Link>
                  <Link
                    href="/schedule"
                    className="w-full flex justify-center items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                  >
                    Manage Schedule
                  </Link>
                  <Link
                    href="/profile/edit"
                    className="w-full flex justify-center items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                  >
                    Edit Profile
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
