import { Prisma } from '@/generated/prisma/client'
import { monthlyBudgetAmountSchema } from '@/lib/monthly-budget'
import { prisma } from '@/lib/prisma'
import { baseProcedure } from '@/trpc/init'
import { TRPCError } from '@trpc/server'
import { z } from 'zod'

export const setMonthlyBudgetProcedure = baseProcedure
  .input(
    z.object({
      groupId: z.string().min(1),
      amount: monthlyBudgetAmountSchema,
    }),
  )
  .mutation(async ({ input: { groupId, amount } }) => {
    try {
      return await prisma.group.update({
        where: { id: groupId },
        data: { monthlyBudget: amount },
        select: { monthlyBudget: true },
      })
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Group not found' })
      }

      throw error
    }
  })
