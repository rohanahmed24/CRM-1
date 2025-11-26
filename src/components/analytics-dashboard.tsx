"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  DollarSign,
  Target,
  Activity,
  Calendar,
  BarChart3
} from "lucide-react"

interface AnalyticsData {
  revenueGrowth: {
    current: number
    previous: number
    growth: number
  }
  conversionRates: {
    leadToQualified: number
    qualifiedToProposal: number
    proposalToClosed: number
  }
  topPerformers: {
    name: string
    dealsClosed: number
    revenue: number
  }[]
  monthlyRevenue: {
    month: string
    revenue: number
  }[]
  dealSources: {
    source: string
    count: number
    percentage: number
  }[]
  activitiesByType: {
    type: string
    count: number
  }[]
}

interface AnalyticsDashboardProps {
  data: AnalyticsData
}

export function AnalyticsDashboard({ data }: AnalyticsDashboardProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount)
  }

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Analytics & Reports</h2>
        <div className="flex items-center space-x-2">
          <Badge variant="outline">Last 30 days</Badge>
          <BarChart3 className="h-4 w-4 text-muted-foreground" />
        </div>
      </div>

      {/* Revenue Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(data.revenueGrowth.current)}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              {data.revenueGrowth.growth >= 0 ? (
                <TrendingUp className="h-3 w-3 mr-1 text-green-500" />
              ) : (
                <TrendingDown className="h-3 w-3 mr-1 text-red-500" />
              )}
              <span className={data.revenueGrowth.growth >= 0 ? "text-green-500" : "text-red-500"}>
                {formatPercentage(Math.abs(data.revenueGrowth.growth))} from last period
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatPercentage(data.conversionRates.proposalToClosed)}</div>
            <div className="text-xs text-muted-foreground">
              Proposal to Closed Won
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Activities</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {data.activitiesByType.reduce((sum, activity) => sum + activity.count, 0)}
            </div>
            <div className="text-xs text-muted-foreground">
              All team activities
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Conversion Funnel */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Conversion Funnel</CardTitle>
            <CardDescription>Lead to customer conversion rates</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Lead to Qualified</span>
                <span className="font-medium">{formatPercentage(data.conversionRates.leadToQualified)}</span>
              </div>
              <Progress value={data.conversionRates.leadToQualified} className="h-2" />
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Qualified to Proposal</span>
                <span className="font-medium">{formatPercentage(data.conversionRates.qualifiedToProposal)}</span>
              </div>
              <Progress value={data.conversionRates.qualifiedToProposal} className="h-2" />
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Proposal to Closed</span>
                <span className="font-medium">{formatPercentage(data.conversionRates.proposalToClosed)}</span>
              </div>
              <Progress value={data.conversionRates.proposalToClosed} className="h-2" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Deal Sources</CardTitle>
            <CardDescription>Where your leads are coming from</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.dealSources.map((source) => (
              <div key={source.source} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span>{source.source}</span>
                  <span className="font-medium">{source.count} ({formatPercentage(source.percentage)})</span>
                </div>
                <Progress value={source.percentage} className="h-2" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Top Performers */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Top Performers</CardTitle>
          <CardDescription>Best performing team members this month</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {data.topPerformers.map((performer, index) => (
              <div key={performer.name} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="flex items-center justify-center w-8 h-8 bg-primary text-primary-foreground rounded-full text-sm font-medium">
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-medium">{performer.name}</p>
                    <p className="text-sm text-muted-foreground">{performer.dealsClosed} deals closed</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium">{formatCurrency(performer.revenue)}</p>
                  <p className="text-sm text-muted-foreground">Revenue</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Monthly Revenue Trend */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Monthly Revenue Trend</CardTitle>
          <CardDescription>Revenue over the last 6 months</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-center justify-center text-muted-foreground">
            <div className="text-center">
              <BarChart3 className="h-12 w-12 mx-auto mb-2" />
              <p>Revenue chart visualization would go here</p>
              <p className="text-sm mt-2">
                {data.monthlyRevenue.map(month => `${month.month}: ${formatCurrency(month.revenue)}`).join(' | ')}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}