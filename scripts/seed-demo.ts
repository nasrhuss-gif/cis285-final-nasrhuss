import { prisma } from '@/lib/prisma'

async function seedDemo() {
  const groupId = 'final-demo'
  const participants = ['Alex', 'Jordan', 'Sam'].map((name) => ({
    id: `${groupId}-${name.toLowerCase()}`,
    name,
  }))
  const expenseDate = new Date(new Date().toISOString().slice(0, 10))

  await prisma.group.upsert({
    where: { id: groupId },
    update: {},
    create: {
      id: groupId,
      name: 'Monthly Budget Demo',
      currency: '$',
      currencyCode: 'USD',
      monthlyBudget: 12000,
      participants: { create: participants },
    },
  })

  const expenses = [
    { key: 'groceries', title: 'Groceries', amount: 7600 },
    { key: 'dinner', title: 'Shared dinner', amount: 4800 },
    { key: 'supplies', title: 'Household supplies', amount: 2100 },
  ]

  await prisma.$transaction(
    expenses.map(({ key, title, amount }, index) =>
      prisma.expense.upsert({
        where: { id: `${groupId}-${key}` },
        update: { expenseDate },
        create: {
          id: `${groupId}-${key}`,
          groupId,
          expenseDate,
          title,
          amount,
          paidById: participants[index].id,
          paidFor: {
            create: participants.map(({ id }) => ({ participantId: id })),
          },
        },
      }),
    ),
  )
  console.log('Demo group ready at /groups/final-demo/stats')
}

seedDemo()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
