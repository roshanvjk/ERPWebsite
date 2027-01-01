"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Loader2, Save } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ComboboxSelect } from "@/components/ui/combobox-select"
import { DatePicker } from "@/components/ui/date-picker"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "@/components/ui/toast"
import {
  EXPENSE_CATEGORIES,
  EXPENSE_PAYMENT_METHODS,
  type ExpenseRecord,
} from "@/lib/expenses/schema"

type ExpenseFormProps = {
  mode: "create" | "edit"
  initialData?: ExpenseRecord
}

export function ExpenseForm({ mode, initialData }: ExpenseFormProps) {
  const router = useRouter()
  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const [expenseDate, setExpenseDate] = React.useState(
    initialData?.expense_date ?? new Date().toISOString().slice(0, 10)
  )
  const [category, setCategory] = React.useState(
    initialData?.category ?? EXPENSE_CATEGORIES[0]
  )
  const [description, setDescription] = React.useState(initialData?.description ?? "")
  const [amount, setAmount] = React.useState(
    initialData ? String(initialData.amount) : ""
  )
  const [paymentMethod, setPaymentMethod] = React.useState<ExpenseRecord["payment_method"]>(
    initialData?.payment_method ?? "Cash"
  )
  const [paidTo, setPaidTo] = React.useState(initialData?.paid_to ?? "")
  const [referenceNo, setReferenceNo] = React.useState(initialData?.reference_no ?? "")
  const [notes, setNotes] = React.useState(initialData?.notes ?? "")

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      const payload = {
        expense_date: expenseDate,
        category,
        description: description.trim(),
        amount: Number(amount),
        payment_method: paymentMethod,
        paid_to: paidTo.trim(),
        reference_no: referenceNo.trim(),
        notes: notes.trim(),
      }

      const url =
        mode === "create"
          ? "/api/expenses"
          : `/api/expenses/${initialData?.id}`

      const res = await fetch(url, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const data = await res.json()
      if (!res.ok) {
        const msg = data.error || "Failed to save expense"
        setError(msg)
        toast.add({ title: "Save failed", description: msg, type: "error" })
        setSubmitting(false)
        return
      }

      toast.add({
        title: mode === "create" ? "Expense added" : "Expense updated",
        description: `${data.expense?.expense_no ?? ""} (₹${payload.amount.toLocaleString()}) saved.`,
        type: "success",
      })
      setSubmitting(false)
      router.push("/expenses")
      router.refresh()
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save expense"
      setError(msg)
      toast.add({ title: "Error", description: msg, type: "error" })
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6 pb-8">
      <div className="flex items-center gap-3">
        <Link
          href="/expenses"
          aria-label="Back to Expenses Management"
          className={buttonVariants({ variant: "outline", size: "icon" })}
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {mode === "create" ? "Add Expense" : `Edit Expense ${initialData?.expense_no ?? ""}`}
          </h1>
          <p className="text-sm text-muted-foreground">
            Record factory and operational expenses.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Expense Details</CardTitle>
          <CardDescription>Expense ID is automatically generated on save.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="rounded-md border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {error}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="expense_date">Expense Date *</Label>
                <DatePicker
                  id="expense_date"
                  value={expenseDate}
                  onChange={setExpenseDate}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Expense Category *</Label>
                <ComboboxSelect
                  id="category"
                  value={category}
                  onValueChange={(val) => setCategory(val || EXPENSE_CATEGORIES[0])}
                  options={EXPENSE_CATEGORIES.map((cat) => ({ value: cat, label: cat }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="amount">Amount *</Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  required
                />
              </div>

              <div className="space-y-2 sm:col-span-2 lg:col-span-3">
                <Label htmlFor="description">Expense Description *</Label>
                <Input
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the expense"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="payment_method">Payment Method *</Label>
                <ComboboxSelect
                  id="payment_method"
                  value={paymentMethod}
                  onValueChange={(val) =>
                    setPaymentMethod((val || "Cash") as ExpenseRecord["payment_method"])
                  }
                  options={EXPENSE_PAYMENT_METHODS.map((m) => ({ value: m, label: m }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="paid_to">Paid To *</Label>
                <Input
                  id="paid_to"
                  value={paidTo}
                  onChange={(e) => setPaidTo(e.target.value)}
                  placeholder="Vendor / person name"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="reference_no">Reference Number</Label>
                <Input
                  id="reference_no"
                  value={referenceNo}
                  onChange={(e) => setReferenceNo(e.target.value)}
                  placeholder="Bill / UTR / Cheque No"
                />
              </div>

              <div className="space-y-2 sm:col-span-2 lg:col-span-3">
                <Label htmlFor="notes">Notes (optional)</Label>
                <Input
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional notes"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3">
              <Link href="/expenses" className={buttonVariants({ variant: "outline" })}>
                Cancel
              </Link>
              <Button type="submit" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    {mode === "create" ? "Save Expense" : "Update Expense"}
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
