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

    // Get current month revenue
    const currentMonth = new Date()
    currentMonth.setDate(1)
    currentMonth.setHours(0, 0, 0, 0)
    
    const previousMonth = new Date(currentMonth)
    previousMonth.setMonth(previousMonth.getMonth() - 1)
    
    const [currentRevenue, previousRevenue] = await Promise.all([
      db.deal.aggregate({
        where: {
          status: 'WON',
          actualCloseDate: { gte: currentMonth }
        },
        _sum: { value: true }
      }),
      db.deal.aggregate({
        where: {
          status: 'WON',
          actualCloseDate: { 
            gte: previousMonth,
            lt: currentMonth
          }
        },
        _sum: { value: true }
      })
    ])

    const currentRevenueValue = currentRevenue._sum.value || 0
    const previousRevenueValue = previousRevenue._sum.value || 0
    const revenueGrowth = previousRevenueValue > 0 
      ? ((currentRevenueValue - previousRevenueValue) / previousRevenueValue) * 100 
      : 0

    // Calculate conversion rates
    const totalContacts = await db.contact.count()
    const qualifiedContacts = await db.contact.count({ where: { status: 'QUALIFIED' } })
    const customerContacts = await db.contact.count({ where: { status: 'CUSTOMER' } })
    
    const totalDeals = await db.deal.count()
    const proposalDeals = await db.deal.count({ where: { stage: 'PROPOSAL' } })
    const wonDeals = await db.deal.count({ where: { status: 'WON' } })

    const conversionRates = {
      leadToQualified: totalContacts > 0 ? (qualifiedContacts / totalContacts) * 100 : 0,
      qualifiedToProposal: qualifiedContacts > 0 ? (proposalDeals / qualifiedContacts) * 100 : 0,
      proposalToClosed: proposalDeals > 0 ? (wonDeals / proposalDeals) * 100 : 0,
    }

    // Get top performers
    const topPerformers = await db.user.findMany({
      where: { isActive: true },
      include: {
        deals: {
          where: { status: 'WON' },
          select: { value: true }
        }
      }
    })

    const performersData = topPerformers
      .map(user => ({
        name: user.name || user.email,
        dealsClosed: user.deals.length,
        revenue: user.deals.reduce((sum, deal) => sum + (deal.value || 0), 0)
      }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5)

    // Get monthly revenue trend (last 6 months)
    const monthlyRevenue = []
    for (let i = 5; i >= 0; i--) {
      const date = new Date()
      date.setMonth(date.getMonth() - i)
      date.setDate(1)
      date.setHours(0, 0, 0, 0)
      
      const endDate = new Date(date)
      endDate.setMonth(endDate.getMonth() + 1)
      
      const revenue = await db.deal.aggregate({
        where: {
          status: 'WON',
          actualCloseDate: {
            gte: date,
            lt: endDate
          }
        },
        _sum: { value: true }
      })
      
      monthlyRevenue.push({
        month: date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        revenue: revenue._sum.value || 0
      })
    }

    // Get deal sources
    const dealSources = await db.contact.groupBy({
      by: ['leadSource'],
      _count: { id: true }
    })

    const totalDealSources = dealSources.reduce((sum, source) => sum + source._count.id, 0)
    const sourcesData = dealSources
      .filter(source => source.leadSource !== null)
      .map(source => ({
        source: source.leadSource,
        count: source._count.id,
        percentage: totalDealSources > 0 ? (source._count.id / totalDealSources) * 100 : 0
      }))
      .sort((a, b) => b.count - a.count)

    // Get activities by type
    const activitiesByType = await db.activity.groupBy({
      by: ['type'],
      _count: { id: true }
    })

    const analyticsData = {
      revenueGrowth: {
        current: currentRevenueValue,
        previous: previousRevenueValue,
        growth: revenueGrowth
      },
      conversionRates,
      topPerformers: performersData,
      monthlyRevenue,
      dealSources: sourcesData,
      activitiesByType: activitiesByType.map(activity => ({
        type: activity.type.replace('_', ' '),
        count: activity._count.id
      }))
    }

    return NextResponse.json(analyticsData)
  } catch (error) {
    console.error('Error fetching analytics data:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}