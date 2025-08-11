'use client'

import React from 'react'
import Link from 'next/link'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { 
  MapPin, 
  Clock, 
  Star, 
  MessageCircle, 
  Calendar,
  ExternalLink,
  Award,
  Building
} from 'lucide-react'

interface ProfileData {
  id: string
  name: string
  title: string
  company: string
  location: string
  avatar?: string
  bio: string
  tags: string[]
  rating: number
  reviewCount: number
  responseTime: string
  availability: 'available' | 'busy' | 'away'
  stage?: string
  linkedinUrl?: string
  meetingCount?: number
  successRate?: number
}

interface ProfileCardProps {
  profile: ProfileData
  variant?: 'default' | 'compact' | 'detailed'
  showActions?: boolean
  onMessage?: (profileId: string) => void
  onConnect?: (profileId: string) => void
  onViewProfile?: (profileId: string) => void
  className?: string
}

export function ProfileCard({
  profile,
  variant = 'default',
  showActions = true,
  onMessage,
  onConnect,
  onViewProfile,
  className,
}: ProfileCardProps) {
  const getAvailabilityColor = (availability: string) => {
    switch (availability) {
      case 'available':
        return 'bg-green-500'
      case 'busy':
        return 'bg-yellow-500'
      case 'away':
        return 'bg-red-500'
      default:
        return 'bg-gray-500'
    }
  }

  const getAvailabilityText = (availability: string) => {
    switch (availability) {
      case 'available':
        return 'Available'
      case 'busy':
        return 'Busy'
      case 'away':
        return 'Away'
      default:
        return 'Unknown'
    }
  }

  if (variant === 'compact') {
    return (
      <Card className={`hover:shadow-md transition-shadow ${className || ''}`}>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Avatar className="h-12 w-12">
                <AvatarImage src={profile.avatar} alt={profile.name} />
                <AvatarFallback>
                  {profile.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div
                className={`absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-2 border-white ${getAvailabilityColor(
                  profile.availability
                )}`}
              />
            </div>
            
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-sm truncate">{profile.name}</h3>
              <p className="text-xs text-muted-foreground truncate">
                {profile.title} at {profile.company}
              </p>
              <div className="flex items-center gap-2 mt-1">
                <div className="flex items-center gap-1">
                  <Star className="h-3 w-3 text-yellow-500 fill-current" />
                  <span className="text-xs">{profile.rating}</span>
                </div>
                <span className="text-xs text-muted-foreground">
                  ({profile.reviewCount})
                </span>
              </div>
            </div>

            {showActions && (
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onMessage?.(profile.id)}
                >
                  <MessageCircle className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onViewProfile?.(profile.id)}
                >
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={`hover:shadow-lg transition-shadow ${className || ''}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start gap-4">
          <div className="relative">
            <Avatar className="h-16 w-16">
              <AvatarImage src={profile.avatar} alt={profile.name} />
              <AvatarFallback className="text-lg">
                {profile.name
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div
              className={`absolute -bottom-1 -right-1 h-5 w-5 rounded-full border-2 border-white ${getAvailabilityColor(
                profile.availability
              )}`}
              title={getAvailabilityText(profile.availability)}
            />
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-lg leading-tight">
                  {profile.name}
                </h3>
                <p className="text-muted-foreground">
                  {profile.title}
                </p>
                <div className="flex items-center gap-1 mt-1">
                  <Building className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    {profile.company}
                  </span>
                </div>
              </div>
              
              {profile.linkedinUrl && (
                <Link
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-800"
                >
                  <ExternalLink className="h-4 w-4" />
                </Link>
              )}
            </div>
            
            <div className="flex items-center gap-4 mt-2">
              <div className="flex items-center gap-1">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  {profile.location}
                </span>
              </div>
              
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 text-yellow-500 fill-current" />
                <span className="text-sm font-medium">{profile.rating}</span>
                <span className="text-sm text-muted-foreground">
                  ({profile.reviewCount} reviews)
                </span>
              </div>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground line-clamp-3">
          {profile.bio}
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-2">
          {profile.tags.slice(0, 6).map((tag) => (
            <Badge key={tag} variant="secondary" className="text-xs">
              {tag}
            </Badge>
          ))}
          {profile.tags.length > 6 && (
            <Badge variant="outline" className="text-xs">
              +{profile.tags.length - 6} more
            </Badge>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 pt-2 border-t">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Response time</p>
              <p className="text-sm font-medium">{profile.responseTime}</p>
            </div>
          </div>
          
          {profile.meetingCount && (
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Sessions</p>
                <p className="text-sm font-medium">{profile.meetingCount}</p>
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        {showActions && (
          <div className="flex gap-2 pt-2">
            <Button
              onClick={() => onConnect?.(profile.id)}
              className="flex-1"
              size="sm"
            >
              <Calendar className="h-4 w-4 mr-2" />
              Connect
            </Button>
            <Button
              variant="outline"
              onClick={() => onMessage?.(profile.id)}
              size="sm"
            >
              <MessageCircle className="h-4 w-4 mr-2" />
              Message
            </Button>
            <Button
              variant="ghost"
              onClick={() => onViewProfile?.(profile.id)}
              size="sm"
            >
              View Profile
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
