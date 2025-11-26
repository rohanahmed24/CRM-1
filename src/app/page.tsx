"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { SalesPipeline } from "@/components/sales-pipeline"
import { AnalyticsDashboard } from "@/components/analytics-dashboard"
import { AutomationEngine } from "@/components/automation-engine"
import { 
  Users, 
  TrendingUp, 
  DollarSign, 
  Calendar,
  Phone,
  Mail,
  Building2,
  CheckCircle,
  Clock,
  AlertCircle,
  Plus,
  Search,
  Filter,
  Activity
} from "lucide-react"

interface DashboardStats {
  totalContacts: number
  totalDeals: number
  totalTasks: number
  activeDeals: number
  completedTasks: number
  overdueTasks: number
  totalRevenue: number
}

interface Contact {
  id: string
  firstName: string
  lastName: string
  email: string
  company: string
  status: string
  leadScore: number
  assignedTo?: {
    name: string
  }
}

interface Task {
  id: string
  title: string
  dueDate: string
  priority: string
  type: string
  assignedTo?: {
    name: string
  }
  contact?: {
    firstName: string
    lastName: string
  }
}

interface PipelineStage {
  id: string
  name: string
  deals: any[]
  color: string
}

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

interface AutomationRule {
  id: string
  name: string
  description: string
  trigger: string
  conditions: any
  actions: any
  isActive: boolean
  createdAt: string
  lastRun?: string
  runCount: number
}

interface EmailTemplate {
  id: string
  name: string
  subject: string
  content: string
  variables: string[]
}

