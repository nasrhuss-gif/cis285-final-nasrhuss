# Feature plan: Monthly budget

## 1. Existing system (Part A)

The [architecture diagram](../../design/final/architecture.puml) shows a browser loading pages from the Next.js App Router. Page and client components under `src/app/` use shared UI from `src/components/`. The tRPC client sends queries and mutations through the App Router's tRPC endpoint. Procedures in `src/trpc/routers/` use validation and shared logic in `src/lib/`. Prisma Client, configured with a PostgreSQL driver adapter in `src/lib/prisma.ts`, is the data access layer.

The [data model diagram](../../design/final/data-model.puml) shows eight models from `prisma/schema.prisma`. Each group owns participants, expenses, and activities. An expense has one payer, may have a category and receipt documents, and can have many participant allocations through `ExpensePaidFor`. A recurring link points to exactly one current frame via a unique expense ID. The activity participant and expense IDs, the recurring link's group ID, and the expense's historical link ID are scalar fields. The three enums describe split methods, recurrence intervals, and activity actions.

**Add an expense.** The page at `src/app/groups/[groupId]/expenses/create/page.tsx` renders `create-expense-form.tsx`, which provides the submit handler to `expense-form.tsx`. The form collects and validates expense values. The wrapper calls `trpc.groups.expenses.create` through `src/app/api/trpc/[trpc]/route.ts`. The procedure in `src/trpc/routers/groups/expenses/create.procedure.ts` checks the group ID and validates the submitted expense with `expenseFormSchema` from `src/lib/schemas.ts`. It calls `createExpense` in `src/lib/api.ts`, which prepares the expense and split allocations and calls `prisma.expense.create`. Prisma writes the rows to PostgreSQL and the mutation returns the expense ID. The client invalidates expense and Stats caches and returns to the group.

## 2. Existing code I will change

| File | Role and planned change |
| --- | --- |
| `prisma/schema.prisma` | Defines the database models. Add a nullable group budget. |
| `src/trpc/routers/groups/stats/index.ts` | Registers Stats procedures. Register the budget mutation. |
| `src/trpc/routers/groups/stats/overview.procedure.ts` | Loads group and expense data once for Stats. Include the fixed current-month comparison. |
| `src/app/groups/[groupId]/stats/page.client.tsx` | Renders Stats. Place the budget card above the date selector. |
| `messages/en-US.json` | Supplies English UI text. Add the budget labels, statuses, and errors. |
| `src/lib/totals.ts` and `src/lib/totals.test.ts` | Reuse the group spending total with the minimum required fields and keep the pre-existing test fixtures typed against the full expense record. |
| `package.json` | Defines npm tasks. Add the Codespace-discoverable demo seed. |
| `README.md` | Add project context, demo instructions, and links. |

New files provide the budget validation and calculation, its unit tests, the mutation, the Stats card, the migration, and the demo seed.

## 3. Requirements

- **FR-01 Set and update a budget.** Given an existing group, when a member saves a valid amount in the group currency, then Stats displays that amount and shows the saved value after a reload. Saving another value replaces it.
- **FR-02 Reject an invalid budget.** Given any group budget, when the server receives a zero, negative, non-integer, or out-of-range minor-unit amount, then it rejects the mutation and retains the saved value.
- **FR-03 Compare current-month spending.** Given expenses across dates and reimbursements, when Stats loads, then the card totals the group's non-reimbursement expenses dated in the current UTC calendar month. Changing the other Stats date filters leaves this comparison on the current month.
- **FR-04 Highlight overspending.** Given a saved budget, when spending exceeds it, then the amount and status use the destructive color and a visible “Over budget” label. Spending equal to the budget shows “Within budget.”
- **NFR-01 Preserve existing flows.** Groups with a null budget keep their existing expense and Stats workflows, with an empty budget input.

**Out of scope.** Budget histories, budgets per participant or category, currency conversion of existing budgets, notifications, and a separate permissions model.

## 4. Design

**Database.** Add `Group.monthlyBudget Int?` in the `add_monthly_budget` migration. A value is an integer in the same minor units as `Expense.amount`. Existing rows start with null.

**API.** Add `groups.stats.setMonthlyBudget` with a Zod schema for a nonempty group ID and positive integer minor-unit amount up to PostgreSQL's signed integer maximum. Return a tRPC not-found error for an unknown group. Extend `groups.stats.overview` with the budget and current-month spending. The calculation reuses the existing date filtering and group total and uses UTC month boundaries for stable results across clients. Negative expenses affect net spending as in the existing Stats totals.

**UI.** Add a shadcn/ui card with the comparison and an inline editor. The editor uses the group's decimal precision. The error is shown inline, and the amount and status update after a successful save.

```text
Monthly budget
This month's spending (UTC)
$145.00 of $120.00   Over budget

Budget amount ($)
[ 120.00          ] [ Save budget ]

[ Existing Stats date filter and cards ]
```

The [sequence diagram](../../design/final/sequence.puml) shows input validation, persistence, and the refreshed Stats query.

**Design review.** Codex reviewed the plan against the existing Stats queries and Prisma types. The review moved the budget card above the date selector, kept the comparison independent of that filter, and specified that the overspending status includes text for accessibility.

## Test results

| Requirement | Test | Result |
| --- | --- | --- |
| FR-01 | Saved $200 from the seeded Stats page, reloaded, verified $200 persisted, then replaced it with $120. | Pass |
| FR-02 | Unit-tested invalid values and currency precision. Submitted zero in the UI and directly to the tRPC endpoint, which returned HTTP 400. The stored amount remained $120. | Pass |
| FR-03 | Unit-tested UTC month boundaries and reimbursement exclusion. Queried Stats with a cutoff before the demo expenses and verified the range total became zero while the budget total stayed $145. | Pass |
| FR-04 | Verified the red-styled “Over budget” status with a $120 budget and “Within budget” with a $200 budget. Unit-tested exact equality. | Pass |
| NFR-01 | Unit-tested a null budget. The seeded group and Stats pages also loaded against PostgreSQL. | Pass |

Local checks on Node 24 passed. Jest ran 528 tests across 44 suites in two time zones, and `npm run check-types` passed. All three diagrams rendered with the PlantUML CLI. Prisma created and applied the new migration, and the demo seed ran twice successfully. A fresh GitHub Codespace on `main` still needs verification.
