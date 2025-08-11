'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Slider } from '@/components/ui/slider'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { 
  Settings, 
  Save,
  RotateCcw,
  AlertTriangle,
  CheckCircle,
  Users,
  Calendar,
  Star,
  Bell,
  Lock
} from 'lucide-react'

interface PlatformConfig {
  matching: {
    maxMatchesPerRequest: number
    matchingCooldownHours: number
    autoAcceptAfterHours: number
    tagWeightMultiplier: number
    reputationWeightMultiplier: number
  }
  booking: {
    maxBookingsPerDay: number
    maxBookingsPerWeek: number
    cancellationDeadlineHours: number
    rescheduleDeadlineHours: number
    defaultMeetingDurationMinutes: number
    bufferTimeMinutes: number
  }
  reputation: {
    attendanceWeight: number
    responseTimeWeight: number
    engagementWeight: number
    minMeetingsForScore: number
    scoreUpdateIntervalHours: number
  }
  notifications: {
    emailEnabled: boolean
    smsEnabled: boolean
    pushEnabled: boolean
    reminderHours: number[]
    digestFrequency: 'daily' | 'weekly' | 'never'
  }
  security: {
    sessionTimeoutMinutes: number
    maxFailedLogins: number
    passwordMinLength: number
    requireMFA: boolean
    auditLogRetentionDays: number
  }
  features: {
    aiMatchingEnabled: boolean
    videoCallsEnabled: boolean
    groupSessionsEnabled: boolean
    mentorApplicationsEnabled: boolean
    publicProfilesEnabled: boolean
    analyticsEnabled: boolean
  }
  lastUpdated: Date
  version: string
}

