"use client"

import { useState } from "react"
import { useDraggable, useDroppable } from "@dnd-kit/core"
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Plus, MoreHorizontal, DollarSign, Calendar } from "lucide-react"

interface Deal {
  id: string
  title: string
  value?: number
  currency?: string
  probability: number
  contact: {
    firstName: string
    lastName: string
    company: string
  }
  assignedTo?: {
    name: string
  }
  expectedCloseDate?: string
}

interface PipelineStage {
  id: string
  name: string
  deals: Deal[]
  color: string
}

interface DraggableDealProps {
  deal: Deal
}

function DraggableDeal({ deal }: DraggableDealProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: deal.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="mb-2 cursor-move"
    >
      <Card className="hover:shadow-md transition-shadow">
        <CardContent className="p-3">
          <div className="flex items-start justify-between mb-2">
            <h4 className="font-medium text-sm truncate">{deal.title}</h4>
            <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
              <MoreHorizontal className="h-3 w-3" />
            </Button>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center text-xs text-muted-foreground">
              <Avatar className="h-5 w-5 mr-2">
                <AvatarFallback className="text-xs">
                  {deal.contact.firstName.charAt(0)}{deal.contact.lastName.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <span>{deal.contact.firstName} {deal.contact.lastName}</span>
            </div>
            
            <div className="text-xs text-muted-foreground">
              {deal.contact.company}
            </div>
            
            {deal.value && (
              <div className="flex items-center text-xs">
                <DollarSign className="h-3 w-3 mr-1" />
                <span className="font-medium">{deal.currency} {deal.value.toLocaleString()}</span>
              </div>
            )}
            
            {deal.expectedCloseDate && (
              <div className="flex items-center text-xs text-muted-foreground">
                <Calendar className="h-3 w-3 mr-1" />
                <span>{new Date(deal.expectedCloseDate).toLocaleDateString()}</span>
              </div>
            )}
            
            <div className="flex items-center justify-between">
              <Badge variant="outline" className="text-xs">
                {deal.probability}%
              </Badge>
              {deal.assignedTo && (
                <div className="text-xs text-muted-foreground">
                  {deal.assignedTo.name}
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

interface DroppableColumnProps {
  stage: PipelineStage
  onDealAdd: (stageId: string) => void
}

function DroppableColumn({ stage, onDealAdd }: DroppableColumnProps) {
  const { setNodeRef } = useDroppable({
    id: stage.id,
  })

  return (
    <div className="flex-1 min-w-0">
      <Card className="h-full">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className={`h-2 w-2 rounded-full ${stage.color}`}></div>
              <CardTitle className="text-sm">{stage.name}</CardTitle>
              <Badge variant="secondary" className="text-xs">
                {stage.deals.length}
              </Badge>
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => onDealAdd(stage.id)}
              className="h-6 w-6 p-0"
            >
              <Plus className="h-3 w-3" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div 
            ref={setNodeRef}
            className="min-h-[200px] max-h-[600px] overflow-y-auto"
          >
            <SortableContext items={stage.deals.map(deal => deal.id)} strategy={verticalListSortingStrategy}>
              {stage.deals.map((deal) => (
                <DraggableDeal key={deal.id} deal={deal} />
              ))}
            </SortableContext>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

interface SalesPipelineProps {
  pipelineData: PipelineStage[]
  onDealMove: (dealId: string, newStageId: string) => void
  onDealAdd: (stageId: string) => void
}

export function SalesPipeline({ pipelineData, onDealMove, onDealAdd }: SalesPipelineProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Sales Pipeline</h2>
        <Button onClick={() => onDealAdd('PROSPECT')}>
          <Plus className="h-4 w-4 mr-2" />
          New Deal
        </Button>
      </div>
      
      <div className="flex space-x-4 overflow-x-auto pb-4">
        {pipelineData.map((stage) => (
          <DroppableColumn 
            key={stage.id} 
            stage={stage} 
            onDealAdd={onDealAdd}
          />
        ))}
      </div>
    </div>
  )
}