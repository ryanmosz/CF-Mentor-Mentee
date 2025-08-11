'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  XCircle,
  Flag,
  Eye,
  Users,
  MessageSquare,
  FileText
} from 'lucide-react'

interface ModerationItem {
  id: string
  contentType: 'profile' | 'message' | 'review' | 'comment' | 'bio' | 'experience'
  contentId: string
  userId: string
  content: string
  status: 'pending' | 'approved' | 'rejected' | 'flagged' | 'under_review'
  reason?: string
  flaggedAt: Date
  reviewedAt?: Date
  reportedBy?: string[]
  severity: 'low' | 'medium' | 'high' | 'critical'
  autoFlagged: boolean
  user?: {
    id: string
    name: string
    email: string
    role: string
  }
  moderator?: {
    id: string
    name: string
    email: string
  }
}

interface ModerationStats {
  total: number
  byStatus: {
    pending: number
    approved: number
    rejected: number
    flagged: number
    underReview: number
  }
  bySeverity: {
    low: number
    medium: number
    high: number
    critical: number
  }
  autoVsManual: {
    autoFlagged: number
    manuallyReported: number
  }
}

export default function AdminModeration() {
  const [moderationItems, setModerationItems] = useState<ModerationItem[]>([])
  const [stats, setStats] = useState<ModerationStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedItems, setSelectedItems] = useState<string[]>([])
  const [bulkActionLoading, setBulkActionLoading] = useState(false)
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [severityFilter, setSeverityFilter] = useState<string>('all')
  const [contentTypeFilter, setContentTypeFilter] = useState<string>('all')

  const fetchModerationData = useCallback(async () => {
    try {
      setLoading(true)
      
      const params = new URLSearchParams({
        ...(statusFilter !== 'all' && { status: statusFilter }),
        ...(severityFilter !== 'all' && { severity: severityFilter }),
        ...(contentTypeFilter !== 'all' && { contentType: contentTypeFilter }),
      })
      
      const response = await fetch(`/api/admin/moderation?${params}`, {
        headers: {
          'Authorization': 'Bearer admin-token',
        },
      })
      
      if (!response.ok) {
        throw new Error('Failed to fetch moderation data')
      }
      
      const result = await response.json()
      setModerationItems(result.data.items)
      setStats(result.data.stats)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load moderation data')
    } finally {
      setLoading(false)
    }
  }, [statusFilter, severityFilter, contentTypeFilter])

  useEffect(() => {
    fetchModerationData()
  }, [fetchModerationData])

  const handleBulkAction = async (action: string, notes?: string) => {
    if (selectedItems.length === 0) return

    try {
      setBulkActionLoading(true)
      
      const response = await fetch('/api/admin/moderation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer admin-token',
        },
        body: JSON.stringify({
          itemIds: selectedItems,
          action,
          notes,
        }),
      })
      
      if (!response.ok) {
        throw new Error('Bulk moderation action failed')
      }
      
      // Refresh data
      await fetchModerationData()
      setSelectedItems([])
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bulk action failed')
    } finally {
      setBulkActionLoading(false)
    }
  }

  const getSeverityBadge = (severity: string) => {
    const _variants = {
      low: 'secondary',
      medium: 'outline',
      high: 'destructive',
      critical: 'destructive'
    } as const
    
    const colors = {
      low: 'bg-green-100 text-green-800',
      medium: 'bg-yellow-100 text-yellow-800',
      high: 'bg-orange-100 text-orange-800',
      critical: 'bg-red-100 text-red-800'
    }
    
    return (
      <Badge className={colors[severity as keyof typeof colors] || 'bg-gray-100 text-gray-800'}>
        {severity}
      </Badge>
    )
  }

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: 'outline',
      approved: 'default',
      rejected: 'destructive',
      flagged: 'secondary',
      under_review: 'outline'
    } as const
    
    return <Badge variant={variants[status as keyof typeof variants] || 'secondary'}>{status.replace('_', ' ')}</Badge>
  }

  const getContentTypeIcon = (type: string) => {
    const icons = {
      profile: <Users className="h-4 w-4" />,
      message: <MessageSquare className="h-4 w-4" />,
      review: <FileText className="h-4 w-4" />,
      comment: <MessageSquare className="h-4 w-4" />,
      bio: <Users className="h-4 w-4" />,
      experience: <FileText className="h-4 w-4" />
    }
    
    return icons[type as keyof typeof icons] || <FileText className="h-4 w-4" />
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading moderation queue...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h2 className="text-2xl font-bold">Content Moderation</h2>
          <p className="text-gray-600">Review and moderate platform content</p>
        </div>
        
        {selectedItems.length > 0 && (
          <div className="flex items-center space-x-2">
            <Button 
              variant="outline" 
              onClick={() => handleBulkAction('approve')}
              disabled={bulkActionLoading}
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Approve ({selectedItems.length})
            </Button>
            <Button 
              variant="outline" 
              onClick={() => handleBulkAction('reject')}
              disabled={bulkActionLoading}
            >
              <XCircle className="h-4 w-4 mr-2" />
              Reject ({selectedItems.length})
            </Button>
            <Button 
              variant="outline" 
              onClick={() => handleBulkAction('escalate')}
              disabled={bulkActionLoading}
            >
              <Flag className="h-4 w-4 mr-2" />
              Escalate ({selectedItems.length})
            </Button>
          </div>
        )}
      </div>

      {error && (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center">
                <Shield className="h-4 w-4 mr-2" />
                Total Items
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
              <div className="flex space-x-2 mt-2">
                <Badge variant="outline">{stats.byStatus.pending} pending</Badge>
                <Badge variant="outline">{stats.byStatus.flagged} flagged</Badge>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">High Priority</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{stats.bySeverity.critical + stats.bySeverity.high}</div>
              <p className="text-sm text-gray-600">Critical & High severity</p>
              <div className="flex space-x-1 mt-2 text-xs">
                <span>{stats.bySeverity.critical} critical</span>
                <span>•</span>
                <span>{stats.bySeverity.high} high</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Auto Detection</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{stats.autoVsManual.autoFlagged}</div>
              <p className="text-sm text-gray-600">Automatically flagged</p>
              <p className="text-xs text-gray-500 mt-2">
                {stats.autoVsManual.manuallyReported} manually reported
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Resolution Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {Math.round(((stats.byStatus.approved + stats.byStatus.rejected) / stats.total) * 100)}%
              </div>
              <p className="text-sm text-gray-600">Items resolved</p>
              <div className="flex space-x-1 mt-2 text-xs">
                <span>{stats.byStatus.approved} approved</span>
                <span>•</span>
                <span>{stats.byStatus.rejected} rejected</span>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs defaultValue="queue" className="space-y-6">
        <TabsList>
          <TabsTrigger value="queue">Moderation Queue</TabsTrigger>
          <TabsTrigger value="history">Review History</TabsTrigger>
          <TabsTrigger value="settings">Auto-Moderation Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="queue" className="space-y-6">
          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Filters</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium">Status</label>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="flagged">Flagged</SelectItem>
                      <SelectItem value="under_review">Under Review</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <label className="text-sm font-medium">Severity</label>
                  <Select value={severityFilter} onValueChange={setSeverityFilter}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Severities</SelectItem>
                      <SelectItem value="critical">Critical</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <label className="text-sm font-medium">Content Type</label>
                  <Select value={contentTypeFilter} onValueChange={setContentTypeFilter}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="profile">Profile</SelectItem>
                      <SelectItem value="message">Message</SelectItem>
                      <SelectItem value="review">Review</SelectItem>
                      <SelectItem value="bio">Bio</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Moderation Items */}
          <div className="space-y-4">
            {moderationItems.map((item) => (
              <Card key={item.id} className="relative">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={selectedItems.includes(item.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedItems([...selectedItems, item.id])
                          } else {
                            setSelectedItems(selectedItems.filter(id => id !== item.id))
                          }
                        }}
                        className="h-4 w-4 rounded border-gray-300"
                      />
                      
                      <div className="flex items-center space-x-2">
                        {getContentTypeIcon(item.contentType)}
                        <CardTitle className="text-lg capitalize">{item.contentType} Content</CardTitle>
                      </div>
                      
                      <div className="flex space-x-2">
                        {getSeverityBadge(item.severity)}
                        {getStatusBadge(item.status)}
                        {item.autoFlagged && (
                          <Badge variant="outline">Auto-detected</Badge>
                        )}
                      </div>
                    </div>
                    
                    <div className="text-sm text-gray-500">
                      {item.flaggedAt.toLocaleString()}
                    </div>
                  </div>
                  
                  {item.user && (
                    <CardDescription>
                      Reported content from {item.user.name} ({item.user.email}) - {item.user.role}
                      {item.reportedBy && item.reportedBy.length > 0 && (
                        <span className="ml-2">• Reported by {item.reportedBy.length} user(s)</span>
                      )}
                    </CardDescription>
                  )}
                </CardHeader>
                
                <CardContent>
                  <div className="bg-gray-50 p-4 rounded-lg mb-4">
                    <p className="text-sm font-medium mb-2">Content:</p>
                    <p className="text-sm">{item.content}</p>
                  </div>
                  
                  {item.reason && (
                    <div className="mb-4">
                      <p className="text-sm font-medium mb-1">Flagged for:</p>
                      <Badge variant="outline">{item.reason.replace('_', ' ')}</Badge>
                    </div>
                  )}
                  
                  <div className="flex justify-between items-center">
                    <div className="flex space-x-2">
                      <Button 
                        size="sm" 
                        variant="outline" 
                        onClick={() => handleBulkAction('approve', undefined)}
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Approve
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        onClick={() => handleBulkAction('reject', undefined)}
                      >
                        <XCircle className="h-4 w-4 mr-1" />
                        Reject
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        onClick={() => handleBulkAction('escalate', undefined)}
                      >
                        <Flag className="h-4 w-4 mr-1" />
                        Escalate
                      </Button>
                    </div>
                    
                    <Button size="sm" variant="ghost">
                      <Eye className="h-4 w-4 mr-1" />
                      View Full Context
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          
          {moderationItems.length === 0 && (
            <Card>
              <CardContent className="text-center py-12">
                <Shield className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600">No moderation items found</p>
                <p className="text-sm text-gray-500 mt-2">
                  All content has been reviewed or no items match your filters
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle>Review History</CardTitle>
              <CardDescription>Previously reviewed content and moderation decisions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <FileText className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600">Review history would be displayed here</p>
                <p className="text-sm text-gray-500 mt-2">
                  This would show all past moderation decisions with filters and search
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle>Auto-Moderation Settings</CardTitle>
              <CardDescription>Configure automatic content detection and flagging rules</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <Shield className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600">Auto-moderation configuration would be here</p>
                <p className="text-sm text-gray-500 mt-2">
                  This would include AI confidence thresholds, keyword filters, and rule management
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