export default function AdminSettings() {
  const [config, setConfig] = useState<PlatformConfig | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [hasChanges, setHasChanges] = useState(false)

  useEffect(() => {
    fetchConfig()
  }, [])

  const fetchConfig = async () => {
    try {
      setLoading(true)
      
      const response = await fetch('/api/admin/config', {
        headers: {
          'Authorization': 'Bearer admin-token',
        },
      })
      
      if (!response.ok) {
        throw new Error('Failed to fetch configuration')
      }
      
      const result = await response.json()
      setConfig(result.data.config)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load configuration')
    } finally {
      setLoading(false)
    }
  }

  const saveConfig = async () => {
    if (!config) return

    try {
      setSaving(true)
      
      const response = await fetch('/api/admin/config', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer admin-token',
        },
        body: JSON.stringify({
          matching: config.matching,
          booking: config.booking,
          reputation: config.reputation,
          notifications: config.notifications,
          security: config.security,
          features: config.features,
        }),
      })
      
      if (!response.ok) {
        throw new Error('Failed to save configuration')
      }
      
      const result = await response.json()
      setConfig(result.data.config)
      setHasChanges(false)
      setSuccessMessage('Configuration saved successfully')
      setTimeout(() => setSuccessMessage(null), 3000)
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save configuration')
    } finally {
      setSaving(false)
    }
  }

  const resetConfig = async () => {
    if (!confirm('Are you sure you want to reset all configuration to defaults? This action cannot be undone.')) {
      return
    }

    try {
      setSaving(true)
      
      const response = await fetch('/api/admin/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer admin-token',
        },
        body: JSON.stringify({
          section: 'all',
          confirm: true,
        }),
      })
      
      if (!response.ok) {
        throw new Error('Failed to reset configuration')
      }
      
      const result = await response.json()
      setConfig(result.data.config)
      setHasChanges(false)
      setSuccessMessage('Configuration reset to defaults')
      setTimeout(() => setSuccessMessage(null), 3000)
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reset configuration')
    } finally {
      setSaving(false)
    }
  }

  const updateConfig = (section: keyof PlatformConfig, field: string, value: any) => {
    if (!config) return
    
    setConfig({
      ...config,
      [section]: {
        ...(config[section] as any),
        [field]: value
      }
    })
    setHasChanges(true)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading configuration...</p>
        </div>
      </div>
    )
  }

  if (!config) {
    return (
      <div className="p-6 text-center">
        <p className="text-red-600 mb-4">Failed to load configuration</p>
        <Button onClick={fetchConfig}>Retry</Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h2 className="text-2xl font-bold">Platform Settings</h2>
          <p className="text-gray-600">Configure platform behavior and features</p>
          <div className="flex items-center space-x-2 mt-2">
            <Badge variant="outline">Version {config.version}</Badge>
            <Badge variant="outline">Last updated: {config.lastUpdated.toLocaleString()}</Badge>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          {hasChanges && (
            <Alert className="mr-4">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>You have unsaved changes</AlertDescription>
            </Alert>
          )}
          
          <Button variant="outline" onClick={resetConfig} disabled={saving}>
            <RotateCcw className="h-4 w-4 mr-2" />
            Reset to Defaults
          </Button>
          
          <Button onClick={saveConfig} disabled={saving || !hasChanges}>
            {saving ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Save Changes
              </>
            )}
          </Button>
        </div>
      </div>

      {error && (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {successMessage && (
        <Alert className="border-green-200 bg-green-50">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">{successMessage}</AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="matching" className="space-y-6">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="matching">Matching</TabsTrigger>
          <TabsTrigger value="booking">Booking</TabsTrigger>
          <TabsTrigger value="reputation">Reputation</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="features">Features</TabsTrigger>
        </TabsList>

        <TabsContent value="matching" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="h-5 w-5 mr-2" />
                Matching Algorithm Settings
              </CardTitle>
              <CardDescription>Configure how users are matched with mentors</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="max-matches">Max Matches Per Request</Label>
                  <Input
                    id="max-matches"
                    type="number"
                    min="1"
                    max="50"
                    value={config.matching.maxMatchesPerRequest}
                    onChange={(e) => updateConfig('matching', 'maxMatchesPerRequest', parseInt(e.target.value))}
                  />
                  <p className="text-sm text-gray-500 mt-1">Maximum number of matches returned per API request</p>
                </div>
                
                <div>
                  <Label htmlFor="cooldown-hours">Matching Cooldown (Hours)</Label>
                  <Input
                    id="cooldown-hours"
                    type="number"
                    min="1"
                    max="168"
                    value={config.matching.matchingCooldownHours}
                    onChange={(e) => updateConfig('matching', 'matchingCooldownHours', parseInt(e.target.value))}
                  />
                  <p className="text-sm text-gray-500 mt-1">Hours to wait before allowing new match requests</p>
                </div>
              </div>
              
              <div>
                <Label>Tag Weight Multiplier: {config.matching.tagWeightMultiplier.toFixed(1)}</Label>
                <Slider
                  value={[config.matching.tagWeightMultiplier]}
                  onValueChange={([value]) => updateConfig('matching', 'tagWeightMultiplier', value)}
                  min={0.1}
                  max={5.0}
                  step={0.1}
                  className="mt-2"
                />
                <p className="text-sm text-gray-500 mt-1">How much weight to give tag overlap in matching algorithm</p>
              </div>
              
              <div>
                <Label>Reputation Weight Multiplier: {config.matching.reputationWeightMultiplier.toFixed(1)}</Label>
                <Slider
                  value={[config.matching.reputationWeightMultiplier]}
                  onValueChange={([value]) => updateConfig('matching', 'reputationWeightMultiplier', value)}
                  min={0.1}
                  max={5.0}
                  step={0.1}
                  className="mt-2"
                />
                <p className="text-sm text-gray-500 mt-1">How much weight to give reputation scores in matching</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="booking" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Calendar className="h-5 w-5 mr-2" />
                Booking & Scheduling Settings
              </CardTitle>
              <CardDescription>Configure meeting booking rules and constraints</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <Label htmlFor="max-daily">Max Bookings Per Day</Label>
                  <Input
                    id="max-daily"
                    type="number"
                    min="1"
                    max="20"
                    value={config.booking.maxBookingsPerDay}
                    onChange={(e) => updateConfig('booking', 'maxBookingsPerDay', parseInt(e.target.value))}
                  />
                </div>
                
                <div>
                  <Label htmlFor="max-weekly">Max Bookings Per Week</Label>
                  <Input
                    id="max-weekly"
                    type="number"
                    min="5"
                    max="50"
                    value={config.booking.maxBookingsPerWeek}
                    onChange={(e) => updateConfig('booking', 'maxBookingsPerWeek', parseInt(e.target.value))}
                  />
                </div>
                
                <div>
                  <Label htmlFor="default-duration">Default Duration (Minutes)</Label>
                  <Input
                    id="default-duration"
                    type="number"
                    min="15"
                    max="240"
                    value={config.booking.defaultMeetingDurationMinutes}
                    onChange={(e) => updateConfig('booking', 'defaultMeetingDurationMinutes', parseInt(e.target.value))}
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="cancel-deadline">Cancellation Deadline (Hours)</Label>
                  <Input
                    id="cancel-deadline"
                    type="number"
                    min="1"
                    max="168"
                    value={config.booking.cancellationDeadlineHours}
                    onChange={(e) => updateConfig('booking', 'cancellationDeadlineHours', parseInt(e.target.value))}
                  />
                  <p className="text-sm text-gray-500 mt-1">Minimum notice required for cancellations</p>
                </div>
                
                <div>
                  <Label htmlFor="buffer-time">Buffer Time (Minutes)</Label>
                  <Input
                    id="buffer-time"
                    type="number"
                    min="0"
                    max="60"
                    value={config.booking.bufferTimeMinutes}
                    onChange={(e) => updateConfig('booking', 'bufferTimeMinutes', parseInt(e.target.value))}
                  />
                  <p className="text-sm text-gray-500 mt-1">Buffer time between consecutive meetings</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reputation" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Star className="h-5 w-5 mr-2" />
                Reputation System Settings
              </CardTitle>
              <CardDescription>Configure how user reputation scores are calculated</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div>
                  <Label>Attendance Weight: {(config.reputation.attendanceWeight * 100).toFixed(0)}%</Label>
                  <Slider
                    value={[config.reputation.attendanceWeight]}
                    onValueChange={([value]) => updateConfig('reputation', 'attendanceWeight', value)}
                    min={0}
                    max={1}
                    step={0.05}
                    className="mt-2"
                  />
                </div>
                
                <div>
                  <Label>Response Time Weight: {(config.reputation.responseTimeWeight * 100).toFixed(0)}%</Label>
                  <Slider
                    value={[config.reputation.responseTimeWeight]}
                    onValueChange={([value]) => updateConfig('reputation', 'responseTimeWeight', value)}
                    min={0}
                    max={1}
                    step={0.05}
                    className="mt-2"
                  />
                </div>
                
                <div>
                  <Label>Engagement Weight: {(config.reputation.engagementWeight * 100).toFixed(0)}%</Label>
                  <Slider
                    value={[config.reputation.engagementWeight]}
                    onValueChange={([value]) => updateConfig('reputation', 'engagementWeight', value)}
                    min={0}
                    max={1}
                    step={0.05}
                    className="mt-2"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="min-meetings">Min Meetings for Score</Label>
                  <Input
                    id="min-meetings"
                    type="number"
                    min="1"
                    max="20"
                    value={config.reputation.minMeetingsForScore}
                    onChange={(e) => updateConfig('reputation', 'minMeetingsForScore', parseInt(e.target.value))}
                  />
                  <p className="text-sm text-gray-500 mt-1">Minimum meetings required before calculating reputation</p>
                </div>
                
                <div>
                  <Label htmlFor="update-interval">Score Update Interval (Hours)</Label>
                  <Input
                    id="update-interval"
                    type="number"
                    min="1"
                    max="168"
                    value={config.reputation.scoreUpdateIntervalHours}
                    onChange={(e) => updateConfig('reputation', 'scoreUpdateIntervalHours', parseInt(e.target.value))}
                  />
                  <p className="text-sm text-gray-500 mt-1">How often to recalculate reputation scores</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Bell className="h-5 w-5 mr-2" />
                Notification Settings
              </CardTitle>
              <CardDescription>Configure notification channels and preferences</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="email-enabled">Email Notifications</Label>
                    <p className="text-sm text-gray-500">Send notifications via email</p>
                  </div>
                  <Switch
                    id="email-enabled"
                    checked={config.notifications.emailEnabled}
                    onCheckedChange={(checked) => updateConfig('notifications', 'emailEnabled', checked)}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="sms-enabled">SMS Notifications</Label>
                    <p className="text-sm text-gray-500">Send notifications via SMS</p>
                  </div>
                  <Switch
                    id="sms-enabled"
                    checked={config.notifications.smsEnabled}
                    onCheckedChange={(checked) => updateConfig('notifications', 'smsEnabled', checked)}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="push-enabled">Push Notifications</Label>
                    <p className="text-sm text-gray-500">Send browser/app push notifications</p>
                  </div>
                  <Switch
                    id="push-enabled"
                    checked={config.notifications.pushEnabled}
                    onCheckedChange={(checked) => updateConfig('notifications', 'pushEnabled', checked)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Lock className="h-5 w-5 mr-2" />
                Security Settings
              </CardTitle>
              <CardDescription>Configure security policies and authentication</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="session-timeout">Session Timeout (Minutes)</Label>
                  <Input
                    id="session-timeout"
                    type="number"
                    min="30"
                    max="480"
                    value={config.security.sessionTimeoutMinutes}
                    onChange={(e) => updateConfig('security', 'sessionTimeoutMinutes', parseInt(e.target.value))}
                  />
                </div>
                
                <div>
                  <Label htmlFor="max-failed">Max Failed Logins</Label>
                  <Input
                    id="max-failed"
                    type="number"
                    min="3"
                    max="20"
                    value={config.security.maxFailedLogins}
                    onChange={(e) => updateConfig('security', 'maxFailedLogins', parseInt(e.target.value))}
                  />
                </div>
                
                <div>
                  <Label htmlFor="password-length">Password Min Length</Label>
                  <Input
                    id="password-length"
                    type="number"
                    min="8"
                    max="128"
                    value={config.security.passwordMinLength}
                    onChange={(e) => updateConfig('security', 'passwordMinLength', parseInt(e.target.value))}
                  />
                </div>
                
                <div>
                  <Label htmlFor="audit-retention">Audit Log Retention (Days)</Label>
                  <Input
                    id="audit-retention"
                    type="number"
                    min="30"
                    max="2555"
                    value={config.security.auditLogRetentionDays}
                    onChange={(e) => updateConfig('security', 'auditLogRetentionDays', parseInt(e.target.value))}
                  />
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="require-mfa">Require Multi-Factor Authentication</Label>
                  <p className="text-sm text-gray-500">Force MFA for all admin users</p>
                </div>
                <Switch
                  id="require-mfa"
                  checked={config.security.requireMFA}
                  onCheckedChange={(checked) => updateConfig('security', 'requireMFA', checked)}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="features" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Settings className="h-5 w-5 mr-2" />
                Feature Toggles
              </CardTitle>
              <CardDescription>Enable or disable platform features</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {Object.entries(config.features).map(([key, value]) => (
                <div key={key} className="flex items-center justify-between">
                  <div>
                    <Label htmlFor={key}>{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</Label>
                    <p className="text-sm text-gray-500">
                      {key === 'aiMatchingEnabled' && 'Use AI algorithms for user matching'}
                      {key === 'videoCallsEnabled' && 'Allow video calls during meetings'}
                      {key === 'groupSessionsEnabled' && 'Enable group mentoring sessions'}
                      {key === 'mentorApplicationsEnabled' && 'Accept new mentor applications'}
                      {key === 'publicProfilesEnabled' && 'Allow public profile viewing'}
                      {key === 'analyticsEnabled' && 'Collect and analyze platform usage data'}
                    </p>
                  </div>
                  <Switch
                    id={key}
                    checked={value}
                    onCheckedChange={(checked) => updateConfig('features', key, checked)}
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
