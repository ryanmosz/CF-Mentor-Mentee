'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  Users, 
  Calendar, 
  TrendingUp, 
  AlertTriangle, 
  Download, 
  Settings,
  BarChart3,
  UserCheck,
  Shield,
  FileText
} from 'lucide-react'
import AdminAnalytics from '@/components/admin/AdminAnalytics'
import AdminUserManagement from '@/components/admin/AdminUserManagement'
import AdminModeration from '@/components/admin/AdminModeration'
import AdminReports from '@/components/admin/AdminReports'
import AdminSettings from '@/components/admin/AdminSettings'

interface DashboardData {
  overview: {
    totalUsers: number
    activeUsers: number
    totalMeetings: number
    completedMeetings: number
    platformGrowth: number
    userRetention: number
  }
  kpis: Array<{
    name: string
    value: number
    target: number
    unit: string
    trend: 'up' | 'down' | 'stable'
    changePercent: number
  }>
  alerts: Array<{
    id: string
    type: 'warning' | 'error' | 'info'
    message: string
    timestamp: Date
  }>
  recentActivity: Array<{
    id: string
    user: string
    action: string
    timestamp: Date
    details: string
  }>
}

export default function AdminDashboard() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      
      // Fetch analytics overview
      const analyticsResponse = await fetch('/api/admin/analytics?type=overview', {
        headers: {
          'Authorization': 'Bearer admin-token', // In production, use real auth
        },
      })
      
      if (!analyticsResponse.ok) {
        throw new Error('Failed to fetch analytics data')
      }
      
      const analyticsData = await analyticsResponse.json()
      
      // Mock additional dashboard data (in production, these would be separate API calls)
      const mockData: DashboardData = {
        overview: {
          totalUsers: 287,
          activeUsers: 234,
          totalMeetings: 1456,
          completedMeetings: 1289,
          platformGrowth: 12.5,
          userRetention: 71.2,
        },
        kpis: analyticsData.data.kpis.summary.slice(0, 6),
        alerts: [
          {
            id: '1',
            type: 'warning',
            message: '3 users have been flagged for review',
            timestamp: new Date('2024-12-15T10:30:00Z')
          },
          {
            id: '2',
            type: 'info',
            message: 'Weekly platform usage report is ready',
            timestamp: new Date('2024-12-15T09:15:00Z')
          },
          {
            id: '3',
            type: 'error',
            message: 'Meeting completion rate below target (85%)',
            timestamp: new Date('2024-12-15T08:45:00Z')
          }
        ],
        recentActivity: [
          {
            id: '1',
            user: 'Sarah Chen',
            action: 'New mentor application approved',
            timestamp: new Date('2024-12-15T11:20:00Z'),
            details: 'VP Engineering at TechStartup'
          },
          {
            id: '2',
            user: 'System',
            action: 'Bulk user notification sent',
            timestamp: new Date('2024-12-15T10:45:00Z'),
            details: '156 users notified about platform updates'
          },
          {
            id: '3',
            user: 'Admin',
            action: 'Content moderation review',
            timestamp: new Date('2024-12-15T10:15:00Z'),
            details: '2 profiles approved, 1 flagged for revision'
          }
        ]
      }
      
      setDashboardData(mockData)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat().format(num)
  }

  const getTrendIcon = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="h-4 w-4 text-green-500" />
      case 'down':
        return <TrendingUp className="h-4 w-4 text-red-500 rotate-180" />
      case 'stable':
        return <div className="h-4 w-4 bg-gray-400 rounded-full" />
    }
  }

  const getAlertIcon = (type: 'warning' | 'error' | 'info') => {
    switch (type) {
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />
      case 'error':
        return <AlertTriangle className="h-4 w-4 text-red-500" />
      case 'info':
        return <TrendingUp className="h-4 w-4 text-blue-500" />
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading admin dashboard...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-6">
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            Error loading dashboard: {error}
            <Button onClick={fetchDashboardData} className="ml-4" size="sm">
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-gray-600">Capital Factory Mentoring Platform</p>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export Data
              </Button>
              <Button variant="outline" size="sm">
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="overview" className="flex items-center space-x-2">
              <BarChart3 className="h-4 w-4" />
              <span>Overview</span>
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center space-x-2">
              <TrendingUp className="h-4 w-4" />
              <span>Analytics</span>
            </TabsTrigger>
            <TabsTrigger value="users" className="flex items-center space-x-2">
              <Users className="h-4 w-4" />
              <span>Users</span>
            </TabsTrigger>
            <TabsTrigger value="moderation" className="flex items-center space-x-2">
              <Shield className="h-4 w-4" />
              <span>Moderation</span>
            </TabsTrigger>
            <TabsTrigger value="reports" className="flex items-center space-x-2">
              <FileText className="h-4 w-4" />
              <span>Reports</span>
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center space-x-2">
              <Settings className="h-4 w-4" />
              <span>Settings</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatNumber(dashboardData?.overview.totalUsers || 0)}</div>
                  <p className="text-xs text-muted-foreground">
                    {formatNumber(dashboardData?.overview.activeUsers || 0)} active
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Meetings</CardTitle>
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatNumber(dashboardData?.overview.totalMeetings || 0)}</div>
                  <p className="text-xs text-muted-foreground">
                    {formatNumber(dashboardData?.overview.completedMeetings || 0)} completed
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Platform Growth</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{dashboardData?.overview.platformGrowth || 0}%</div>
                  <p className="text-xs text-muted-foreground">
                    Monthly growth rate
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">User Retention</CardTitle>
                  <UserCheck className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{dashboardData?.overview.userRetention || 0}%</div>
                  <p className="text-xs text-muted-foreground">
                    30-day retention
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* KPI Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {dashboardData?.kpis.map((kpi, index) => (
                <Card key={index}>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm font-medium">{kpi.name}</CardTitle>
                      {getTrendIcon(kpi.trend)}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {kpi.value.toFixed(kpi.unit === '%' ? 1 : 0)}{kpi.unit}
                    </div>
                    <div className="mt-2">
                      <Progress 
                        value={(kpi.value / kpi.target) * 100} 
                        className="w-full h-2"
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Target: {kpi.target}{kpi.unit} • {kpi.trend === 'up' ? '+' : kpi.trend === 'down' ? '-' : ''}{kpi.changePercent.toFixed(1)}%
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Alerts and Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Platform Alerts</CardTitle>
                  <CardDescription>Important notifications requiring attention</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {dashboardData?.alerts.map((alert) => (
                    <div key={alert.id} className="flex items-start space-x-3 p-3 rounded-lg border">
                      {getAlertIcon(alert.type)}
                      <div className="flex-1">
                        <p className="text-sm font-medium">{alert.message}</p>
                        <p className="text-xs text-gray-500">
                          {alert.timestamp.toLocaleString()}
                        </p>
                      </div>
                      <Badge variant={alert.type === 'error' ? 'destructive' : alert.type === 'warning' ? 'secondary' : 'default'}>
                        {alert.type}
                      </Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                  <CardDescription>Latest admin actions and system events</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {dashboardData?.recentActivity.map((activity) => (
                    <div key={activity.id} className="flex items-start space-x-3 p-3 rounded-lg border">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{activity.action}</p>
                        <p className="text-xs text-gray-600">{activity.details}</p>
                        <p className="text-xs text-gray-500">
                          by {activity.user} • {activity.timestamp.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="analytics">
            <AdminAnalytics />
          </TabsContent>

          <TabsContent value="users">
            <AdminUserManagement />
          </TabsContent>

          <TabsContent value="moderation">
            <AdminModeration />
          </TabsContent>

          <TabsContent value="reports">
            <AdminReports />
          </TabsContent>

          <TabsContent value="settings">
            <AdminSettings />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
