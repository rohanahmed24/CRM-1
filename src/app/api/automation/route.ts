import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { z } from 'zod'

const createRuleSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  trigger: z.enum(['CONTACT_CREATED', 'DEAL_STAGE_CHANGED', 'TASK_OVERDUE', 'EMAIL_OPENED', 'FORM_SUBMITTED']),
  conditions: z.any(),
  actions: z.any(),
})

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const rules = await db.automationRule.findMany({
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ rules })
  } catch (error) {
    console.error('Error fetching automation rules:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const validatedData = createRuleSchema.parse(body)

    const rule = await db.automationRule.create({
      data: validatedData
    })

    return NextResponse.json(rule, { status: 201 })
  } catch (error) {
    console.error('Error creating automation rule:', error)
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid data', details: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}