import {
  getMonthlyBudgetSummary,
  monthlyBudgetAmountSchema,
  parseMonthlyBudget,
} from './monthly-budget'

describe('monthly budget', () => {
  const now = new Date('2026-12-01T00:15:00Z')

  it.each([0, -5, 10.5, 2147483648, '100', null])(
    'rejects invalid API input %p',
    (amount) => {
      expect(monthlyBudgetAmountSchema.safeParse(amount).success).toBe(false)
    },
  )

  it('converts decimal input using the group currency precision', () => {
    expect(parseMonthlyBudget(' 100.25 ', 2)).toBe(10025)
    expect(parseMonthlyBudget('100', 0)).toBe(100)
    expect(parseMonthlyBudget('1.005', 3)).toBe(1005)
    expect(parseMonthlyBudget('1.005', 2)).toBeUndefined()
    expect(parseMonthlyBudget('1e3', 2)).toBeUndefined()
  })

  it('counts the UTC calendar month and excludes reimbursements', () => {
    const expenses = [
      {
        expenseDate: new Date('2026-11-30'),
        amount: 900,
        isReimbursement: false,
      },
      {
        expenseDate: new Date('2026-12-01'),
        amount: 600,
        isReimbursement: false,
      },
      {
        expenseDate: new Date('2026-12-31'),
        amount: 500,
        isReimbursement: false,
      },
      {
        expenseDate: new Date('2026-12-05'),
        amount: 300,
        isReimbursement: true,
      },
      {
        expenseDate: new Date('2027-01-01'),
        amount: 700,
        isReimbursement: false,
      },
    ]
    expect(getMonthlyBudgetSummary(1000, expenses, now)).toEqual({
      budget: 1000,
      spent: 1100,
      overBudget: true,
    })
  })

  it('treats equal spending or an unset budget as not over budget', () => {
    const expenses = [{ expenseDate: now, amount: 500, isReimbursement: false }]
    expect(getMonthlyBudgetSummary(500, expenses, now).overBudget).toBe(false)
    expect(getMonthlyBudgetSummary(null, expenses, now)).toEqual({
      budget: null,
      spent: 500,
      overBudget: false,
    })
  })
})
