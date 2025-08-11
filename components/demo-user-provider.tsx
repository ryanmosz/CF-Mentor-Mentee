'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { DemoUser } from '@/lib/demo-user-context'

interface DemoUserContextType {
  user: DemoUser
  isLoading: boolean
}

const DemoUserContext = createContext<DemoUserContextType | null>(null)

export function DemoUserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<DemoUser>({
    id: '550e8400-e29b-41d4-a716-446655440001',
    name: 'Sarah Chen',
    email: 'sarah.chen@techstartup.com',
    role: 'mentor',
    title: 'VP Engineering',
    company: 'TechStartup Inc'
  })
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Client-side port detection
    const port = window.location.port
    
    if (port === '6002') {
      // Mentee port - Alex Thompson
      setUser({
        id: '550e8400-e29b-41d4-a716-446655440004',
        name: 'Alex Thompson',
        email: 'alex.thompson@edutech.com',
        role: 'mentee',
        title: 'CEO',
        company: 'EduTech Solutions'
      })
    } else {
      // Default mentor - Sarah Chen (port 6001)
      setUser({
        id: '550e8400-e29b-41d4-a716-446655440001',
        name: 'Sarah Chen',
        email: 'sarah.chen@techstartup.com',
        role: 'mentor',
        title: 'VP Engineering',
        company: 'TechStartup Inc'
      })
    }
    
    setIsLoading(false)
  }, [])

  return (
    <DemoUserContext.Provider value={{ user, isLoading }}>
      {children}
    </DemoUserContext.Provider>
  )
}

export function useDemoUserContext(): DemoUserContextType {
  const context = useContext(DemoUserContext)
  if (!context) {
    throw new Error('useDemoUserContext must be used within DemoUserProvider')
  }
  return context
}
