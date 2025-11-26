import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { z } from 'zod'

const createDealSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  value: z.number().optional(),
  currency: z.string().default('USD'),
  stage: z.enum(['PROSPECT', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'CLOSED_WON', 'CLOSED_LOST']).default('PROSPECT'),
  probability: z.number().default(0),
  expectedCloseDate: z.string().optional(),
  actualCloseDate: z.string().optional(),
  status: z.enum(['OPEN', 'WON', 'LOST']).default('OPEN'),
  tags: z.string().optional(),
  contactId: z.string(),
  assignedToId: z.string().optional(),
})

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const stage = searchParams.get('stage')
    const status = searchParams.get('status')

    const where: any = {}
    
    if (stage) {
      where.stage = stage
    }

    if (status) {
      where.status = status
    }

    const [deals, total] = await Promise.all([
      db.deal.findMany({
        where,
        include: {
          contact: {
            select: { id: true, firstName: true, lastName: true, email: true, company: true }
          },
          assignedTo: {
            select: { id: true, name: true, email: true }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.deal.count({ where })
    ])

    return NextResponse.json({
      deals,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error fetching deals:', error)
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
    const validatedData = createDealSchema.parse(body)

    const deal = await db.deal.create({
      data: {
        ...validatedData,
        expectedCloseDate: validatedData.expectedCloseDate ? new Date(validatedData.expectedCloseDate) : null,
        actualCloseDate: validatedData.actualCloseDate ? new Date(validatedData.actualCloseDate) : null,
      },
      include: {
        contact: {
          select: { id: true, firstName: true, lastName: true, email: true, company: true }
        },
        assignedTo: {
          select: { id: true, name: true, email: true }
        }
      }
    })

    // Log activity
    await db.activity.create({
      data: {
        type: 'DEAL_CREATED',
        subject: `New deal created: ${deal.title}`,
        description: `Deal "${deal.title}" was created with value ${deal.currency} ${deal.value}`,
        userId: session.user.id,
        contactId: deal.contactId,
        dealId: deal.id,
      }
    })

    return NextResponse.json(deal, { status: 201 })
  } catch (error) {
    console.error('Error creating deal:', error)
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid data', details: error.errors }, { status: 400 })
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}