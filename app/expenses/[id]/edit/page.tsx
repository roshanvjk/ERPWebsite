"use client"

import * as React from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { Loader2 } from "lucide-react"

import { ExpenseForm } from "@/components/expenses/expense-form"
import { buttonVariants } from "@/components/ui/button"
import type { ExpenseRecord } from "@/lib/expenses/schema"

export default function EditExpensePage() {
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

  return <ExpenseForm mode="edit" initialData={expense} />
}
