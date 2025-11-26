import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // Create demo users
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@nexuscrm.com' },
    update: {},
    create: {
      email: 'admin@nexuscrm.com',
      name: 'Admin User',
      role: 'ADMIN',
      isActive: true,
    },
  })

  const salesRep = await prisma.user.upsert({
    where: { email: 'sales@nexuscrm.com' },
    update: {},
    create: {
      email: 'sales@nexuscrm.com',
      name: 'Sales Representative',
      role: 'SALES_REP',
      isActive: true,
    },
  })

  const supportAgent = await prisma.user.upsert({
    where: { email: 'support@nexuscrm.com' },
    update: {},
    create: {
      email: 'support@nexuscrm.com',
      name: 'Support Agent',
      role: 'SUPPORT_AGENT',
      isActive: true,
    },
  })

  // Create demo contacts
  const createdContacts = []
  const contacts = [
    {
      firstName: 'Sarah',
      lastName: 'Johnson',
      email: 'sarah@techcorp.com',
      phone: '+1-555-0123',
      company: 'Tech Corp',
      title: 'CEO',
      leadSource: 'WEBSITE',
      leadScore: 85,
      status: 'QUALIFIED',
      assignedToId: salesRep.id,
    },
    {
      firstName: 'Michael',
      lastName: 'Chen',
      email: 'michael@startupxyz.com',
      phone: '+1-555-0124',
      company: 'StartupXYZ',
      title: 'CTO',
      leadSource: 'REFERRAL',
      leadScore: 72,
      status: 'LEAD',
      assignedToId: salesRep.id,
    },
    {
      firstName: 'Emily',
      lastName: 'Davis',
      email: 'emily@globalinc.com',
      phone: '+1-555-0125',
      company: 'Global Inc',
      title: 'Marketing Director',
      leadSource: 'EMAIL',
      leadScore: 95,
      status: 'CUSTOMER',
      assignedToId: adminUser.id,
    },
    {
      firstName: 'James',
      lastName: 'Wilson',
      email: 'james@innovationlabs.com',
      phone: '+1-555-0126',
      company: 'Innovation Labs',
      title: 'Product Manager',
      leadSource: 'WEBINAR',
      leadScore: 68,
      status: 'PROSPECT',
      assignedToId: salesRep.id,
    },
    {
      firstName: 'Lisa',
      lastName: 'Anderson',
      email: 'lisa@digitalsolutions.com',
      phone: '+1-555-0127',
      company: 'Digital Solutions',
      title: 'Operations Manager',
      leadSource: 'COLD_CALL',
      leadScore: 78,
      status: 'QUALIFIED',
      assignedToId: supportAgent.id,
    },
  ]

  for (const contactData of contacts) {
    const contact = await prisma.contact.create({
      data: contactData,
    })
    createdContacts.push(contact)
  }

  // Create demo deals
  const deals = [
    {
      title: 'Enterprise Software License',
      description: 'Large enterprise software licensing deal',
      value: 250000,
      currency: 'USD',
      stage: 'PROPOSAL',
      probability: 75,
      expectedCloseDate: new Date('2024-02-15'),
      status: 'OPEN',
      contactId: createdContacts[0].id, // Sarah Johnson
      assignedToId: salesRep.id,
    },
    {
      title: 'SaaS Subscription',
      description: 'Annual SaaS subscription for startup',
      value: 50000,
      currency: 'USD',
      stage: 'NEGOTIATION',
      probability: 90,
      expectedCloseDate: new Date('2024-01-30'),
      status: 'OPEN',
      contactId: createdContacts[1].id, // Michael Chen
      assignedToId: salesRep.id,
    },
    {
      title: 'Support Contract',
      description: 'Premium support and maintenance contract',
      value: 75000,
      currency: 'USD',
      stage: 'CLOSED_WON',
      probability: 100,
      expectedCloseDate: new Date('2023-12-15'),
      actualCloseDate: new Date('2023-12-14'),
      status: 'WON',
      contactId: createdContacts[2].id, // Emily Davis
      assignedToId: adminUser.id,
    },
  ]

  const createdDeals = []
  for (const dealData of deals) {
    const deal = await prisma.deal.create({
      data: dealData,
    })
    createdDeals.push(deal)
  }

  // Create demo tasks
  const tasks = [
    {
      title: 'Follow up with Sarah Johnson',
      description: 'Discuss proposal details and answer questions',
      dueDate: new Date('2024-01-10'),
      priority: 'HIGH',
      status: 'TODO',
      type: 'CALL',
      assignedToId: salesRep.id,
      contactId: createdContacts[0].id,
      dealId: createdDeals[0].id,
    },
    {
      title: 'Send proposal to Tech Corp',
      description: 'Prepare and send detailed proposal',
      dueDate: new Date('2024-01-08'),
      priority: 'MEDIUM',
      status: 'IN_PROGRESS',
      type: 'EMAIL',
      assignedToId: salesRep.id,
      contactId: createdContacts[0].id,
      dealId: createdDeals[0].id,
    },
    {
      title: 'Demo for StartupXYZ',
      description: 'Product demonstration for CTO',
      dueDate: new Date('2024-01-15'),
      priority: 'HIGH',
      status: 'TODO',
      type: 'DEMO',
      assignedToId: salesRep.id,
      contactId: createdContacts[1].id,
      dealId: createdDeals[1].id,
    },
    {
      title: 'Review contract with Global Inc',
      description: 'Legal review of support contract',
      dueDate: new Date('2024-01-12'),
      priority: 'MEDIUM',
      status: 'TODO',
      type: 'MEETING',
      assignedToId: adminUser.id,
      contactId: createdContacts[2].id,
      dealId: createdDeals[2].id,
    },
  ]

  for (const taskData of tasks) {
    await prisma.task.create({
      data: taskData,
    })
  }

  // Create demo activities
  const activities = [
    {
      type: 'EMAIL_SENT',
      subject: 'Initial contact email',
      description: 'Sent introductory email to Sarah Johnson',
      userId: salesRep.id,
      contactId: createdContacts[0].id,
    },
    {
      type: 'CALL_MADE',
      subject: 'Discovery call',
      description: 'Had discovery call with Michael Chen',
      userId: salesRep.id,
      contactId: createdContacts[1].id,
    },
    {
      type: 'MEETING_COMPLETED',
      subject: 'Product demo',
      description: 'Completed product demo for Global Inc team',
      userId: adminUser.id,
      contactId: createdContacts[2].id,
    },
    {
      type: 'DEAL_CREATED',
      subject: 'New deal created',
      description: 'Created enterprise software license deal',
      userId: salesRep.id,
      contactId: createdContacts[0].id,
      dealId: createdDeals[0].id,
    },
  ]

  for (const activityData of activities) {
    await prisma.activity.create({
      data: activityData,
    })
  }

  console.log('Database seeded successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })