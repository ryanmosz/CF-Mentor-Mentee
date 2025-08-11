'use client'

import { useState } from 'react'
import { Navigation } from '@/components/navigation'

interface FilterState {
  expertise: string[]
  stage: string
  location: string
  availability: string
}

export default function MatchesPage() {
  const [selectedFilters, setSelectedFilters] = useState<FilterState>({
    expertise: [],
    stage: '',
    location: '',
    availability: ''
  })

  // Mock matches data
  const matches = [
    {
      id: 1,
      name: 'Mike Rodriguez',
      title: 'Head of Growth',
      company: 'ScaleUp Inc.',
      location: 'Austin, TX',
      matchScore: 95,
      expertise: ['Growth Strategy', 'Marketing', 'Product-Market Fit'],
      stage: 'series-a',
      bio: 'Growth expert with 8+ years helping startups scale from $1M to $50M ARR. Former founder with successful exit.',
      availabilityStatus: 'available',
      responseRate: 98,
      reputationScore: 4.9
    },
    {
      id: 2,
      name: 'Jennifer Kim',
      title: 'CFO',
      company: 'FinTech Solutions',
      location: 'Remote',
      matchScore: 88,
      expertise: ['Financial Planning', 'Fundraising', 'Operations'],
      stage: 'series-b',
      bio: 'Finance leader who has raised $200M+ across multiple rounds. Expert in financial modeling and investor relations.',
      availabilityStatus: 'limited',
      responseRate: 94,
      reputationScore: 4.7
    },
    {
      id: 3,
      name: 'David Park',
      title: 'CTO',
      company: 'TechCorp',
      location: 'San Francisco, CA',
      matchScore: 82,
      expertise: ['Technical Architecture', 'Team Leadership', 'AI/ML'],
      stage: 'growth',
      bio: 'Technical leader with experience scaling engineering teams from 5 to 100+. Deep expertise in AI/ML and cloud architecture.',
      availabilityStatus: 'available',
      responseRate: 92,
      reputationScore: 4.6
    }
  ]

  const filterOptions = {
    expertise: [
      'Engineering Leadership',
      'Growth Strategy', 
      'Financial Planning',
      'Product Strategy',
      'Marketing',
      'Fundraising',
      'Operations',
      'AI/ML',
      'Technical Architecture'
    ],
    stage: [
      { value: 'pre-seed', label: 'Pre-Seed' },
      { value: 'seed', label: 'Seed' },
      { value: 'series-a', label: 'Series A' },
      { value: 'series-b', label: 'Series B' },
      { value: 'growth', label: 'Growth' }
    ],
    location: ['Austin, TX', 'San Francisco, CA', 'New York, NY', 'Remote'],
    availability: [
      { value: 'available', label: 'Available' },
      { value: 'limited', label: 'Limited' },
      { value: 'busy', label: 'Busy' }
    ]
  }

  const handleFilterChange = (filterType: string, value: string) => {
    if (filterType === 'expertise') {
      setSelectedFilters(prev => ({
        ...prev,
        expertise: prev.expertise.includes(value)
          ? prev.expertise.filter(item => item !== value)
          : [...prev.expertise, value]
      }))
    } else {
      setSelectedFilters(prev => ({
        ...prev,
        [filterType as keyof FilterState]: prev[filterType as keyof FilterState] === value ? '' : value
      } as FilterState))
    }
  }

  const clearFilters = () => {
    setSelectedFilters({
      expertise: [],
      stage: '',
      location: '',
      availability: ''
    })
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="py-10">
        <header className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold leading-tight text-gray-900">AI-Powered Matches</h1>
          <p className="mt-2 text-gray-600">Discover mentors and entrepreneurs perfectly matched to your goals</p>
        </header>
        
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Filters Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-white shadow rounded-lg p-6 sticky top-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-medium text-gray-900">Filters</h3>
                  <button
                    onClick={clearFilters}
                    className="text-sm text-blue-600 hover:text-blue-800"
                  >
                    Clear all
                  </button>
                </div>

                {/* Expertise Filter */}
                <div className="mb-6">
                  <h4 className="text-sm font-medium text-gray-900 mb-3">Expertise</h4>
                  <div className="space-y-2">
                    {filterOptions.expertise.map((option) => (
                      <label key={option} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={selectedFilters.expertise.includes(option)}
                          onChange={() => handleFilterChange('expertise', option)}
                          className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                        />
                        <span className="ml-3 text-sm text-gray-700">{option}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Stage Filter */}
                <div className="mb-6">
                  <h4 className="text-sm font-medium text-gray-900 mb-3">Company Stage</h4>
                  <div className="space-y-2">
                    {filterOptions.stage.map((option) => (
                      <label key={option.value} className="flex items-center">
                        <input
                          type="radio"
                          name="stage"
                          value={option.value}
                          checked={selectedFilters.stage === option.value}
                          onChange={() => handleFilterChange('stage', option.value)}
                          className="h-4 w-4 text-blue-600 border-gray-300"
                        />
                        <span className="ml-3 text-sm text-gray-700">{option.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Location Filter */}
                <div className="mb-6">
                  <h4 className="text-sm font-medium text-gray-900 mb-3">Location</h4>
                  <select
                    value={selectedFilters.location}
                    onChange={(e) => handleFilterChange('location', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  >
                    <option value="">All Locations</option>
                    {filterOptions.location.map((option) => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </div>

                {/* Availability Filter */}
                <div>
                  <h4 className="text-sm font-medium text-gray-900 mb-3">Availability</h4>
                  <div className="space-y-2">
                    {filterOptions.availability.map((option) => (
                      <label key={option.value} className="flex items-center">
                        <input
                          type="radio"
                          name="availability"
                          value={option.value}
                          checked={selectedFilters.availability === option.value}
                          onChange={() => handleFilterChange('availability', option.value)}
                          className="h-4 w-4 text-blue-600 border-gray-300"
                        />
                        <span className="ml-3 text-sm text-gray-700">{option.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Matches Grid */}
            <div className="lg:col-span-3">
              <div className="mb-6 flex items-center justify-between">
                <p className="text-sm text-gray-700">
                  Showing {matches.length} matches
                </p>
                <select className="px-3 py-2 border border-gray-300 rounded-md text-sm">
                  <option>Sort by Match Score</option>
                  <option>Sort by Reputation</option>
                  <option>Sort by Response Rate</option>
                </select>
              </div>

              <div className="space-y-6">
                {matches.map((match) => (
                  <div key={match.id} className="bg-white shadow rounded-lg p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-4">
                        <div className="h-16 w-16 rounded-full bg-blue-600 flex items-center justify-center">
                          <span className="text-lg font-medium text-white">
                            {match.name.split(' ').map(n => n[0]).join('')}
                          </span>
                        </div>
                        
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <div>
                              <h3 className="text-lg font-medium text-gray-900">{match.name}</h3>
                              <p className="text-sm text-gray-600">{match.title} at {match.company}</p>
                              <p className="text-sm text-gray-500">{match.location}</p>
                            </div>
                            
                            <div className="text-right">
                              <div className="flex items-center space-x-2 mb-2">
                                <span className="text-2xl font-bold text-green-600">{match.matchScore}%</span>
                                <span className="text-sm text-gray-500">match</span>
                              </div>
                              <div className="flex items-center space-x-4 text-xs text-gray-500">
                                <span>⭐ {match.reputationScore}</span>
                                <span>📈 {match.responseRate}%</span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="mt-3">
                            <p className="text-sm text-gray-700">{match.bio}</p>
                          </div>
                          
                          <div className="mt-4 flex flex-wrap gap-2">
                            {match.expertise.map((skill, index) => (
                              <span
                                key={index}
                                className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                              >
                                {skill}
                              </span>
                            ))}
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              match.availabilityStatus === 'available' 
                                ? 'bg-green-100 text-green-800'
                                : match.availabilityStatus === 'limited'
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {match.availabilityStatus}
                            </span>
                          </div>
                          
                          <div className="mt-4 flex space-x-3">
                            <button className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700">
                              Connect
                            </button>
                            <button className="flex-1 border border-gray-300 text-gray-700 px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-50">
                              View Profile
                            </button>
                            <button className="border border-gray-300 text-gray-700 px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-50">
                              💾 Save
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Load More */}
              <div className="mt-8 text-center">
                <button className="bg-white border border-gray-300 text-gray-700 px-6 py-3 rounded-md text-sm font-medium hover:bg-gray-50">
                  Load More Matches
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
