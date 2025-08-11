'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Home,
  Users,
  Calendar,
  MessageCircle,
  Star,
  Settings,
  BarChart3,
  UserCheck,
  X,
} from 'lucide-react'

interface SidebarItem {
  icon: React.ComponentType<{ className?: string }>
  label: string
  href: string
  badge?: number
  adminOnly?: boolean
}

const sidebarItems: SidebarItem[] = [
  {
    icon: Home,
    label: 'Dashboard',
    href: '/dashboard',
  },
  {
    icon: UserCheck,
    label: 'Matches',
    href: '/matches',
  },
  {
    icon: Users,
    label: 'Browse Mentors',
    href: '/mentors',
  },
  {
    icon: Calendar,
    label: 'Calendar',
    href: '/calendar',
  },
  {
    icon: MessageCircle,
    label: 'Messages',
    href: '/messages',
    badge: 3,
  },
  {
    icon: Star,
    label: 'Reviews',
    href: '/reviews',
  },
  {
    icon: BarChart3,
    label: 'Analytics',
    href: '/admin/analytics',
    adminOnly: true,
  },
  {
    icon: Settings,
    label: 'Settings',
    href: '/settings',
  },
]

interface SidebarProps {
  isOpen?: boolean
  onClose?: () => void
  userRole?: 'mentor' | 'mentee' | 'admin'
  className?: string
}

export function Sidebar({ 
  isOpen = true, 
  onClose, 
  userRole = 'mentee',
  className 
}: SidebarProps) {
  const pathname = usePathname()

  const filteredItems = sidebarItems.filter(item => {
    if (item.adminOnly && userRole !== 'admin') {
      return false
    }
    return true
  })

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-gray-600 bg-opacity-75 lg:hidden"
          onClick={onClose}
        />
      )}
      
      {/* Sidebar */}
      <div
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 transform bg-white shadow-lg transition-transform duration-200 ease-in-out lg:static lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full',
          className
        )}
      >
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="flex h-16 items-center justify-between border-b px-4 lg:px-6">
            <h2 className="font-semibold text-gray-900">Navigation</h2>
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={onClose}
              aria-label="Close sidebar"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1 p-4">
            {filteredItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href
              
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-gray-100',
                    isActive
                      ? 'bg-orange-50 text-orange-600 hover:bg-orange-100'
                      : 'text-gray-700 hover:text-gray-900'
                  )}
                  onClick={() => {
                    // Close mobile sidebar when navigating
                    if (window.innerWidth < 1024) {
                      onClose?.()
                    }
                  }}
                >
                  <Icon 
                    className={cn(
                      'h-5 w-5',
                      isActive ? 'text-orange-600' : 'text-gray-500'
                    )} 
                  />
                  <span className="flex-1">{item.label}</span>
                  {item.badge && (
                    <span className="inline-flex items-center justify-center rounded-full bg-orange-600 px-2 py-1 text-xs font-bold text-white">
                      {item.badge}
                    </span>
                  )}
                </Link>
              )
            })}
          </nav>

          {/* Footer */}
          <div className="border-t p-4">
            <div className="rounded-lg bg-orange-50 p-3">
              <h3 className="text-sm font-medium text-orange-800">
                Need Help?
              </h3>
              <p className="mt-1 text-xs text-orange-700">
                Check out our help center for guides and tips.
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-2 w-full border-orange-200 text-orange-800 hover:bg-orange-100"
              >
                Get Support
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
