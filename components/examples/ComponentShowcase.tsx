'use client'

import React, { useState } from 'react'
import { Header } from '@/components/layout/Header'
import { Sidebar } from '@/components/layout/Sidebar'
import { ProfileCard } from '@/components/profile/ProfileCard'
import { MatchCard } from '@/components/matching/MatchCard'

// Mock data for demonstration
const mockUser = {
  id: '1',
  name: 'John Smith',
  email: 'john.smith@example.com',
  role: 'mentor' as const,
  avatar: undefined,
}

const mockProfile = {
  id: '2',
  name: 'Sarah Chen',
  title: 'VP of Engineering',
  company: 'TechStartup Inc.',
  location: 'Austin, TX',
  bio: 'Experienced engineering leader with 10+ years in scaling tech teams. Passionate about mentoring early-stage founders and helping them build strong technical foundations.',
  tags: ['Engineering', 'Leadership', 'Scaling', 'Product', 'Strategy'],
  rating: 4.8,
  reviewCount: 24,
  responseTime: '< 2 hours',
  availability: 'available' as const,
}

const mockMatch = {
  id: '3',
  profile: mockProfile,
  score: 88,
  compatibility: {
    tagOverlap: 85,
    stageRelevance: 90,
    reputation: 95,
    availability: 80,
  },
  reasons: [
    'Strong overlap in engineering and scaling expertise',
    'Perfect mentor for your current stage',
    'Excellent track record with 95% success rate',
  ],
  status: 'pending' as const,
  createdAt: '2024-01-15T10:00:00Z',
}

export function ComponentShowcase() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <Header
        user={mockUser}
        onMenuClick={() => setSidebarOpen(!sidebarOpen)}
      />

      <div className="flex">
        {/* Sidebar */}
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          userRole={mockUser.role}
        />

        {/* Main Content */}
        <main className="flex-1 p-6 lg:ml-64">
          <div className="max-w-6xl mx-auto space-y-8">
            <h1 className="text-3xl font-bold">Component Showcase</h1>

            {/* Profile Cards */}
            <section>
              <h2 className="text-2xl font-semibold mb-4">Profile Cards</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                <div>
                  <h3 className="text-lg font-medium mb-2">Default</h3>
                  <ProfileCard
                    profile={mockProfile}
                    onMessage={(id) => console.log('Message:', id)}
                    onConnect={(id) => console.log('Connect:', id)}
                    onViewProfile={(id) => console.log('View:', id)}
                  />
                </div>
                <div>
                  <h3 className="text-lg font-medium mb-2">Compact</h3>
                  <ProfileCard
                    profile={mockProfile}
                    variant="compact"
                    onMessage={(id) => console.log('Message:', id)}
                    onViewProfile={(id) => console.log('View:', id)}
                  />
                </div>
              </div>
            </section>

            {/* Match Cards */}
            <section>
              <h2 className="text-2xl font-semibold mb-4">Match Cards</h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-medium mb-2">Default</h3>
                  <MatchCard
                    match={mockMatch}
                    onAccept={(id) => console.log('Accept:', id)}
                    onReject={(id) => console.log('Reject:', id)}
                    onMessage={(id) => console.log('Message:', id)}
                    onViewProfile={(id) => console.log('View:', id)}
                  />
                </div>
                <div>
                  <h3 className="text-lg font-medium mb-2">Compact</h3>
                  <MatchCard
                    match={mockMatch}
                    variant="compact"
                    onAccept={(id) => console.log('Accept:', id)}
                    onReject={(id) => console.log('Reject:', id)}
                  />
                </div>
              </div>
              <div className="mt-6">
                <h3 className="text-lg font-medium mb-2">Swipe Style</h3>
                <div className="flex justify-center">
                  <MatchCard
                    match={mockMatch}
                    variant="swipe"
                    onAccept={(id) => console.log('Accept:', id)}
                    onReject={(id) => console.log('Reject:', id)}
                  />
                </div>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  )
}
