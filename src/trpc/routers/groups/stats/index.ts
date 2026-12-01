import { createTRPCRouter } from '@/trpc/init'
import { getStatsCategoryExpensesProcedure } from '@/trpc/routers/groups/stats/category-expenses.procedure'
import { getStatsMonthExpensesProcedure } from '@/trpc/routers/groups/stats/month-expenses.procedure'
import { getStatsOverviewProcedure } from '@/trpc/routers/groups/stats/overview.procedure'
import { setMonthlyBudgetProcedure } from '@/trpc/routers/groups/stats/set-monthly-budget.procedure'

export const groupStatsRouter = createTRPCRouter({
  setMonthlyBudget: setMonthlyBudgetProcedure,
  overview: getStatsOverviewProcedure,
  categoryExpenses: getStatsCategoryExpensesProcedure,
  monthExpenses: getStatsMonthExpensesProcedure,
})
