"use client"

import * as React from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { format } from "date-fns"
import { ArrowLeft, Loader2, Pencil } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { ExpenseRecord } from "@/lib/expenses/schema"

export default function ViewExpensePage() {
  const params = useParams<{ id: string }>()
  const id = params?.id

  const [expense, setExpense] = React.useState<ExpenseRecord | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!id) return
    let active = true

    async function loadExpense() {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch(`/api/expenses/${id}`, { cache: "no-store" })
        const data = await res.json()
        if (!active) return
        if (!res.ok) {
          setError(data.error || "Failed to load expense")
        } else {
          setExpense(data.expense)
        }
      } catch (err) {
        if (!active) return
        setError(err instanceof Error ? err.message : "Failed to load expense")
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadExpense()
    return () => {
      active = false
    }
  }, [id])

  if (loading) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-muted-foreground">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Loading expense...
      </div>
    )
  }

  if (error || !expense) {
    return (
      <div className="space-y-4">
        <div className="rounded-md border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error || "Expense not found"}
        </div>
        <Link href="/expenses" className={buttonVariants({ variant: "outline" })}>
          Back to Expenses Management
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/expenses"
            aria-label="Back to Expenses Management"
            className={buttonVariants({ variant: "outline", size: "icon" })}
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{expense.expense_no}</h1>
            <p className="text-sm text-muted-foreground">
              {expense.category} • {format(new Date(expense.expense_date), "dd MMM yyyy")}
            </p>
          </div>
        </div>
        <Link
          href={`/expenses/${expense.id}/edit`}
          className={buttonVariants({ variant: "outline" })}
        >
          <Pencil className="mr-2 h-4 w-4" />
          Edit Expense
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Expense Details</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Expense ID</p>
            <p className="text-sm font-medium">{expense.expense_no}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Expense Date</p>
            <p className="text-sm font-medium">
              {format(new Date(expense.expense_date), "dd MMM yyyy")}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Category</p>
            <p className="text-sm font-medium">{expense.category}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Amount</p>
            <p className="text-sm font-semibold tabular-nums">
              {Number(expense.amount).toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Payment Method</p>
            <p className="text-sm font-medium">{expense.payment_method}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Paid To</p>
            <p className="text-sm font-medium">{expense.paid_to}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Reference Number</p>
            <p className="text-sm">{expense.reference_no || "-"}</p>
          </div>
          <div className="space-y-1 sm:col-span-2">
            <p className="text-xs font-medium text-muted-foreground">Description</p>
            <p className="text-sm">{expense.description}</p>
          </div>
          <div className="space-y-1 sm:col-span-2 lg:col-span-3">
            <p className="text-xs font-medium text-muted-foreground">Notes</p>
            <p className="text-sm">{expense.notes || "-"}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