export default function Home() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [dashboardData, setDashboardData] = useState<any>(null)
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null)
  const [automationRules, setAutomationRules] = useState<AutomationRule[]>([])
  const [emailTemplates, setEmailTemplates] = useState<EmailTemplate[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === "loading") return
    if (!session) {
      router.push("/auth/signin")
    }
  }, [session, status, router])

  useEffect(() => {
    if (session) {
      fetchAllData()
    }
  }, [session])

  const fetchAllData = async () => {
    try {
      const [dashboardRes, analyticsRes, automationRes, templatesRes] = await Promise.all([
        fetch('/api/dashboard'),
        fetch('/api/analytics'),
        fetch('/api/automation'),
        fetch('/api/templates')
      ])

      if (dashboardRes.ok) {
        const data = await dashboardRes.json()
        setDashboardData(data)
      }

      if (analyticsRes.ok) {
        const data = await analyticsRes.json()
        setAnalyticsData(data)
      }

      if (automationRes.ok) {
        const data = await automationRes.json()
        setAutomationRules(data.rules || [])
      }

      if (templatesRes.ok) {
        const data = await templatesRes.json()
        setEmailTemplates(data.templates || [])
      }
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleRuleCreate = async (rule: Partial<AutomationRule>) => {
    try {
      const response = await fetch('/api/automation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(rule)
      })
      
      if (response.ok) {
        fetchAllData()
      }
    } catch (error) {
      console.error('Error creating rule:', error)
    }
  }

  const handleRuleUpdate = async (ruleId: string, updates: Partial<AutomationRule>) => {
    try {
      const response = await fetch(`/api/automation/${ruleId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      })
      
      if (response.ok) {
        fetchAllData()
      }
    } catch (error) {
      console.error('Error updating rule:', error)
    }
  }

  const handleRuleDelete = async (ruleId: string) => {
    try {
      const response = await fetch(`/api/automation/${ruleId}`, {
        method: 'DELETE'
      })
      
      if (response.ok) {
        fetchAllData()
      }
    } catch (error) {
      console.error('Error deleting rule:', error)
    }
  }

  if (status === "loading" || !session) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  const pipelineStages: PipelineStage[] = [
    { id: 'PROSPECT', name: 'Prospect', deals: [], color: 'bg-blue-500' },
    { id: 'QUALIFIED', name: 'Qualified', deals: [], color: 'bg-green-500' },
    { id: 'PROPOSAL', name: 'Proposal', deals: [], color: 'bg-yellow-500' },
    { id: 'NEGOTIATION', name: 'Negotiation', deals: [], color: 'bg-orange-500' },
    { id: 'CLOSED_WON', name: 'Closed Won', deals: [], color: 'bg-purple-500' }
  ]

  // Populate pipeline stages with real data
  if (dashboardData?.pipeline) {
    dashboardData.pipeline.forEach((stage: any) => {
      const pipelineStage = pipelineStages.find(s => s.id === stage.stage)
      if (pipelineStage) {
        pipelineStage.deals = stage.deals || []
      }
    })
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Enhanced Header with Glassmorphism */}
      <header className="sticky top-0 z-50 glass border-b">
        <div className="container mx-auto px-4 py-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-2 rounded-lg bg-gradient-to-br from-indigo-600 to-purple-600 dark:from-indigo-500 dark:to-purple-500">
                <Activity className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold gradient-text">NexusCRM</h1>
              </div>
              <Badge variant="secondary" className="ml-4 animate-pulse">
                {session.user.role}
              </Badge>
            </div>
            <div className="flex items-center space-x-4">
              <div className="relative hidden md:flex items-center">
                <Search className="absolute left-3 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search contacts, deals..."
                  className="pl-10 pr-4 py-2 rounded-lg glass-sm text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-transparent"
                />
              </div>
              <Button variant="ghost" size="sm" className="hover:bg-white/10">
                <Filter className="h-4 w-4" />
              </Button>
              <Avatar className="h-10 w-10 ring-2 ring-primary/20">
                <AvatarImage src={session.user.image || ""} />
                <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-500 text-white">
                  {session.user.name?.charAt(0) || "U"}
                </AvatarFallback>
              </Avatar>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Stats Cards - Enhanced with animations */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Contacts Card */}
          <Card className="card-shine card-hover border-indigo-200/50 dark:border-indigo-900/50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-semibold">Total Contacts</CardTitle>
              <div className="p-2 rounded-lg bg-indigo-100 dark:bg-indigo-900/30">
                <Users className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">
                {dashboardData?.stats.totalContacts || 0}
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                ↑ Active contacts in CRM
              </p>
            </CardContent>
          </Card>
          
          {/* Active Deals Card */}
          <Card className="card-shine card-hover border-purple-200/50 dark:border-purple-900/50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-semibold">Active Deals</CardTitle>
              <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/30">
                <TrendingUp className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                {dashboardData?.stats.activeDeals || 0}
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                ↑ Open deals in pipeline
              </p>
            </CardContent>
          </Card>
          
          {/* Revenue Card */}
          <Card className="card-shine card-hover border-orange-200/50 dark:border-orange-900/50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-semibold">Revenue</CardTitle>
              <div className="p-2 rounded-lg bg-orange-100 dark:bg-orange-900/30">
                <DollarSign className="h-5 w-5 text-orange-600 dark:text-orange-400" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-orange-600 dark:text-orange-400">
                ${(dashboardData?.stats.totalRevenue || 0).toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                ↑ Total won deals
              </p>
            </CardContent>
          </Card>
          
          {/* Tasks Card */}
          <Card className="card-shine card-hover border-emerald-200/50 dark:border-emerald-900/50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-semibold">Tasks</CardTitle>
              <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/30">
                <Calendar className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">
                {dashboardData?.stats.totalTasks || 0}
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                {dashboardData?.stats.overdueTasks || 0} overdue tasks
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Dashboard Tabs */}
        <Tabs defaultValue="pipeline" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 glass p-1 h-auto gap-1">
            <TabsTrigger value="pipeline" className="rounded-md data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-600 data-[state=active]:to-purple-600 data-[state=active]:text-white transition-all">
              Sales Pipeline
            </TabsTrigger>
            <TabsTrigger value="contacts" className="rounded-md data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-600 data-[state=active]:to-purple-600 data-[state=active]:text-white transition-all">
              Contacts
            </TabsTrigger>
            <TabsTrigger value="tasks" className="rounded-md data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-600 data-[state=active]:to-purple-600 data-[state=active]:text-white transition-all">
              Tasks
            </TabsTrigger>
            <TabsTrigger value="analytics" className="rounded-md data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-600 data-[state=active]:to-purple-600 data-[state=active]:text-white transition-all">
              Analytics
            </TabsTrigger>
            <TabsTrigger value="automation" className="rounded-md data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-600 data-[state=active]:to-purple-600 data-[state=active]:text-white transition-all">
              Automation
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="pipeline" className="space-y-4 animate-in fade-in-50 duration-300">
            <SalesPipeline
              pipelineData={pipelineStages}
              onDealMove={(dealId, newStageId) => console.log('Move deal', dealId, 'to', newStageId)}
              onDealAdd={(stageId) => console.log('Add deal to', stageId)}
            />
          </TabsContent>
          
          <TabsContent value="contacts" className="space-y-4 animate-in fade-in-50 duration-300">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold gradient-text">Recent Contacts</h2>
              <Button className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all">
                <Plus className="h-4 w-4 mr-2" />
                Add Contact
              </Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {dashboardData?.recentContacts?.map((contact: Contact, idx: number) => (
                <Card 
                  key={contact.id} 
                  className="card-shine card-hover overflow-hidden border-indigo-200/50 dark:border-indigo-900/50 transform transition-all"
                  style={{ animationDelay: `${idx * 50}ms` }}
                >
                  <CardHeader className="pb-3 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20">
                    <div className="flex items-center justify-between">
                      <Avatar className="h-12 w-12 ring-2 ring-indigo-200 dark:ring-indigo-800">
                        <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-500 text-white text-lg">
                          {contact.firstName.charAt(0)}{contact.lastName.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <Badge 
                        variant={contact.status === "CUSTOMER" ? "default" : "secondary"}
                        className={contact.status === "CUSTOMER" ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white" : ""}
                      >
                        {contact.status}
                      </Badge>
                    </div>
                    <CardTitle className="text-base mt-2">{contact.firstName} {contact.lastName}</CardTitle>
                    <CardDescription className="text-xs text-muted-foreground">{contact.company}</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="space-y-3">
                      <div className="flex items-center text-sm text-muted-foreground gap-2">
                        <Mail className="h-4 w-4 text-indigo-600 dark:text-indigo-400 flex-shrink-0" />
                        <span className="truncate">{contact.email}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-muted-foreground">Lead Score</span>
                        <Badge variant="outline" className="bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 border-indigo-200/50 dark:border-indigo-800/50">
                          {contact.leadScore}%
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
          
          <TabsContent value="tasks" className="space-y-4 animate-in fade-in-50 duration-300">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold gradient-text">Upcoming Tasks</h2>
              <Button className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all">
                <Plus className="h-4 w-4 mr-2" />
                Add Task
              </Button>
            </div>
            
            <div className="space-y-3">
              {dashboardData?.upcomingTasks?.map((task: Task, idx: number) => (
                <Card 
                  key={task.id} 
                  className="card-hover border-l-4 border-l-indigo-500 dark:border-l-indigo-400 overflow-hidden"
                  style={{ animationDelay: `${idx * 50}ms` }}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4 flex-1">
                        <div className={`w-3 h-3 rounded-full flex-shrink-0 ${
                          task.priority === "HIGH" ? "bg-gradient-to-r from-red-500 to-pink-500 animate-pulse" :
                          task.priority === "MEDIUM" ? "bg-gradient-to-r from-yellow-500 to-orange-500" : 
                          "bg-gradient-to-r from-emerald-500 to-teal-500"
                        }`}></div>
                        <div className="flex-1">
                          <p className="font-semibold text-base">{task.title}</p>
                          <div className="flex items-center space-x-2 text-xs text-muted-foreground mt-1">
                            <Calendar className="h-3 w-3" />
                            <span>{new Date(task.dueDate).toLocaleDateString()}</span>
                            <span>•</span>
                            <span className="font-medium">{task.type}</span>
                            {task.contact && (
                              <>
                                <span>•</span>
                                <span>{task.contact.firstName}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 ml-4">
                        <Badge 
                          variant="outline"
                          className={`${
                            task.priority === "HIGH" ? "bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 border-red-200/50 dark:border-red-800/50" :
                            task.priority === "MEDIUM" ? "bg-yellow-50 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 border-yellow-200/50 dark:border-yellow-800/50" :
                            "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border-emerald-200/50 dark:border-emerald-800/50"
                          }`}
                        >
                          {task.priority}
                        </Badge>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          className="hover:bg-emerald-50 dark:hover:bg-emerald-900/30 hover:text-emerald-600 dark:hover:text-emerald-400 transition-all"
                        >
                          <CheckCircle className="h-5 w-5" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
          
          <TabsContent value="analytics" className="space-y-4 animate-in fade-in-50 duration-300">
            {analyticsData && (
              <AnalyticsDashboard data={analyticsData} />
            )}
          </TabsContent>
          
          <TabsContent value="automation" className="space-y-4 animate-in fade-in-50 duration-300">
            <AutomationEngine
              rules={automationRules}
              templates={emailTemplates}
              onRuleCreate={handleRuleCreate}
              onRuleUpdate={handleRuleUpdate}
              onRuleDelete={handleRuleDelete}
            />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}