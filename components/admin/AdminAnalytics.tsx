'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  TrendingUp, 
  TrendingDown,
  Download,
  Filter,
  BarChart3,
  PieChart
} from 'lucide-react'

interface KPI {
  id: string
  name: string
  value: number
  target: number
  unit: string
  trend: 'up' | 'down' | 'stable'
  changePercent: number
  category: string
  period: string
}

interface FunnelStage {
  stage: string
  count: number
  conversionRate: number
}

interface Segment {
  segmentId: string
  name: string
  size: number
  characteristics: {
    averageSessionsPerWeek: number
    averageSessionDuration: number
    averageRating: number
    retentionRate: number
  }
  trends: Array<{
    metric: string
    trend: 'improving' | 'stable' | 'declining'
    changePercent: number
  }>
}

interface AnalyticsData {
  kpis: {
    summary: KPI[]
    topPerforming: KPI[]
    underperforming: KPI[]
  }
  funnel: {
    stages: FunnelStage[]
    bottlenecks: FunnelStage[]
  }
  segments: {
    growing: Segment[]
    atRisk: Segment[]
  }
}

export default function AdminAnalytics() {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [_selectedPeriod, _setSelectedPeriod] = useState<string>('weekly')

  const fetchAnalyticsData = useCallback(async () => {
    try {
      setLoading(true)
      
      const params = new URLSearchParams({
        type: 'overview',
        ...(selectedCategory !== 'all' && { category: selectedCategory }),
      })
      
      const response = await fetch(`/api/admin/analytics?${params}`, {
        headers: {
          'Authorization': 'Bearer admin-token',
        },
      })
      
      if (!response.ok) {
        throw new Error('Failed to fetch analytics data')
      }
      
      const result = await response.json()
      setAnalyticsData(result.data)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load analytics')
    } finally {
      setLoading(false)
    }
  }, [selectedCategory])

  useEffect(() => {
    fetchAnalyticsData()
  }, [fetchAnalyticsData])

  const exportAnalytics = async (format: 'json' | 'csv') => {
    try {
      const params = new URLSearchParams({
        type: 'kpis',
        format,
        ...(selectedCategory !== 'all' && { category: selectedCategory }),
      })
      
      const response = await fetch(`/api/admin/analytics?${params}`, {
        headers: {
          'Authorization': 'Bearer admin-token',
        },
      })
      
      if (format === 'csv') {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.style.display = 'none'
        a.href = url
        a.download = `kpis-${new Date().toISOString().split('T')[0]}.csv`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
      } else {
        const data = await response.json()
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.style.display = 'none'
        a.href = url
        a.download = `analytics-${new Date().toISOString().split('T')[0]}.json`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
      }
    } catch (error) {
      console.error('Export failed:', error)
    }
  }

  const getTrendIcon = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="h-4 w-4 text-green-500" />
      case 'down':
        return <TrendingDown className="h-4 w-4 text-red-500" />
      case 'stable':
        return <div className="h-4 w-4 bg-gray-400 rounded-full" />
    }
  }

  const getSegmentTrendBadge = (trend: 'improving' | 'stable' | 'declining') => {
    const variants = {
      improving: 'default',
      stable: 'secondary',
      declining: 'destructive'
    } as const
    
    return (
      <Badge variant={variants[trend]} className="text-xs">
        {trend}
      </Badge>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading analytics...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-6 text-center">
        <p className="text-red-600 mb-4">{error}</p>
        <Button onClick={fetchAnalyticsData}>Retry</Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header with Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h2 className="text-2xl font-bold">Platform Analytics</h2>
          <p className="text-gray-600">Comprehensive platform performance metrics</p>
        </div>
        
        <div className="flex items-center space-x-4">
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-48">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Filter by category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="engagement">Engagement</SelectItem>
              <SelectItem value="growth">Growth</SelectItem>
              <SelectItem value="satisfaction">Satisfaction</SelectItem>
              <SelectItem value="retention">Retention</SelectItem>
              <SelectItem value="quality">Quality</SelectItem>
            </SelectContent>
          </Select>
          
          <Button variant="outline" onClick={() => exportAnalytics('csv')}>
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
          
          <Button variant="outline" onClick={() => exportAnalytics('json')}>
            <Download className="h-4 w-4 mr-2" />
            Export JSON
          </Button>
        </div>
      </div>

      <Tabs defaultValue="kpis" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="kpis">KPIs</TabsTrigger>
          <TabsTrigger value="funnel">Conversion Funnel</TabsTrigger>
          <TabsTrigger value="segments">User Segments</TabsTrigger>
          <TabsTrigger value="cohorts">Cohort Analysis</TabsTrigger>
        </TabsList>

        <TabsContent value="kpis" className="space-y-6">
          {/* KPI Overview Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {analyticsData?.kpis.summary.map((kpi) => (
              <Card key={kpi.id}>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium">{kpi.name}</CardTitle>
                    {getTrendIcon(kpi.trend)}
                  </div>
                  <Badge variant="outline" className="w-fit">
                    {kpi.category}
                  </Badge>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {kpi.value.toFixed(kpi.unit === '%' ? 1 : 0)}{kpi.unit}
                  </div>
                  <div className="mt-2">
                    <Progress 
                      value={Math.min(100, (kpi.value / kpi.target) * 100)} 
                      className="w-full h-2"
                    />
                    <div className="flex justify-between text-xs text-muted-foreground mt-1">
                      <span>Target: {kpi.target}{kpi.unit}</span>
                      <span className={`font-medium ${
                        kpi.trend === 'up' ? 'text-green-600' : 
                        kpi.trend === 'down' ? 'text-red-600' : 
                        'text-gray-600'
                      }`}>
                        {kpi.trend === 'up' ? '+' : kpi.trend === 'down' ? '-' : ''}{kpi.changePercent.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">{kpi.period} metric</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Top and Underperforming KPIs */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center">
                  <TrendingUp className="h-5 w-5 mr-2 text-green-500" />
                  Top Performing KPIs
                </CardTitle>
                <CardDescription>KPIs meeting or exceeding targets</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {analyticsData?.kpis.topPerforming.map((kpi) => (
                  <div key={kpi.id} className="flex items-center justify-between p-3 rounded-lg border">
                    <div>
                      <p className="font-medium">{kpi.name}</p>
                      <p className="text-sm text-gray-600">{kpi.category}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-green-600">
                        {kpi.value.toFixed(kpi.unit === '%' ? 1 : 0)}{kpi.unit}
                      </p>
                      <p className="text-xs text-gray-500">
                        {((kpi.value / kpi.target) * 100).toFixed(0)}% of target
                      </p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center">
                  <TrendingDown className="h-5 w-5 mr-2 text-red-500" />
                  Underperforming KPIs
                </CardTitle>
                <CardDescription>KPIs requiring attention</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {analyticsData?.kpis.underperforming.map((kpi) => (
                  <div key={kpi.id} className="flex items-center justify-between p-3 rounded-lg border">
                    <div>
                      <p className="font-medium">{kpi.name}</p>
                      <p className="text-sm text-gray-600">{kpi.category}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-red-600">
                        {kpi.value.toFixed(kpi.unit === '%' ? 1 : 0)}{kpi.unit}
                      </p>
                      <p className="text-xs text-gray-500">
                        {((kpi.value / kpi.target) * 100).toFixed(0)}% of target
                      </p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="funnel" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <BarChart3 className="h-5 w-5 mr-2" />
                User Conversion Funnel
              </CardTitle>
              <CardDescription>User journey from visitor to active platform member</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analyticsData?.funnel.stages.map((stage, index) => (
                  <div key={stage.stage} className="relative">
                    <div className="flex items-center justify-between p-4 rounded-lg border">
                      <div className="flex items-center space-x-4">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-sm font-medium text-blue-600">{index + 1}</span>
                        </div>
                        <div>
                          <p className="font-medium">{stage.stage}</p>
                          <p className="text-sm text-gray-600">{stage.count.toLocaleString()} users</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-lg">{stage.conversionRate.toFixed(1)}%</p>
                        <p className="text-sm text-gray-500">conversion rate</p>
                      </div>
                    </div>
                    {index < (analyticsData?.funnel.stages.length || 0) - 1 && (
                      <div className="flex justify-center my-2">
                        <div className="w-px h-4 bg-gray-300"></div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Conversion Bottlenecks */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingDown className="h-5 w-5 mr-2 text-red-500" />
                Conversion Bottlenecks
              </CardTitle>
              <CardDescription>Stages with low conversion rates requiring optimization</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {analyticsData?.funnel.bottlenecks.map((bottleneck) => (
                  <div key={bottleneck.stage} className="flex items-center justify-between p-3 rounded-lg border border-red-200 bg-red-50">
                    <div>
                      <p className="font-medium">{bottleneck.stage}</p>
                      <p className="text-sm text-gray-600">{bottleneck.count.toLocaleString()} users</p>
                    </div>
                    <Badge variant="destructive">
                      {bottleneck.conversionRate.toFixed(1)}% conversion
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="segments" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="h-5 w-5 mr-2 text-green-500" />
                  Growing Segments
                </CardTitle>
                <CardDescription>User segments showing positive growth trends</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {analyticsData?.segments.growing.map((segment) => (
                  <div key={segment.segmentId} className="p-4 rounded-lg border">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium">{segment.name}</h4>
                      <Badge variant="default">{segment.size} users</Badge>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600">Avg Sessions/Week</p>
                        <p className="font-medium">{segment.characteristics.averageSessionsPerWeek}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Avg Rating</p>
                        <p className="font-medium">{segment.characteristics.averageRating.toFixed(1)}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Session Duration</p>
                        <p className="font-medium">{segment.characteristics.averageSessionDuration}min</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Retention Rate</p>
                        <p className="font-medium">{(segment.characteristics.retentionRate * 100).toFixed(0)}%</p>
                      </div>
                    </div>
                    
                    <div className="flex space-x-2 mt-3">
                      {segment.trends.map((trend) => (
                        <div key={trend.metric} className="text-xs">
                          {getSegmentTrendBadge(trend.trend)}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingDown className="h-5 w-5 mr-2 text-red-500" />
                  At-Risk Segments
                </CardTitle>
                <CardDescription>User segments requiring intervention</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {analyticsData?.segments.atRisk.map((segment) => (
                  <div key={segment.segmentId} className="p-4 rounded-lg border border-red-200 bg-red-50">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium">{segment.name}</h4>
                      <Badge variant="destructive">{segment.size} users</Badge>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600">Avg Sessions/Week</p>
                        <p className="font-medium">{segment.characteristics.averageSessionsPerWeek}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Avg Rating</p>
                        <p className="font-medium">{segment.characteristics.averageRating.toFixed(1)}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Session Duration</p>
                        <p className="font-medium">{segment.characteristics.averageSessionDuration}min</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Retention Rate</p>
                        <p className="font-medium">{(segment.characteristics.retentionRate * 100).toFixed(0)}%</p>
                      </div>
                    </div>
                    
                    <div className="flex space-x-2 mt-3">
                      {segment.trends.map((trend) => (
                        <div key={trend.metric} className="text-xs">
                          {getSegmentTrendBadge(trend.trend)}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="cohorts">
          <Card>
            <CardHeader>
              <CardTitle>Cohort Analysis</CardTitle>
              <CardDescription>Performance analysis by user cohorts over time</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <PieChart className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-600">Cohort analysis visualization would be implemented here</p>
                <p className="text-sm text-gray-500 mt-2">
                  This would include retention curves, engagement trends, and cohort comparisons
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
