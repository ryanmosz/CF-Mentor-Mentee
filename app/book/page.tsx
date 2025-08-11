'use client'

import { useState, useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Navigation } from '@/components/navigation'

interface TimeSlot {
  id: string
  date: string
  time: string
  available: boolean
}

interface Mentor {
  id: string
  name: string
  title: string
  company: string
  expertise: string[]
  bio: string
  hourlyRate?: number
}

export default function BookMeetingPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const mentorId = searchParams.get('mentor')
  
  const [mentor, setMentor] = useState<Mentor | null>(null)
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedTime, setSelectedTime] = useState('')
  const [agenda, setAgenda] = useState('')
  const [meetingGoals, setMeetingGoals] = useState('')
  const [location, setLocation] = useState('online')
  const [customLocation, setCustomLocation] = useState('')
  const [, setIsLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Mock mentor data
  const mockMentors: Record<string, Mentor> = {
    '1': {
      id: '1',
      name: 'Sarah Chen',
      title: 'VP Engineering',
      company: 'TechStartup Inc',
      expertise: ['Engineering Leadership', 'Team Scaling', 'Product Development'],
      bio: 'Led engineering teams from 5 to 50+ developers. Expert in scaling tech organizations.',
      hourlyRate: 200
    },
    '2': {
      id: '2',
      name: 'Mike Rodriguez',
      title: 'Head of Growth',
      company: 'GrowthCorp',
      expertise: ['Growth Strategy', 'Marketing', 'User Acquisition'],
      bio: 'Growth expert who scaled 3 startups from 0 to $10M+ revenue.',
      hourlyRate: 250
    },
    '3': {
      id: '3',
      name: 'Jennifer Kim',
      title: 'CFO',
      company: 'FinanceHub',
      expertise: ['Financial Planning', 'Fundraising', 'Operations'],
      bio: 'Former investment banker turned startup CFO with 5 successful exits.',
      hourlyRate: 300
    }
  }

  // Mock time slots
  const timeSlots: TimeSlot[] = [
    { id: '1', date: '2024-12-26', time: '09:00 AM', available: true },
    { id: '2', date: '2024-12-26', time: '11:00 AM', available: true },
    { id: '3', date: '2024-12-26', time: '02:00 PM', available: false },
    { id: '4', date: '2024-12-26', time: '04:00 PM', available: true },
    { id: '5', date: '2024-12-27', time: '10:00 AM', available: true },
    { id: '6', date: '2024-12-27', time: '02:00 PM', available: true },
    { id: '7', date: '2024-12-27', time: '03:00 PM', available: true },
    { id: '8', date: '2024-12-28', time: '09:00 AM', available: true },
    { id: '9', date: '2024-12-28', time: '11:00 AM', available: false },
    { id: '10', date: '2024-12-28', time: '01:00 PM', available: true }
  ]

  useEffect(() => {
    if (mentorId && mockMentors[mentorId]) {
      setMentor(mockMentors[mentorId])
    }
  }, [mentorId])

  const availableDates = [...new Set(timeSlots.filter(slot => slot.available).map(slot => slot.date))]
  const availableTimesForDate = timeSlots.filter(slot => slot.date === selectedDate && slot.available)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer mentee-token-alex'
        },
        body: JSON.stringify({
          mentorId: mentor?.id,
          menteeId: '550e8400-e29b-41d4-a716-446655440004',
          startTime: `${selectedDate}T${convertTo24Hour(selectedTime)}:00.000Z`,
          endTime: `${selectedDate}T${convertTo24Hour(selectedTime, 1)}:00.000Z`,
          agenda: agenda || meetingGoals,
          location,
          customLocation: location === 'custom' ? customLocation : undefined
        })
      })
      
      if (response.ok) {
        // Success! Redirect to meetings page
        router.push('/meetings?booked=true')
      } else {
        alert('Failed to book meeting. Please try again.')
      }
    } catch (error) {
      console.error('Booking error:', error)
      alert('Failed to book meeting. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const convertTo24Hour = (time12: string, addHours: number = 0): string => {
    const [time, modifier] = time12.split(' ')
    let [hours, minutes] = time.split(':')
    if (hours === '12') {
      hours = '00'
    }
    if (modifier === 'PM') {
      hours = (parseInt(hours, 10) + 12).toString()
    }
    return `${(parseInt(hours) + addHours).toString().padStart(2, '0')}:${minutes}`
  }

  if (!mentor) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="py-20">
          <div className="max-w-2xl mx-auto px-4 text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Mentor Not Found</h1>
            <p className="text-gray-600 mb-8">The mentor you're looking for doesn't exist or isn't available for booking.</p>
            <Link href="/matches" className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors">
              Browse All Mentors
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="py-8">
        <header className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold leading-tight text-gray-900">Book a Meeting</h1>
              <p className="mt-2 text-lg text-gray-600">
                Schedule your session with {mentor.name}
              </p>
            </div>
            <Link
              href="/matches"
              className="text-blue-600 hover:text-blue-800 font-medium transition-colors"
            >
              ← Back to Matches
            </Link>
          </div>
        </header>
        
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Mentor Info Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-white shadow-lg rounded-lg p-6 sticky top-6">
                <div className="text-center mb-6">
                  <div className="h-20 w-20 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center mx-auto mb-4">
                    <span className="text-xl font-semibold text-white">
                      {mentor.name.split(' ').map(n => n[0]).join('')}
                    </span>
                  </div>
                  <h2 className="text-xl font-semibold text-gray-900">{mentor.name}</h2>
                  <p className="text-sm text-gray-600">{mentor.title}</p>
                  <p className="text-xs text-gray-500">{mentor.company}</p>
                </div>
                
                <div className="mb-6">
                  <h3 className="text-sm font-medium text-gray-900 mb-3">Expertise</h3>
                  <div className="flex flex-wrap gap-2">
                    {mentor.expertise.map((skill, index) => (
                      <span key={index} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
                
                <div className="mb-6">
                  <h3 className="text-sm font-medium text-gray-900 mb-2">About</h3>
                  <p className="text-sm text-gray-700 leading-relaxed">{mentor.bio}</p>
                </div>
                
                {mentor.hourlyRate && (
                  <div className="border-t pt-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-900">Session Rate</span>
                      <span className="text-lg font-semibold text-green-600">${mentor.hourlyRate}/hour</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Booking Form */}
            <div className="lg:col-span-2">
              <div className="bg-white shadow-lg rounded-lg p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Date Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Choose a Date
                    </label>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {availableDates.map((date) => {
                        const dateObj = new Date(date)
                        const formattedDate = dateObj.toLocaleDateString('en-US', { 
                          weekday: 'short', 
                          month: 'short', 
                          day: 'numeric' 
                        })
                        return (
                          <button
                            key={date}
                            type="button"
                            onClick={() => {
                              setSelectedDate(date)
                              setSelectedTime('')
                            }}
                            className={`p-3 text-sm font-medium rounded-lg border-2 transition-colors ${
                              selectedDate === date
                                ? 'border-blue-500 bg-blue-50 text-blue-700'
                                : 'border-gray-200 hover:border-gray-300 text-gray-700'
                            }`}
                          >
                            {formattedDate}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Time Selection */}
                  {selectedDate && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-3">
                        Choose a Time
                      </label>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {availableTimesForDate.map((slot) => (
                          <button
                            key={slot.id}
                            type="button"
                            onClick={() => setSelectedTime(slot.time)}
                            className={`p-3 text-sm font-medium rounded-lg border-2 transition-colors ${
                              selectedTime === slot.time
                                ? 'border-blue-500 bg-blue-50 text-blue-700'
                                : 'border-gray-200 hover:border-gray-300 text-gray-700'
                            }`}
                          >
                            {slot.time}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Meeting Goals */}
                  <div>
                    <label htmlFor="goals" className="block text-sm font-medium text-gray-700 mb-2">
                      What would you like to discuss? *
                    </label>
                    <textarea
                      id="goals"
                      value={meetingGoals}
                      onChange={(e) => setMeetingGoals(e.target.value)}
                      rows={4}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Describe your main goals for this mentoring session..."
                    />
                  </div>

                  {/* Agenda (Optional) */}
                  <div>
                    <label htmlFor="agenda" className="block text-sm font-medium text-gray-700 mb-2">
                      Meeting Agenda (Optional)
                    </label>
                    <textarea
                      id="agenda"
                      value={agenda}
                      onChange={(e) => setAgenda(e.target.value)}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Specific topics, questions, or areas you'd like to cover..."
                    />
                  </div>

                  {/* Meeting Location */}
                  <div>
                    <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-2">
                      Meeting Location *
                    </label>
                    <select
                      id="location"
                      value={location}
                      onChange={(e) => {
                        setLocation(e.target.value)
                        if (e.target.value !== 'custom') {
                          setCustomLocation('')
                        }
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="online">Online (Google Meet)</option>
                      <option value="in-person">In-person at Capital Factory</option>
                      <option value="custom">Custom Location</option>
                    </select>
                    
                    {location === 'custom' && (
                      <div className="mt-2">
                        <input
                          type="text"
                          value={customLocation}
                          onChange={(e) => setCustomLocation(e.target.value)}
                          placeholder="Enter custom location..."
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
                        />
                      </div>
                    )}
                  </div>

                  {/* Meeting Summary */}
                  {selectedDate && selectedTime && meetingGoals && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <h3 className="text-sm font-medium text-blue-900 mb-2">Meeting Summary</h3>
                      <div className="text-sm text-blue-800 space-y-1">
                        <p><strong>Mentor:</strong> {mentor.name}</p>
                        <p><strong>Date:</strong> {new Date(selectedDate).toLocaleDateString('en-US', { 
                          weekday: 'long', 
                          year: 'numeric', 
                          month: 'long', 
                          day: 'numeric' 
                        })}</p>
                        <p><strong>Time:</strong> {selectedTime}</p>
                        <p><strong>Duration:</strong> 60 minutes</p>
                        <p><strong>Location:</strong> {
                        location === 'online' ? 'Online (Google Meet)' :
                          location === 'in-person' ? 'In-person at Capital Factory' :
                           customLocation || 'Custom Location'
                         }</p>
                         {mentor.hourlyRate && (
                           <p><strong>Cost:</strong> ${mentor.hourlyRate}</p>
                         )}
                      </div>
                    </div>
                  )}

                  {/* Submit Button */}
                  <div className="flex space-x-4">
                    <button
                      type="submit"
                      disabled={!selectedDate || !selectedTime || !meetingGoals || (location === 'custom' && !customLocation) || isSubmitting}
                      className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                    >
                      {isSubmitting ? 'Booking...' : 'Book Meeting'}
                    </button>
                    <Link
                      href="/matches"
                      className="flex-1 bg-gray-100 text-gray-700 px-6 py-3 rounded-lg font-medium hover:bg-gray-200 transition-colors text-center"
                    >
                      Cancel
                    </Link>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
