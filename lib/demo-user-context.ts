// Demo User Context - Environment-based user detection for dual-port setup
export interface DemoUser {
  id: string
  name: string
  email: string
  role: 'mentor' | 'mentee' | 'admin'
  title: string
  company: string
  avatar?: string
}

// Get user from environment variables (set in docker-compose.demo.yml)
export function getDemoUser(): DemoUser {
  const isDemo = process.env.DEMO_MODE === 'true'
  
  if (!isDemo) {
    // Default user for non-demo mode
    return {
      id: '550e8400-e29b-41d4-a716-446655440001',
      name: 'Sarah Chen',
      email: 'sarah.chen@techstartup.com',
      role: 'mentor',
      title: 'VP Engineering',
      company: 'TechStartup Inc'
    }
  }

  // Demo mode - use environment variables
  const userRole = process.env.USER_ROLE as 'mentor' | 'mentee' | 'admin'
  const userId = process.env.USER_ID || ''
  const userName = process.env.USER_NAME || ''
  const userEmail = process.env.USER_EMAIL || ''
  const userTitle = process.env.USER_TITLE || ''
  const userCompany = process.env.USER_COMPANY || ''

  return {
    id: userId,
    name: userName,
    email: userEmail,
    role: userRole,
    title: userTitle,
    company: userCompany
  }
}

// Client-side hook for user context
export function useDemoUser(): DemoUser {
  // For client-side, we'll use port detection
  const isClient = typeof window !== 'undefined'
  
  if (isClient) {
    const port = window.location.port
    
    if (port === '6002') {
      // Mentee port - Alex Thompson
      return {
        id: '550e8400-e29b-41d4-a716-446655440004',
        name: 'Alex Thompson',
        email: 'alex.thompson@edutech.com',
        role: 'mentee',
        title: 'CEO',
        company: 'EduTech Solutions'
      }
    }
  }

  // Default to mentor (port 6001 or fallback) 
  return {
    id: '550e8400-e29b-41d4-a716-446655440001',
    name: 'Sarah Chen',
    email: 'sarah.chen@techstartup.com',
    role: 'mentor',
    title: 'VP Engineering',
    company: 'TechStartup Inc'
  }
}

// Navigation items based on user role
export function getNavigationForRole(role: 'mentor' | 'mentee' | 'admin') {
  const baseNavigation = [
    { name: 'Dashboard', href: '/' }
  ]

  if (role === 'mentor') {
    return [
      ...baseNavigation,
      { name: 'Mentees', href: '/mentees' },
      { name: 'Schedule', href: '/schedule' },
      { name: 'Profile', href: '/profile' }
    ]
  }

  if (role === 'mentee') {
    return [
      ...baseNavigation,
      { name: 'Matches', href: '/matches' },
      { name: 'Profile', href: '/profile' },
      { name: 'Meetings', href: '/meetings' }
    ]
  }

  if (role === 'admin') {
    return [
      ...baseNavigation,
      { name: 'Users', href: '/admin/users' },
      { name: 'Analytics', href: '/admin/analytics' },
      { name: 'Settings', href: '/admin/settings' }
    ]
  }

  return baseNavigation
}
