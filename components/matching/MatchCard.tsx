'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { 
  Heart,
  X,
  MessageCircle,
  Star,
  MapPin,
  Clock,
  TrendingUp,
  Users,
  Calendar,
  Award
} from 'lucide-react'

interface MatchProfile {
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
}

interface MatchData {
  id: string
  profile: MatchProfile
  score: number
  compatibility: {
    tagOverlap: number
    stageRelevance: number
    reputation: number
    availability: number
  }
  reasons: string[]
  status: 'pending' | 'accepted' | 'rejected' | 'connected'
  createdAt: string
}

interface MatchCardProps {
  match: MatchData
  variant?: 'default' | 'compact' | 'swipe'
  onAccept?: (matchId: string) => void
  onReject?: (matchId: string) => void
  onMessage?: (profileId: string) => void
  onViewProfile?: (profileId: string) => void
  className?: string
}

export function MatchCard({
  match,
  variant = 'default',
  onAccept,
  onReject,
  onMessage,
  onViewProfile,
  className,
}: MatchCardProps) {
  const { profile, score, compatibility, reasons, status } = match

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600 bg-green-50'
    if (score >= 75) return 'text-blue-600 bg-blue-50'
    if (score >= 60) return 'text-orange-600 bg-orange-50'
    return 'text-gray-600 bg-gray-50'
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accepted':
        return 'bg-green-100 text-green-800'
      case 'rejected':
        return 'bg-red-100 text-red-800'
      case 'connected':
        return 'bg-blue-100 text-blue-800'
      default:
        return 'bg-yellow-100 text-yellow-800'
    }
  }

  if (variant === 'compact') {
    return (
      <Card className={`hover:shadow-md transition-shadow ${className || ''}`}>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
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
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-sm truncate">{profile.name}</h3>
                <div className={`px-2 py-1 rounded-full text-xs font-medium ${getScoreColor(score)}`}>
                  {score}% match
                </div>
              </div>
              <p className="text-xs text-muted-foreground truncate">
                {profile.title} at {profile.company}
              </p>
              <div className="flex items-center gap-2 mt-1">
                <Star className="h-3 w-3 text-yellow-500 fill-current" />
                <span className="text-xs">{profile.rating}</span>
                <Badge variant="outline" className={`text-xs ${getStatusColor(status)}`}>
                  {status}
                </Badge>
              </div>
            </div>

            {status === 'pending' && (
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onReject?.(match.id)}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <X className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onAccept?.(match.id)}
                  className="text-green-600 hover:text-green-700 hover:bg-green-50"
                >
                  <Heart className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (variant === 'swipe') {
    return (
      <Card className={`max-w-sm mx-auto shadow-lg ${className || ''}`}>
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Avatar className="h-24 w-24">
              <AvatarImage src={profile.avatar} alt={profile.name} />
              <AvatarFallback className="text-2xl">
                {profile.name
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </div>
          <CardTitle className="text-xl">{profile.name}</CardTitle>
          <p className="text-muted-foreground">{profile.title}</p>
          <p className="text-sm text-muted-foreground">{profile.company}</p>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className={`text-center px-4 py-2 rounded-full text-lg font-bold ${getScoreColor(score)}`}>
            {score}% Match
          </div>

          <p className="text-sm text-center text-muted-foreground line-clamp-3">
            {profile.bio}
          </p>

          <div className="flex flex-wrap gap-2 justify-center">
            {profile.tags.slice(0, 4).map((tag) => (
              <Badge key={tag} variant="secondary" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>

          <div className="flex justify-center gap-4 pt-4">
            <Button
              variant="outline"
              size="lg"
              onClick={() => onReject?.(match.id)}
              className="w-16 h-16 rounded-full border-red-200 text-red-600 hover:bg-red-50"
            >
              <X className="h-6 w-6" />
            </Button>
            <Button
              size="lg"
              onClick={() => onAccept?.(match.id)}
              className="w-16 h-16 rounded-full bg-green-600 hover:bg-green-700"
            >
              <Heart className="h-6 w-6" />
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={`hover:shadow-lg transition-shadow ${className || ''}`}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-4">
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
            
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-lg">{profile.name}</h3>
                <Badge variant="outline" className={getStatusColor(status)}>
                  {status}
                </Badge>
              </div>
              <p className="text-muted-foreground">{profile.title}</p>
              <p className="text-sm text-muted-foreground">{profile.company}</p>
              
              <div className="flex items-center gap-4 mt-2">
                <div className="flex items-center gap-1">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    {profile.location}
                  </span>
                </div>
                
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 text-yellow-500 fill-current" />
                  <span className="text-sm">{profile.rating}</span>
                  <span className="text-sm text-muted-foreground">
                    ({profile.reviewCount})
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          <div className={`px-3 py-2 rounded-full text-lg font-bold ${getScoreColor(score)}`}>
            {score}% match
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">{profile.bio}</p>

        {/* Tags */}
        <div className="flex flex-wrap gap-2">
          {profile.tags.map((tag) => (
            <Badge key={tag} variant="secondary" className="text-xs">
              {tag}
            </Badge>
          ))}
        </div>

        {/* Compatibility breakdown */}
        <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
          <h4 className="font-medium text-sm">Why this is a great match:</h4>
          
          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-blue-600" />
              <div>
                <p className="text-xs text-muted-foreground">Skills overlap</p>
                <p className="text-sm font-medium">{compatibility.tagOverlap}%</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-green-600" />
              <div>
                <p className="text-xs text-muted-foreground">Stage relevance</p>
                <p className="text-sm font-medium">{compatibility.stageRelevance}%</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-purple-600" />
              <div>
                <p className="text-xs text-muted-foreground">Reputation</p>
                <p className="text-sm font-medium">{compatibility.reputation}%</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-orange-600" />
              <div>
                <p className="text-xs text-muted-foreground">Availability</p>
                <p className="text-sm font-medium">{compatibility.availability}%</p>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t">
            <ul className="text-xs text-muted-foreground space-y-1">
              {reasons.map((reason, index) => (
                <li key={index}>• {reason}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          {status === 'pending' && (
            <>
              <Button
                variant="outline"
                onClick={() => onReject?.(match.id)}
                className="flex-1 border-red-200 text-red-600 hover:bg-red-50"
              >
                <X className="h-4 w-4 mr-2" />
                Pass
              </Button>
              <Button
                onClick={() => onAccept?.(match.id)}
                className="flex-1 bg-green-600 hover:bg-green-700"
              >
                <Heart className="h-4 w-4 mr-2" />
                Connect
              </Button>
            </>
          )}
          
          {status === 'connected' && (
            <>
              <Button
                variant="outline"
                onClick={() => onMessage?.(profile.id)}
                className="flex-1"
              >
                <MessageCircle className="h-4 w-4 mr-2" />
                Message
              </Button>
              <Button
                onClick={() => onViewProfile?.(profile.id)}
                className="flex-1"
              >
                <Calendar className="h-4 w-4 mr-2" />
                Schedule
              </Button>
            </>
          )}
          
          <Button
            variant="ghost"
            onClick={() => onViewProfile?.(profile.id)}
            className="px-4"
          >
            View Profile
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
