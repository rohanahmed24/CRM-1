import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get dashboard statistics
    const [
      totalContacts,
      totalDeals,
      totalTasks,
      activeDeals,
      completedTasks,
      overdueTasks,
      totalRevenue,
      recentActivities
    ] = await Promise.all([
      db.contact.count(),
      db.deal.count(),
      db.task.count(),
      db.deal.count({ where: { status: 'OPEN' } }),
      db.task.count({ where: { status: 'COMPLETED' } }),
      db.task.count({
        where: {
          status: { in: ['TODO', 'IN_PROGRESS'] },
          dueDate: { lt: new Date() }
        }
      }),
      db.deal.aggregate({
        where: { status: 'WON' },
        _sum: { value: true }
      }),
      db.activity.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: { id: true, name: true }
          },
          contact: {
            select: { id: true, firstName: true, lastName: true }
          }
        }
      })
    ])

    // Get pipeline data
    const pipelineData = await db.deal.groupBy({
      by: ['stage'],
      where: { status: 'OPEN' },
      _count: { id: true },
      _sum: { value: true }
    })

    // Get recent contacts
    const recentContacts = await db.contact.findMany({
      take: 6,
      orderBy: { createdAt: 'desc' },
      include: {
        assignedTo: {
          select: { id: true, name: true }
        }
      }
    })

    // Get upcoming tasks
    const upcomingTasks = await db.task.findMany({
      take: 5,
      where: {
        status: { in: ['TODO', 'IN_PROGRESS'] },
        dueDate: { gte: new Date() }
      },
      orderBy: { dueDate: 'asc' },
      include: {
        assignedTo: {
          select: { id: true, name: true }
        },
        contact: {
          select: { id: true, firstName: true, lastName: true }
        }
      }
    })

    const dashboardData = {
      stats: {
        totalContacts,
        totalDeals,
        totalTasks,
        activeDeals,
        completedTasks,
        overdueTasks,
        totalRevenue: totalRevenue._sum.value || 0,
      },
      pipeline: pipelineData.map(item => ({
        stage: item.stage,
        count: item._count.id,
        value: item._sum.value || 0,
      })),
      recentContacts,
      upcomingTasks,
      recentActivities,
    }

    return NextResponse.json(dashboardData)
  } catch (error) {
    console.error('Error fetching dashboard data:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}