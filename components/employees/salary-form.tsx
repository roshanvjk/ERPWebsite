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
  SALARY_ENTRY_KINDS,
  SALARY_PAYMENT_METHODS,
  SALARY_PAYMENT_STATUSES,
  type EmployeeRecord,
  type SalaryEntryRecord,
} from "@/lib/employees/schema"

type SalaryFormProps = {
  mode: "create" | "edit"
  initialData?: SalaryEntryRecord
}

export function SalaryForm({ mode, initialData }: SalaryFormProps) {
  const router = useRouter()
  const [employees, setEmployees] = React.useState<EmployeeRecord[]>([])
  const [loadingEmployees, setLoadingEmployees] = React.useState(true)
  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const [paymentDate, setPaymentDate] = React.useState(
    initialData?.payment_date ?? new Date().toISOString().slice(0, 10)
  )
  const [employeeId, setEmployeeId] = React.useState(initialData?.employee_id ?? "")
  const [entryKind, setEntryKind] = React.useState<SalaryEntryRecord["entry_kind"]>(
    initialData?.entry_kind ?? "Salary"
  )
  const [salaryPeriod, setSalaryPeriod] = React.useState(initialData?.salary_period ?? "")
  const [amountPayable, setAmountPayable] = React.useState(
    initialData ? String(initialData.amount_payable) : ""
  )
  const [advanceDeduction, setAdvanceDeduction] = React.useState(
    initialData ? String(initialData.advance_deduction) : "0"
  )
  const [otherDeductions, setOtherDeductions] = React.useState(
    initialData ? String(initialData.other_deductions) : "0"
  )
  const [paymentMethod, setPaymentMethod] = React.useState<SalaryEntryRecord["payment_method"]>(
    initialData?.payment_method ?? "Cash"
  )
  const [paymentStatus, setPaymentStatus] = React.useState<SalaryEntryRecord["payment_status"]>(
    initialData?.payment_status ?? "Paid"
  )

  React.useEffect(() => {
    let active = true
    async function loadEmployees() {
      setLoadingEmployees(true)
      try {
        const res = await fetch("/api/employees?status=active", { cache: "no-store" })
        const data = await res.json()
        if (active && res.ok) {
          setEmployees(data.employees ?? [])
        }
      } finally {
        if (active) setLoadingEmployees(false)
      }
    }
    void loadEmployees()
    return () => {
      active = false
    }
  }, [])

  const parsedPayable = Number(amountPayable) || 0
  const parsedAdvance = Number(advanceDeduction) || 0
  const parsedOther = Number(otherDeductions) || 0
  const netSalary = Math.max(0, Number((parsedPayable - parsedAdvance - parsedOther).toFixed(2)))

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      const payload = {
        payment_date: paymentDate,
        employee_id: employeeId,
        entry_kind: entryKind,
        salary_period: salaryPeriod.trim(),
        amount_payable: parsedPayable,
        advance_deduction: parsedAdvance,
        other_deductions: parsedOther,
        payment_method: paymentMethod,
        payment_status: paymentStatus,
      }

      const url =
        mode === "create"
          ? "/api/salaries"
          : `/api/salaries/${initialData?.id}`

      const res = await fetch(url, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const data = await res.json()
      if (!res.ok) {
        const msg = data.error || "Failed to save salary entry"
        setError(msg)
        toast.add({ title: "Save failed", description: msg, type: "error" })
        setSubmitting(false)
        return
      }

      toast.add({
        title: mode === "create" ? "Salary entry saved" : "Salary entry updated",
        description: `Net salary ₹${netSalary.toLocaleString()} (${paymentStatus}) recorded.`,
        type: "success",
      })
      setSubmitting(false)
      router.push("/employees")
      router.refresh()
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save salary entry"
      setError(msg)
      toast.add({ title: "Error", description: msg, type: "error" })
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6 pb-8">
      <div className="flex items-center gap-3">
        <Link
          href="/employees"
          aria-label="Back to Employees & Salary"
          className={buttonVariants({ variant: "outline", size: "icon" })}
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {mode === "create" ? "Add Salary / Advance Entry" : "Edit Salary Entry"}
          </h1>
          <p className="text-sm text-muted-foreground">
            Record weekly/monthly/daily salary or advance payments.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Salary Payment Details</CardTitle>
          <CardDescription>
            Net Salary is automatically calculated as Amount Payable − Advance Deduction − Other Deductions.
          </CardDescription>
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
                <Label htmlFor="payment_date">Salary Payment Date *</Label>
                <DatePicker
                  id="payment_date"
                  value={paymentDate}
                  onChange={setPaymentDate}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="employee_id">Select Employee *</Label>
                <ComboboxSelect
                  id="employee_id"
                  value={employeeId}
                  onValueChange={(id) => {
                    setEmployeeId(id)
                    const emp = employees.find((item) => item.id === id)
                    if (emp && mode === "create" && !amountPayable) {
                      setAmountPayable(String(emp.salary_amount))
                    }
                  }}
                  disabled={loadingEmployees}
                  placeholder={loadingEmployees ? "Loading employees..." : "Select Employee"}
                  options={employees.map((emp) => ({
                    value: emp.id,
                    label: `${emp.employee_no} - ${emp.employee_name} (${emp.salary_type})`,
                  }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="entry_kind">Entry Type *</Label>
                <ComboboxSelect
                  id="entry_kind"
                  value={entryKind}
                  onValueChange={(val) =>
                    setEntryKind((val || "Salary") as SalaryEntryRecord["entry_kind"])
                  }
                  options={SALARY_ENTRY_KINDS.map((k) => ({ value: k, label: k }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="salary_period">Salary Period *</Label>
                <Input
                  id="salary_period"
                  value={salaryPeriod}
                  onChange={(e) => setSalaryPeriod(e.target.value)}
                  placeholder="e.g. Week 1 Jan 2027"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="amount_payable">Amount Payable *</Label>
                <Input
                  id="amount_payable"
                  type="number"
                  step="0.01"
                  min="0"
                  value={amountPayable}
                  onChange={(e) => setAmountPayable(e.target.value)}
                  placeholder="0.00"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="advance_deduction">Advance Deduction</Label>
                <Input
                  id="advance_deduction"
                  type="number"
                  step="0.01"
                  min="0"
                  value={advanceDeduction}
                  onChange={(e) => setAdvanceDeduction(e.target.value)}
                  placeholder="0.00"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="other_deductions">Other Deductions</Label>
                <Input
                  id="other_deductions"
                  type="number"
                  step="0.01"
                  min="0"
                  value={otherDeductions}
                  onChange={(e) => setOtherDeductions(e.target.value)}
                  placeholder="0.00"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="net_salary">Net Salary (Auto)</Label>
                <Input
                  id="net_salary"
                  type="number"
                  value={netSalary}
                  readOnly
                  className="bg-muted font-medium"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="payment_method">Payment Method *</Label>
                <ComboboxSelect
                  id="payment_method"
                  value={paymentMethod}
                  onValueChange={(val) =>
                    setPaymentMethod((val || "Cash") as SalaryEntryRecord["payment_method"])
                  }
                  options={SALARY_PAYMENT_METHODS.map((m) => ({ value: m, label: m }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="payment_status">Payment Status *</Label>
                <ComboboxSelect
                  id="payment_status"
                  value={paymentStatus}
                  onValueChange={(val) =>
                    setPaymentStatus((val || "Paid") as SalaryEntryRecord["payment_status"])
                  }
                  options={SALARY_PAYMENT_STATUSES.map((s) => ({ value: s, label: s }))}
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3">
              <Link href="/employees" className={buttonVariants({ variant: "outline" })}>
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
                    {mode === "create" ? "Save Salary Entry" : "Update Salary Entry"}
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
