"use client"

import * as React from "react"
import Link from "next/link"
import { format } from "date-fns"
import { Loader2, Pencil, Plus, Power, Search } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "@/components/ui/toast"
import type { EmployeeRecord, SalaryEntryRecord } from "@/lib/employees/schema"

type EmployeeReportRow = {
  employeeId: string
  employeeNo: string
  employeeName: string
  totalPaid: number
  totalPending: number
  entries: number
}

type DateReportRow = {
  date: string
  paid: number
  pending: number
  count: number
}

export default function EmployeesAndSalaryPage() {
  const [employees, setEmployees] = React.useState<EmployeeRecord[]>([])
  const [salaries, setSalaries] = React.useState<SalaryEntryRecord[]>([])
  const [employeeReport, setEmployeeReport] = React.useState<EmployeeReportRow[]>([])
  const [dateReport, setDateReport] = React.useState<DateReportRow[]>([])
  const [totalSalaryExpense, setTotalSalaryExpense] = React.useState(0)
  const [pendingAmount, setPendingAmount] = React.useState(0)

  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [viewMode, setViewMode] = React.useState<
    "employees" | "salaries" | "emp_report" | "date_report"
  >("employees")

  const [search, setSearch] = React.useState("")
  const [fromDate, setFromDate] = React.useState("")
  const [toDate, setToDate] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState("")
  const [togglingId, setTogglingId] = React.useState<string | null>(null)

  const fetchAll = React.useCallback(
    async (query: string, from: string, to: string, status: string) => {
      setLoading(true)
      setError(null)
      try {
        const empParams = new URLSearchParams()
        if (query.trim()) empParams.set("q", query.trim())

        const salParams = new URLSearchParams()
        if (query.trim()) salParams.set("q", query.trim())
        if (from) salParams.set("from", from)
        if (to) salParams.set("to", to)
        if (status) salParams.set("payment_status", status)

        const [empRes, salRes] = await Promise.all([
          fetch(`/api/employees${empParams.toString() ? `?${empParams.toString()}` : ""}`, {
            cache: "no-store",
          }),
          fetch(`/api/salaries${salParams.toString() ? `?${salParams.toString()}` : ""}`, {
            cache: "no-store",
          }),
        ])

        const empData = await empRes.json()
        const salData = await salRes.json()

        if (!empRes.ok) {
          setError(empData.error || "Failed to load employees")
        } else {
          setEmployees(empData.employees ?? [])
        }

        if (!salRes.ok) {
          setError(salData.error || "Failed to load salaries")
        } else {
          setSalaries(salData.salaries ?? [])
          setTotalSalaryExpense(salData.totalSalaryExpense ?? 0)
          setPendingAmount(salData.pendingAmount ?? 0)
          setEmployeeReport(salData.employeeReport ?? [])
          setDateReport(salData.dateReport ?? [])
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load data")
      } finally {
        setLoading(false)
      }
    },
    []
  )

  React.useEffect(() => {
    const timer = setTimeout(() => {
      void fetchAll(search, fromDate, toDate, statusFilter)
    }, 250)
    return () => clearTimeout(timer)
  }, [search, fromDate, toDate, statusFilter, fetchAll])

  async function handleToggleEmployee(emp: EmployeeRecord) {
    setTogglingId(emp.id)
    try {
      const res = await fetch(`/api/employees/${emp.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !emp.is_active }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.add({
          title: "Status update failed",
          description: data.error || "Could not update employee status",
          type: "error",
        })
      } else {
        setEmployees((prev) =>
          prev.map((item) => (item.id === emp.id ? data.employee : item))
        )
        toast.add({
          title: data.employee?.is_active ? "Employee activated" : "Employee deactivated",
          description: `${emp.employee_name} is now ${data.employee?.is_active ? "active" : "inactive"}.`,
          type: "success",
        })
      }
    } catch (err) {
      toast.add({
        title: "Error",
        description: err instanceof Error ? err.message : "Unexpected error",
        type: "error",
      })
    } finally {
      setTogglingId(null)
    }
  }

  const activeEmployeeCount = employees.filter((e) => e.is_active).length

  return (
    <div className="flex h-[calc(100vh-3rem)] flex-col gap-5">
      <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Employees &amp; Salary</h1>
          <p className="text-sm text-muted-foreground">
            Manage employees, weekly/monthly/daily salaries, advances, and pending balances.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/employees/new" className={buttonVariants({ variant: "outline" })}>
            <Plus className="mr-2 h-4 w-4" />
            Add Employee
          </Link>
          <Link href="/employees/salaries/new" className={buttonVariants()}>
            <Plus className="mr-2 h-4 w-4" />
            Add Salary / Advance
          </Link>
        </div>
      </div>

      <div className="grid shrink-0 gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Salary Paid</CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {totalSalaryExpense.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Pending Salary</CardDescription>
            <CardTitle className="text-2xl tabular-nums text-amber-500">
              {pendingAmount.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Active Employees</CardDescription>
            <CardTitle className="text-2xl tabular-nums">{activeEmployeeCount}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card className="flex min-h-0 flex-1 flex-col">
        <CardHeader className="flex shrink-0 flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="inline-flex flex-wrap rounded-md border p-0.5 self-start">
            {(
              [
                { id: "employees", label: "Employees" },
                { id: "salaries", label: "Salary History" },
                { id: "emp_report", label: "Employee-wise Report" },
                { id: "date_report", label: "Date-wise Report" },
              ] as const
            ).map((tab) => (
              <Button
                key={tab.id}
                type="button"
                size="sm"
                variant={viewMode === tab.id ? "default" : "ghost"}
                onClick={() => setViewMode(tab.id)}
                className="h-7 px-3 text-xs"
              >
                {tab.label}
              </Button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {viewMode !== "employees" && (
              <>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  aria-label="Filter by payment status"
                  className="flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  <option value="" className="bg-background">
                    All Status
                  </option>
                  <option value="Paid" className="bg-background">
                    Paid
                  </option>
                  <option value="Pending" className="bg-background">
                    Pending
                  </option>
                </select>

                <Input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  aria-label="From date"
                  className="w-36"
                />
                <span className="text-xs text-muted-foreground">to</span>
                <Input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  aria-label="To date"
                  className="w-36"
                />
              </>
            )}

            {(fromDate || toDate || statusFilter) && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setFromDate("")
                  setToDate("")
                  setStatusFilter("")
                }}
              >
                Clear
              </Button>
            )}

            <div className="relative w-full sm:w-56">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search employee, period..."
                className="pl-9"
              />
            </div>
          </div>
        </CardHeader>

        <CardContent className="flex min-h-0 flex-1 flex-col">
          {error && (
            <div className="mb-4 shrink-0 rounded-md border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {error}
            </div>
          )}

          <div className="min-h-0 flex-1 overflow-auto rounded-md border">
            {viewMode === "employees" ? (
              <Table>
                <TableHeader className="sticky top-0 z-10 bg-card">
                  <TableRow>
                    <TableHead>Emp ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Job / Work</TableHead>
                    <TableHead>Salary Type</TableHead>
                    <TableHead className="text-right">Salary Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={8} className="h-24 text-center text-muted-foreground">
                        <div className="inline-flex items-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Loading employees...
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : employees.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="h-24 text-center text-muted-foreground">
                        No employees found. Click &quot;Add Employee&quot; to create one.
                      </TableCell>
                    </TableRow>
                  ) : (
                    employees.map((emp) => (
                      <TableRow key={emp.id}>
                        <TableCell className="font-medium">{emp.employee_no}</TableCell>
                        <TableCell>{emp.employee_name}</TableCell>
                        <TableCell>{emp.phone_number || "-"}</TableCell>
                        <TableCell>{emp.job_type}</TableCell>
                        <TableCell>{emp.salary_type}</TableCell>
                        <TableCell className="text-right tabular-nums">
                          {Number(emp.salary_amount).toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </TableCell>
                        <TableCell>
                          <Badge variant={emp.is_active ? "default" : "secondary"}>
                            {emp.is_active ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="inline-flex items-center justify-end gap-1">
                            <Link
                              href={`/employees/${emp.id}/edit`}
                              aria-label={`Edit ${emp.employee_name}`}
                              className={buttonVariants({ variant: "ghost", size: "icon" })}
                            >
                              <Pencil className="h-4 w-4" />
                            </Link>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleToggleEmployee(emp)}
                              disabled={togglingId === emp.id}
                              aria-label={`Toggle status for ${emp.employee_name}`}
                            >
                              {togglingId === emp.id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Power
                                  className={`h-4 w-4 ${
                                    emp.is_active ? "text-emerald-500" : "text-muted-foreground"
                                  }`}
                                />
                              )}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            ) : viewMode === "salaries" ? (
              <Table>
                <TableHeader className="sticky top-0 z-10 bg-card">
                  <TableRow>
                    <TableHead>Payment Date</TableHead>
                    <TableHead>Employee</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Period</TableHead>
                    <TableHead className="text-right">Payable</TableHead>
                    <TableHead className="text-right">Deductions</TableHead>
                    <TableHead className="text-right">Net Salary</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {salaries.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={10} className="h-24 text-center text-muted-foreground">
                        No salary entries found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    salaries.map((s) => (
                      <TableRow key={s.id}>
                        <TableCell className="whitespace-nowrap">
                          {format(new Date(s.payment_date), "dd MMM yyyy")}
                        </TableCell>
                        <TableCell className="font-medium">
                          {s.employees?.employee_name ?? "-"}
                        </TableCell>
                        <TableCell>{s.entry_kind}</TableCell>
                        <TableCell>{s.salary_period}</TableCell>
                        <TableCell className="text-right tabular-nums">
                          {Number(s.amount_payable).toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {(
                            Number(s.advance_deduction) + Number(s.other_deductions)
                          ).toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </TableCell>
                        <TableCell className="text-right font-semibold tabular-nums">
                          {Number(s.net_salary).toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </TableCell>
                        <TableCell>{s.payment_method}</TableCell>
                        <TableCell>
                          <Badge variant={s.payment_status === "Paid" ? "default" : "secondary"}>
                            {s.payment_status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Link
                            href={`/employees/salaries/${s.id}/edit`}
                            aria-label="Edit salary entry"
                            className={buttonVariants({ variant: "ghost", size: "icon" })}
                          >
                            <Pencil className="h-4 w-4" />
                          </Link>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            ) : viewMode === "emp_report" ? (
              <Table>
                <TableHeader className="sticky top-0 z-10 bg-card">
                  <TableRow>
                    <TableHead>Emp ID</TableHead>
                    <TableHead>Employee Name</TableHead>
                    <TableHead className="text-right">Entries</TableHead>
                    <TableHead className="text-right">Total Paid</TableHead>
                    <TableHead className="text-right">Pending</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {employeeReport.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                        No report data found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    employeeReport.map((row) => (
                      <TableRow key={row.employeeId}>
                        <TableCell className="font-medium">{row.employeeNo}</TableCell>
                        <TableCell>{row.employeeName}</TableCell>
                        <TableCell className="text-right tabular-nums">{row.entries}</TableCell>
                        <TableCell className="text-right font-medium tabular-nums">
                          {row.totalPaid.toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </TableCell>
                        <TableCell className="text-right tabular-nums text-amber-500">
                          {row.totalPending.toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            ) : (
              <Table>
                <TableHeader className="sticky top-0 z-10 bg-card">
                  <TableRow>
                    <TableHead>Payment Date</TableHead>
                    <TableHead className="text-right">Entries</TableHead>
                    <TableHead className="text-right">Total Paid</TableHead>
                    <TableHead className="text-right">Pending</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dateReport.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                        No report data found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    dateReport.map((row) => (
                      <TableRow key={row.date}>
                        <TableCell className="font-medium whitespace-nowrap">
                          {format(new Date(row.date), "dd MMM yyyy")}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">{row.count}</TableCell>
                        <TableCell className="text-right font-medium tabular-nums">
                          {row.paid.toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </TableCell>
                        <TableCell className="text-right tabular-nums text-amber-500">
                          {row.pending.toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
