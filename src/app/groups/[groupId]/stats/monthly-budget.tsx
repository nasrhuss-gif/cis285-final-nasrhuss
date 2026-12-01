'use client'

import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Currency } from '@/lib/currency'
import { parseMonthlyBudget } from '@/lib/monthly-budget'
import { formatAmountAsDecimal, formatCurrency } from '@/lib/utils'
import { trpc } from '@/trpc/client'
import { useLocale, useTranslations } from 'next-intl'
import { FormEvent, useId, useState } from 'react'

export function MonthlyBudget({
  groupId,
  currency,
  summary,
}: {
  groupId: string
  currency: Currency
  summary: { budget: number | null; spent: number; overBudget: boolean }
}) {
  const t = useTranslations('Stats.MonthlyBudget')
  const locale = useLocale()
  const inputId = useId()
  const utils = trpc.useUtils()
  const saveBudget = trpc.groups.stats.setMonthlyBudget.useMutation()
  const [draft, setDraft] = useState<string>()
  const [feedback, setFeedback] = useState<'invalid' | 'saveError' | 'saved'>()
  const [isSaving, setIsSaving] = useState(false)

  const { budget, spent, overBudget } = summary
  const displayAmount = (value: number) =>
    formatCurrency(currency, value, locale)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const input = new FormData(event.currentTarget).get('budget')
    const amount = parseMonthlyBudget(
      String(input ?? ''),
      currency.decimal_digits,
    )
    if (amount === undefined) {
      setFeedback('invalid')
      return
    }

    setFeedback(undefined)
    setIsSaving(true)
    try {
      await saveBudget.mutateAsync({ groupId, amount })
      await utils.groups.stats.overview.invalidate({ groupId })
      setDraft(undefined)
      setFeedback('saved')
    } catch {
      setFeedback('saveError')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Card className="mb-4">
      <CardHeader>
        <CardTitle>{t('title')}</CardTitle>
        <CardDescription>{t('description')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div
          className={overBudget ? 'text-destructive' : undefined}
          aria-live="polite"
        >
          <p className="text-lg font-semibold">
            {budget === null
              ? t('noBudget', { spent: displayAmount(spent) })
              : t('comparison', {
                  spent: displayAmount(spent),
                  budget: displayAmount(budget),
                })}
          </p>
          {budget !== null && (
            <p>{t(overBudget ? 'overBudget' : 'withinBudget')}</p>
          )}
        </div>
        <form onSubmit={handleSubmit} className="space-y-2">
          <Label htmlFor={inputId}>
            {t('amount', { currency: currency.symbol })}
          </Label>
          <div className="flex flex-wrap items-center gap-2">
            <Input
              id={inputId}
              name="budget"
              inputMode="decimal"
              className="max-w-48"
              disabled={isSaving}
              aria-invalid={feedback === 'invalid'}
              value={
                draft ??
                (budget === null ? '' : formatAmountAsDecimal(budget, currency))
              }
              onChange={(event) => {
                setDraft(event.target.value)
                setFeedback(undefined)
              }}
            />
            <Button type="submit" disabled={isSaving}>
              {t(isSaving ? 'saving' : 'save')}
            </Button>
          </div>
          {feedback && (
            <p
              role={feedback === 'saved' ? 'status' : 'alert'}
              className={
                feedback === 'saved' ? 'text-sm' : 'text-sm text-destructive'
              }
            >
              {t(feedback)}
            </p>
          )}
        </form>
      </CardContent>
    </Card>
  )
}
