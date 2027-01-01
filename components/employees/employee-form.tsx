"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Loader2, Save } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { ComboboxSelect } from "@/components/ui/combobox-select"
import { DatePicker } from "@/components/ui/date-picker"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "@/components/ui/toast"
import { SALARY_TYPES, type EmployeeRecord } from "@/lib/employees/schema"

type EmployeeFormProps = {
  mode: "create" | "edit"
  initialData?: EmployeeRecord
}

export function EmployeeForm({ mode, initialData }: EmployeeFormProps) {
  const router = useRouter()
  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const [employeeName, setEmployeeName] = React.useState(initialData?.employee_name ?? "")
  const [phoneNumber, setPhoneNumber] = React.useState(initialData?.phone_number ?? "")
  const [address, setAddress] = React.useState(initialData?.address ?? "")
  const [joiningDate, setJoiningDate] = React.useState(
    initialData?.joining_date ?? new Date().toISOString().slice(0, 10)
  )
  const [jobType, setJobType] = React.useState(initialData?.job_type ?? "")
  const [salaryType, setSalaryType] = React.useState<EmployeeRecord["salary_type"]>(
    initialData?.salary_type ?? "Weekly"
  )
  const [salaryAmount, setSalaryAmount] = React.useState(
    initialData ? String(initialData.salary_amount) : ""
  )
  const [isActive, setIsActive] = React.useState(initialData?.is_active ?? true)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      const payload = {
        employee_name: employeeName.trim(),
        phone_number: phoneNumber.trim(),
        address: address.trim(),
        joining_date: joiningDate,
        job_type: jobType.trim(),
        salary_type: salaryType,
        salary_amount: Number(salaryAmount) || 0,
        is_active: isActive,
      }

      const url =
        mode === "create"
          ? "/api/employees"
          : `/api/employees/${initialData?.id}`

      const res = await fetch(url, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const data = await res.json()
      if (!res.ok) {
        const msg = data.error || "Failed to save employee"
        setError(msg)
        toast.add({ title: "Save failed", description: msg, type: "error" })
        setSubmitting(false)
        return
      }

      toast.add({
        title: mode === "create" ? "Employee added" : "Employee updated",
        description: `${data.employee?.employee_no ?? ""} ${payload.employee_name} saved.`,
        type: "success",
      })
      setSubmitting(false)
      router.push("/employees")
      router.refresh()
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save employee"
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
            {mode === "create"
              ? "Add Employee"
              : `Edit Employee ${initialData?.employee_no ?? ""}`}
          </h1>
          <p className="text-sm text-muted-foreground">
            Employee ID is automatically generated on save.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Employee Details</CardTitle>
          <CardDescription>Enter employee profile and salary structure.</CardDescription>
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
                <Label htmlFor="employee_name">Employee Name *</Label>
                <Input
                  id="employee_name"
                  value={employeeName}
                  onChange={(e) => setEmployeeName(e.target.value)}
                  placeholder="Full name"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone_number">Phone Number</Label>
                <Input
                  id="phone_number"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="Phone number"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="joining_date">Joining Date *</Label>
                <DatePicker
                  id="joining_date"
                  value={joiningDate}
                  onChange={setJoiningDate}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="job_type">Job / Work Type *</Label>
                <Input
                  id="job_type"
                  value={jobType}
                  onChange={(e) => setJobType(e.target.value)}
                  placeholder="e.g. Roasting, Drying, Loader"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="salary_type">Salary Type *</Label>
                <ComboboxSelect
                  id="salary_type"
                  value={salaryType}
                  onValueChange={(val) =>
                    setSalaryType((val || "Weekly") as EmployeeRecord["salary_type"])
                  }
                  options={SALARY_TYPES.map((t) => ({ value: t, label: t }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="salary_amount">Salary Amount *</Label>
                <Input
                  id="salary_amount"
                  type="number"
                  step="0.01"
                  min="0"
                  value={salaryAmount}
                  onChange={(e) => setSalaryAmount(e.target.value)}
                  placeholder="0.00"
                  required
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Residential address"
                />
              </div>

              <div className="flex items-center gap-3 pt-6">
                <Checkbox
                  id="is_active"
                  checked={isActive}
                  onCheckedChange={(checked) => setIsActive(Boolean(checked))}
                />
                <Label htmlFor="is_active" className="cursor-pointer">
                  Active Employee
                </Label>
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
                    {mode === "create" ? "Save Employee" : "Update Employee"}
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
