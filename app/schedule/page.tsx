'use client'

import { useState } from 'react'
import { Navigation } from '@/components/navigation'

export default function SchedulePage() {
  type ViewType = 'calendar' | 'availability' | 'meetings'
  const [selectedView, setSelectedView] = useState<ViewType>('calendar')
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [bufferTimeMinutes, setBufferTimeMinutes] = useState(10)

  // Mock calendar data
  const upcomingMeetings = [
    {
      id: 1,
      title: 'Growth Strategy Session',
      mentee: 'Alex Thompson',
      date: '2024-12-26',
      time: '2:00 PM - 3:00 PM',
      status: 'confirmed',
      type: 'video_call',
      agenda: 'Discuss scaling strategies for EduTech platform'
    },
    {
      id: 2,
      title: 'Financial Planning Review',
      mentee: 'Maria Gonzalez',
      date: '2024-12-28',
      time: '10:00 AM - 11:00 AM',
      status: 'pending',
      type: 'in_person',
      agenda: 'Review financial model and fundraising strategy'
    },
    {
      id: 3,
      title: 'Technical Architecture Discussion',
      mentee: 'David Park',
      date: '2024-12-30',
      time: '3:00 PM - 4:00 PM',
      status: 'confirmed',
      type: 'video_call',
      agenda: 'AI/ML infrastructure scaling challenges'
    }
  ]

  const availabilitySlots = [
    { day: 'Monday', slots: ['9:00 AM - 11:00 AM', '2:00 PM - 5:00 PM'] },
    { day: 'Tuesday', slots: ['10:00 AM - 12:00 PM', '1:00 PM - 4:00 PM'] },
    { day: 'Wednesday', slots: ['9:00 AM - 11:00 AM'] },
    { day: 'Thursday', slots: ['2:00 PM - 5:00 PM'] },
    { day: 'Friday', slots: ['9:00 AM - 12:00 PM'] },
    { day: 'Saturday', slots: [] },
    { day: 'Sunday', slots: [] }
  ]

  const recentMeetings = [
    {
      id: 1,
      title: 'Product Strategy Session',
      mentee: 'Lisa Wang',
      date: '2024-12-23',
      time: '2:00 PM',
      status: 'completed',
      rating: 5,
      feedback: 'Excellent insights on product-market fit!'
    },
    {
      id: 2,
      title: 'Team Leadership Workshop',
      mentee: 'Carlos Rodriguez',
      date: '2024-12-20',
      time: '11:00 AM',
      status: 'completed',
      rating: 4,
      feedback: 'Very helpful for scaling our team.'
    }
  ]

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const currentMonth = selectedDate.toLocaleString('default', { month: 'long', year: 'numeric' })

  // Simple calendar generation
  const generateCalendarDays = () => {
    const year = selectedDate.getFullYear()
    const month = selectedDate.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const firstDayOfWeek = firstDay.getDay()
    const daysInMonth = lastDay.getDate()
    
    const days = []
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < firstDayOfWeek; i++) {
      days.push(null)
    }
    
    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(day)
    }
    
    return days
  }

  const calendarDays = generateCalendarDays()

  const navigateMonth = (direction: 'prev' | 'next') => {
    const newDate = new Date(selectedDate)
    if (direction === 'prev') {
      newDate.setMonth(newDate.getMonth() - 1)
    } else {
      newDate.setMonth(newDate.getMonth() + 1)
    }
    setSelectedDate(newDate)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="py-10">
        <header className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="md:flex md:items-center md:justify-between">
            <div className="flex-1 min-w-0">
              <h1 className="text-3xl font-bold leading-tight text-gray-900">Schedule Management</h1>
              <p className="mt-2 text-gray-600">Manage your availability and upcoming meetings</p>
            </div>
          </div>
        </header>
        
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
          {/* View Toggle */}
          <div className="mb-8">
            <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
              {[
                { key: 'calendar', label: 'Calendar' },
                { key: 'availability', label: 'Availability' },
                { key: 'meetings', label: 'Meetings' }
              ].map((view) => (
                <button
                  key={view.key}
                  onClick={() => setSelectedView(view.key as ViewType)}
                  className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
                    selectedView === view.key
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {view.label}
                </button>
              ))}
            </div>
          </div>

          {/* Calendar View */}
          {selectedView === 'calendar' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                <div className="bg-white shadow rounded-lg">
                  <div className="px-6 py-4 border-b border-gray-200">
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-medium text-gray-900">{currentMonth}</h2>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => navigateMonth('prev')}
                          className="p-2 hover:bg-gray-100 rounded-md"
                        >
                          ←
                        </button>
                        <button
                          onClick={() => navigateMonth('next')}
                          className="p-2 hover:bg-gray-100 rounded-md"
                        >
                          →
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-6">
                    <div className="grid grid-cols-7 gap-1 mb-4">
                      {weekDays.map((day) => (
                        <div key={day} className="p-2 text-center text-sm font-medium text-gray-500">
                          {day}
                        </div>
                      ))}
                    </div>
                    
                    <div className="grid grid-cols-7 gap-1">
                      {calendarDays.map((day, index) => (
                        <div
                          key={index}
                          className={`p-2 h-12 text-center text-sm ${
                            day 
                              ? 'hover:bg-gray-100 cursor-pointer rounded-md' 
                              : ''
                          } ${
                            day === new Date().getDate() && 
                            selectedDate.getMonth() === new Date().getMonth() &&
                            selectedDate.getFullYear() === new Date().getFullYear()
                              ? 'bg-blue-100 text-blue-600 font-medium'
                              : day ? 'text-gray-900' : ''
                          }`}
                        >
                          {day && (
                            <div>
                              <div>{day}</div>
                              {/* Show meeting indicators */}
                              {upcomingMeetings.some(meeting => 
                                new Date(meeting.date).getDate() === day &&
                                new Date(meeting.date).getMonth() === selectedDate.getMonth()
                              ) && (
                                <div className="w-1 h-1 bg-blue-600 rounded-full mx-auto mt-1"></div>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-white shadow rounded-lg">
                  <div className="px-6 py-5 border-b border-gray-200">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">Upcoming Meetings</h3>
                  </div>
                  <div className="p-6">
                    <div className="space-y-4">
                      {upcomingMeetings.slice(0, 3).map((meeting) => (
                        <div key={meeting.id} className="border-l-4 border-blue-500 pl-4 py-2">
                          <div className="text-sm font-medium text-gray-900">{meeting.title}</div>
                          <div className="text-sm text-gray-600">{meeting.mentee}</div>
                          <div className="text-xs text-gray-500">{meeting.date} • {meeting.time}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Availability View */}
          {selectedView === 'availability' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white shadow rounded-lg">
                <div className="px-6 py-5 border-b border-gray-200">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">Weekly Availability</h3>
                </div>
                <div className="p-6">
                  <div className="space-y-4">
                    {availabilitySlots.map((daySlot) => (
                      <div key={daySlot.day} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                        <div className="text-sm font-medium text-gray-900 w-20">{daySlot.day}</div>
                        <div className="flex-1">
                          {daySlot.slots.length > 0 ? (
                            <div className="space-y-1">
                              {daySlot.slots.map((slot, index) => (
                                <span
                                  key={index}
                                  className="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full mr-2"
                                >
                                  {slot}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-sm text-gray-500">Not available</span>
                          )}
                        </div>
                        <button className="text-blue-600 hover:text-blue-800 text-sm">Edit</button>
                      </div>
                    ))}
                  </div>
                  <div className="mt-6 space-y-3">
                    <button 
                      onClick={() => {
                        // Mock save buffer time settings
                        alert(`Buffer time updated to ${bufferTimeMinutes} minutes`)
                      }}
                      className="w-full bg-green-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-green-700"
                    >
                      Save Buffer Settings
                    </button>
                    <button className="w-full bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700">
                      Update Availability
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-white shadow rounded-lg">
                <div className="px-6 py-5 border-b border-gray-200">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">Availability Settings</h3>
                </div>
                <div className="p-6 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Default Meeting Duration
                    </label>
                    <select className="w-full px-3 py-2 border border-gray-300 rounded-md">
                      <option>30 minutes</option>
                      <option>45 minutes</option>
                      <option>60 minutes</option>
                      <option>90 minutes</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Buffer Time Between Meetings
                    </label>
                    <select 
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      value={bufferTimeMinutes}
                      onChange={(e) => setBufferTimeMinutes(parseInt(e.target.value))}
                    >
                      <option value={0}>No buffer</option>
                      <option value={5}>5 minutes</option>
                      <option value={10}>10 minutes</option>
                      <option value={15}>15 minutes</option>
                    </select>
                    <p className="text-xs text-gray-500 mt-1">
                      Time between meetings for preparation and transition
                    </p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Advance Notice Required
                    </label>
                    <select className="w-full px-3 py-2 border border-gray-300 rounded-md">
                      <option>1 hour</option>
                      <option>2 hours</option>
                      <option>1 day</option>
                      <option>2 days</option>
                    </select>
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="auto-accept"
                      className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                    />
                    <label htmlFor="auto-accept" className="ml-2 text-sm text-gray-700">
                      Auto-accept meeting requests
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Meetings View */}
          {selectedView === 'meetings' && (
            <div className="space-y-8">
              {/* Upcoming Meetings */}
              <div className="bg-white shadow rounded-lg">
                <div className="px-6 py-5 border-b border-gray-200">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">Upcoming Meetings</h3>
                </div>
                <div className="p-6">
                  <div className="space-y-4">
                    {upcomingMeetings.map((meeting) => (
                      <div key={meeting.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="text-lg font-medium text-gray-900">{meeting.title}</h4>
                            <p className="text-sm text-gray-600">with {meeting.mentee}</p>
                            <p className="text-sm text-gray-500 mt-1">{meeting.date} • {meeting.time}</p>
                            <p className="text-sm text-gray-700 mt-2">{meeting.agenda}</p>
                            <div className="flex items-center mt-3 space-x-4">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                meeting.status === 'confirmed' 
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-yellow-100 text-yellow-800'
                              }`}>
                                {meeting.status}
                              </span>
                              <span className="text-xs text-gray-500">{meeting.type === 'video_call' ? '📹 Video Call' : '🏢 In Person'}</span>
                            </div>
                          </div>
                          <div className="flex space-x-2">
                            <button className="text-blue-600 hover:text-blue-800 text-sm">Reschedule</button>
                            <button className="text-red-600 hover:text-red-800 text-sm">Cancel</button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recent Meetings */}
              <div className="bg-white shadow rounded-lg">
                <div className="px-6 py-5 border-b border-gray-200">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">Recent Meetings</h3>
                </div>
                <div className="p-6">
                  <div className="space-y-4">
                    {recentMeetings.map((meeting) => (
                      <div key={meeting.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="text-lg font-medium text-gray-900">{meeting.title}</h4>
                            <p className="text-sm text-gray-600">with {meeting.mentee}</p>
                            <p className="text-sm text-gray-500 mt-1">{meeting.date} • {meeting.time}</p>
                            <p className="text-sm text-gray-700 mt-2">&ldquo;{meeting.feedback}&rdquo;</p>
                            <div className="flex items-center mt-3">
                              <span className="text-yellow-400">
                                {'★'.repeat(meeting.rating)}{'☆'.repeat(5 - meeting.rating)}
                              </span>
                              <span className="ml-2 text-sm text-gray-500">({meeting.rating}/5)</span>
                            </div>
                          </div>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            Completed
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
