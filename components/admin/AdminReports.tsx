'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  FileText, 
  Download,
  Calendar,
  Mail,
  Plus,
  TrendingUp,
  Users,
  BarChart3,
  PieChart,
  Clock,
  CheckCircle
} from 'lucide-react'

interface ReportTemplate {
  id: string
  name: string
  type: string
  description: string
  lastGenerated?: Date
  frequency?: string
}

interface ScheduledReport {
  id: string
  name: string
  type: string
  format: string
  schedule: string
  recipients: string[]
  nextRun: Date
  enabled: boolean
}

export default function AdminReports() {
  const [reportType, setReportType] = useState('user_activity')
  const [reportFormat, setReportFormat] = useState('json')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [generating, setGenerating] = useState(false)
  const [scheduledReports, _setScheduledReports] = useState<ScheduledReport[]>([
    {
      id: '1',
      name: 'Weekly Platform Summary',
      type: 'platform_usage',
      format: 'pdf',
      schedule: 'weekly',
      recipients: ['admin@capitalfactory.com', 'analytics@capitalfactory.com'],
      nextRun: new Date('2024-12-22T09:00:00Z'),
      enabled: true
    },
    {
      id: '2',
      name: 'Monthly User Engagement',
      type: 'engagement_trends',
      format: 'csv',
      schedule: 'monthly',
      recipients: ['team@capitalfactory.com'],
      nextRun: new Date('2025-01-01T08:00:00Z'),
      enabled: true
    }
  ])

  const reportTemplates: ReportTemplate[] = [
    {
      id: '1',
      name: 'User Activity Report',
      type: 'user_activity',
      description: 'Comprehensive overview of user registrations, logins, and platform engagement',
      lastGenerated: new Date('2024-12-15T10:30:00Z')
    },
    {
      id: '2',
      name: 'Meeting Analytics',
      type: 'meeting_analytics',
      description: 'Analysis of meeting bookings, completions, ratings, and trends',
      lastGenerated: new Date('2024-12-15T09:15:00Z')
    },
    {
      id: '3',
      name: 'Platform Usage Summary',
      type: 'platform_usage',
      description: 'KPIs, funnel analysis, and overall platform health metrics',
      lastGenerated: new Date('2024-12-14T16:45:00Z')
    },
    {
      id: '4',
      name: 'Engagement Trends',
      type: 'engagement_trends',
      description: 'User engagement patterns, session durations, and retention analysis',
    },
    {
      id: '5',
      name: 'Cohort Performance',
      type: 'cohort_performance',
      description: 'Cohort-based analysis of user behavior and retention over time',
    },
    {
      id: '6',
      name: 'Reputation Analysis',
      type: 'reputation_analysis',
      description: 'User reputation scores, distribution, and contributing factors',
    }
  ]

  const generateReport = async () => {
    try {
      setGenerating(true)
      
      const params = new URLSearchParams({
        type: reportType,
        format: reportFormat,
        ...(startDate && { startDate }),
        ...(endDate && { endDate }),
      })
      
      const response = await fetch(`/api/admin/reports?${params}`, {
        headers: {
          'Authorization': 'Bearer admin-token',
        },
      })
      
      if (!response.ok) {
        throw new Error('Failed to generate report')
      }
      
      if (reportFormat === 'csv') {
        // Handle CSV download
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.style.display = 'none'
        a.href = url
        a.download = `${reportType}-${new Date().toISOString().split('T')[0]}.csv`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
      } else {
        // Handle JSON download
        const data = await response.json()
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.style.display = 'none'
        a.href = url
        a.download = `${reportType}-${new Date().toISOString().split('T')[0]}.json`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
      }
      
    } catch (error) {
      console.error('Report generation failed:', error)
    } finally {
      setGenerating(false)
    }
  }

  const getReportIcon = (type: string) => {
    const icons = {
      user_activity: <Users className="h-5 w-5" />,
      meeting_analytics: <Calendar className="h-5 w-5" />,
      platform_usage: <BarChart3 className="h-5 w-5" />,
      engagement_trends: <TrendingUp className="h-5 w-5" />,
      cohort_performance: <PieChart className="h-5 w-5" />,
      reputation_analysis: <CheckCircle className="h-5 w-5" />
    }
    
    return icons[type as keyof typeof icons] || <FileText className="h-5 w-5" />
  }

  const getScheduleBadge = (schedule: string) => {
    const colors = {
      daily: 'bg-green-100 text-green-800',
      weekly: 'bg-blue-100 text-blue-800',
      monthly: 'bg-purple-100 text-purple-800',
      quarterly: 'bg-orange-100 text-orange-800'
    }
    
    return (
      <Badge className={colors[schedule as keyof typeof colors] || 'bg-gray-100 text-gray-800'}>
        {schedule}
      </Badge>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h2 className="text-2xl font-bold">Reports & Analytics</h2>
          <p className="text-gray-600">Generate comprehensive platform reports and manage scheduled analytics</p>
        </div>
      </div>

      <Tabs defaultValue="generate" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="generate">Generate Reports</TabsTrigger>
          <TabsTrigger value="scheduled">Scheduled Reports</TabsTrigger>
          <TabsTrigger value="templates">Report Templates</TabsTrigger>
        </TabsList>

        <TabsContent value="generate" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Report Configuration */}
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle>Report Configuration</CardTitle>
                <CardDescription>Configure and generate custom reports</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="report-type">Report Type</Label>
                  <Select value={reportType} onValueChange={setReportType}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="user_activity">User Activity</SelectItem>
                      <SelectItem value="meeting_analytics">Meeting Analytics</SelectItem>
                      <SelectItem value="platform_usage">Platform Usage</SelectItem>
                      <SelectItem value="engagement_trends">Engagement Trends</SelectItem>
                      <SelectItem value="cohort_performance">Cohort Performance</SelectItem>
                      <SelectItem value="reputation_analysis">Reputation Analysis</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="report-format">Export Format</Label>
                  <Select value={reportFormat} onValueChange={setReportFormat}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="json">JSON</SelectItem>
                      <SelectItem value="csv">CSV</SelectItem>
                      <SelectItem value="xlsx">Excel (XLSX)</SelectItem>
                      <SelectItem value="pdf">PDF</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label htmlFor="start-date">Start Date</Label>
                    <Input
                      id="start-date"
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="end-date">End Date</Label>
                    <Input
                      id="end-date"
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                    />
                  </div>
                </div>

                <Button 
                  onClick={generateReport} 
                  disabled={generating}
                  className="w-full"
                >
                  {generating ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Generating...
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4 mr-2" />
                      Generate Report
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Report Preview */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Report Preview</CardTitle>
                <CardDescription>Preview of the selected report type</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center space-x-3 p-4 border rounded-lg">
                    {getReportIcon(reportType)}
                    <div>
                      <h4 className="font-medium">
                        {reportTemplates.find(t => t.type === reportType)?.name}
                      </h4>
                      <p className="text-sm text-gray-600">
                        {reportTemplates.find(t => t.type === reportType)?.description}
                      </p>
                    </div>
                  </div>

                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h5 className="font-medium mb-2">Report will include:</h5>
                    <ul className="text-sm text-gray-600 space-y-1">
                      {reportType === 'user_activity' && (
                        <>
                          <li>• User registration and login statistics</li>
                          <li>• Profile completion rates</li>
                          <li>• User engagement metrics</li>
                          <li>• Role-based breakdowns</li>
                        </>
                      )}
                      {reportType === 'meeting_analytics' && (
                        <>
                          <li>• Meeting booking and completion rates</li>
                          <li>• Average session durations</li>
                          <li>• Rating and feedback analysis</li>
                          <li>• Cancellation and no-show trends</li>
                        </>
                      )}
                      {reportType === 'platform_usage' && (
                        <>
                          <li>• Key performance indicators (KPIs)</li>
                          <li>• User conversion funnel</li>
                          <li>• Feature usage statistics</li>
                          <li>• Platform health metrics</li>
                        </>
                      )}
                      {reportType === 'engagement_trends' && (
                        <>
                          <li>• User engagement patterns over time</li>
                          <li>• Session frequency and duration trends</li>
                          <li>• Retention and churn analysis</li>
                          <li>• Top performing user segments</li>
                        </>
                      )}
                    </ul>
                  </div>

                  <Alert>
                    <Calendar className="h-4 w-4" />
                    <AlertDescription>
                      {startDate && endDate 
                        ? `Report will cover data from ${startDate} to ${endDate}`
                        : 'No date range specified - will include all available data'
                      }
                    </AlertDescription>
                  </Alert>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="scheduled" className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-medium">Scheduled Reports</h3>
              <p className="text-gray-600">Manage automated report generation and delivery</p>
            </div>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Scheduled Report
            </Button>
          </div>

          <div className="grid gap-4">
            {scheduledReports.map((report) => (
              <Card key={report.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      {getReportIcon(report.type)}
                      <div>
                        <h4 className="font-medium">{report.name}</h4>
                        <p className="text-sm text-gray-600">
                          {report.type.replace('_', ' ')} • {report.format.toUpperCase()} format
                        </p>
                        <div className="flex items-center space-x-2 mt-2">
                          {getScheduleBadge(report.schedule)}
                          <Badge variant={report.enabled ? 'default' : 'secondary'}>
                            {report.enabled ? 'Enabled' : 'Disabled'}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <p className="text-sm text-gray-600 mb-1">Next run:</p>
                      <p className="text-sm font-medium">{report.nextRun.toLocaleString()}</p>
                      <div className="flex items-center mt-2 text-xs text-gray-500">
                        <Mail className="h-3 w-3 mr-1" />
                        {report.recipients.length} recipients
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-4 pt-4 border-t">
                    <div className="flex justify-between items-center">
                      <div className="text-sm text-gray-600">
                        Recipients: {report.recipients.join(', ')}
                      </div>
                      <div className="flex space-x-2">
                        <Button size="sm" variant="outline">
                          <Clock className="h-4 w-4 mr-1" />
                          Run Now
                        </Button>
                        <Button size="sm" variant="outline">
                          Edit
                        </Button>
                        <Button size="sm" variant="outline" className="text-red-600">
                          Delete
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="templates" className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-medium">Report Templates</h3>
              <p className="text-gray-600">Pre-configured report types and templates</p>
            </div>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Template
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reportTemplates.map((template) => (
              <Card key={template.id}>
                <CardHeader>
                  <div className="flex items-center space-x-3">
                    {getReportIcon(template.type)}
                    <CardTitle className="text-lg">{template.name}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 mb-4">{template.description}</p>
                  
                  {template.lastGenerated && (
                    <div className="text-sm text-gray-500 mb-4">
                      Last generated: {template.lastGenerated.toLocaleString()}
                    </div>
                  )}
                  
                  <div className="flex space-x-2">
                    <Button 
                      size="sm" 
                      onClick={() => {
                        setReportType(template.type)
                        // Switch to generate tab
                      }}
                    >
                      <Download className="h-4 w-4 mr-1" />
                      Generate
                    </Button>
                    <Button size="sm" variant="outline">
                      <Calendar className="h-4 w-4 mr-1" />
                      Schedule
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
