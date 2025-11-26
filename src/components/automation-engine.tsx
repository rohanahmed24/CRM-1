"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { 
  Plus, 
  Settings, 
  Play, 
  Pause, 
  Edit, 
  Trash2,
  Mail,
  Calendar,
  Clock,
  Users,
  Target,
  Zap
} from "lucide-react"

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

interface AutomationEngineProps {
  rules: AutomationRule[]
  templates: EmailTemplate[]
  onRuleCreate: (rule: Partial<AutomationRule>) => void
  onRuleUpdate: (ruleId: string, updates: Partial<AutomationRule>) => void
  onRuleDelete: (ruleId: string) => void
}

export function AutomationEngine({ 
  rules, 
  templates, 
  onRuleCreate, 
  onRuleUpdate, 
  onRuleDelete 
}: AutomationEngineProps) {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [newRule, setNewRule] = useState({
    name: "",
    description: "",
    trigger: "",
    conditions: {},
    actions: {}
  })

  const triggerOptions = [
    { value: "CONTACT_CREATED", label: "Contact Created" },
    { value: "DEAL_STAGE_CHANGED", label: "Deal Stage Changed" },
    { value: "TASK_OVERDUE", label: "Task Overdue" },
    { value: "EMAIL_OPENED", label: "Email Opened" },
    { value: "FORM_SUBMITTED", label: "Form Submitted" }
  ]

  const handleCreateRule = () => {
    onRuleCreate(newRule)
    setNewRule({
      name: "",
      description: "",
      trigger: "",
      conditions: {},
      actions: {}
    })
    setIsCreateDialogOpen(false)
  }

  const handleToggleRule = (ruleId: string, isActive: boolean) => {
    onRuleUpdate(ruleId, { isActive })
  }

  const getTriggerIcon = (trigger: string) => {
    switch (trigger) {
      case "CONTACT_CREATED":
        return <Users className="h-4 w-4" />
      case "DEAL_STAGE_CHANGED":
        return <Target className="h-4 w-4" />
      case "TASK_OVERDUE":
        return <Clock className="h-4 w-4" />
      case "EMAIL_OPENED":
        return <Mail className="h-4 w-4" />
      default:
        return <Zap className="h-4 w-4" />
    }
  }

  const getTriggerLabel = (trigger: string) => {
    const option = triggerOptions.find(opt => opt.value === trigger)
    return option?.label || trigger
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Automation Rules</h2>
          <p className="text-sm text-muted-foreground">
            Configure automated workflows to save time and improve efficiency
          </p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Rule
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create Automation Rule</DialogTitle>
              <DialogDescription>
                Set up triggers and actions to automate your workflow
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Rule Name</Label>
                <Input
                  id="name"
                  value={newRule.name}
                  onChange={(e) => setNewRule({ ...newRule, name: e.target.value })}
                  placeholder="e.g., Welcome Email Sequence"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={newRule.description}
                  onChange={(e) => setNewRule({ ...newRule, description: e.target.value })}
                  placeholder="Describe what this automation does"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="trigger">Trigger</Label>
                <Select value={newRule.trigger} onValueChange={(value) => setNewRule({ ...newRule, trigger: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a trigger" />
                  </SelectTrigger>
                  <SelectContent>
                    {triggerOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateRule}>
                  Create Rule
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Active Rules */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {rules.map((rule) => (
          <Card key={rule.id} className="relative">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  {getTriggerIcon(rule.trigger)}
                  <CardTitle className="text-sm">{rule.name}</CardTitle>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={rule.isActive}
                    onCheckedChange={(checked) => handleToggleRule(rule.id, checked)}
                  />
                  <Button variant="ghost" size="sm">
                    <Edit className="h-3 w-3" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => onRuleDelete(rule.id)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
              <CardDescription className="text-xs">
                {rule.description}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Trigger:</span>
                  <Badge variant="outline" className="text-xs">
                    {getTriggerLabel(rule.trigger)}
                  </Badge>
                </div>
                
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Status:</span>
                  <Badge variant={rule.isActive ? "default" : "secondary"} className="text-xs">
                    {rule.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
                
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Runs:</span>
                  <span>{rule.runCount}</span>
                </div>
                
                {rule.lastRun && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Last run:</span>
                    <span>{new Date(rule.lastRun).toLocaleDateString()}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Email Templates */}
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-semibold">Email Templates</h3>
          <p className="text-sm text-muted-foreground">
            Pre-designed email templates for automation
          </p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {templates.map((template) => (
            <Card key={template.id}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm">{template.name}</CardTitle>
                  <Button variant="ghost" size="sm">
                    <Edit className="h-3 w-3" />
                  </Button>
                </div>
                <CardDescription className="text-xs">
                  Subject: {template.subject}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="text-xs text-muted-foreground">
                  {template.content.substring(0, 100)}...
                </div>
                {template.variables.length > 0 && (
                  <div className="mt-2">
                    <div className="text-xs font-medium">Variables:</div>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {template.variables.map((variable) => (
                        <Badge key={variable} variant="outline" className="text-xs">
                          {variable}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Quick Actions</CardTitle>
          <CardDescription>
            Common automation tasks you can set up quickly
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Button variant="outline" className="h-auto p-4 flex flex-col items-start">
              <Mail className="h-5 w-5 mb-2" />
              <span className="font-medium">Welcome Email</span>
              <span className="text-xs text-muted-foreground">Send welcome email to new contacts</span>
            </Button>
            
            <Button variant="outline" className="h-auto p-4 flex flex-col items-start">
              <Calendar className="h-5 w-5 mb-2" />
              <span className="font-medium">Follow-up Tasks</span>
              <span className="text-xs text-muted-foreground">Create follow-up tasks for deals</span>
            </Button>
            
            <Button variant="outline" className="h-auto p-4 flex flex-col items-start">
              <Clock className="h-5 w-5 mb-2" />
              <span className="font-medium">Task Reminders</span>
              <span className="text-xs text-muted-foreground">Notify when tasks are overdue</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}