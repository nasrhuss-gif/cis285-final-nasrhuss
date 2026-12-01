import { filterExpensesByDateRange, getTotalGroupSpending } from '@/lib/totals'
import { z } from 'zod'

export const monthlyBudgetAmountSchema = z.number().int().min(1).max(2147483647)

export function parseMonthlyBudget(raw: string, decimalDigits: number) {
  const text = raw.trim()
  if (!/^\d+(\.\d+)?$/.test(text)) return undefined

  const [whole, fraction = ''] = text.split('.')
  if (fraction.length > decimalDigits) return undefined

  const result = monthlyBudgetAmountSchema.safeParse(
    Number(whole + fraction.padEnd(decimalDigits, '0')),
  )
  return result.success ? result.data : undefined
}

export function getMonthlyBudgetSummary(
  budget: number | null,
  expenses: { expenseDate: Date; amount: number; isReimbursement: boolean }[],
  now = new Date(),
) {
  const firstDay = now.toISOString().slice(0, 7) + '-01'
  const lastDay = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0),
  )
    .toISOString()
    .slice(0, 10)
  const spent = getTotalGroupSpending(
    filterExpensesByDateRange(expenses, firstDay, lastDay),
  )

  return { budget, spent, overBudget: budget !== null && spent > budget }
}
