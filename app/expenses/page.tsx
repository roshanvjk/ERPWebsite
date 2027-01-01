"use client"

import * as React from "react"
import Link from "next/link"
import { format } from "date-fns"
import { Eye, Loader2, Pencil, Plus, Search } from "lucide-react"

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
import { EXPENSE_CATEGORIES, type ExpenseRecord } from "@/lib/expenses/schema"

type CategoryReportRow = { category: string; total: number; count: number }
type DateReportRow = { date: string; total: number; count: number }
type MonthlyReportRow = { month: string; total: number; count: number }

export default function ExpensesPage() {
  const [expenses, setExpenses] = React.useState<ExpenseRecord[]>([])
  const [totalExpense, setTotalExpense] = React.useState(0)
  const [categoryReport, setCategoryReport] = React.useState<CategoryReportRow[]>([])
  const [dateReport, setDateReport] = React.useState<DateReportRow[]>([])
  const [monthlyReport, setMonthlyReport] = React.useState<MonthlyReportRow[]>([])

  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [viewMode, setViewMode] = React.useState<"history" | "category" | "date" | "monthly">(
    "history"
  )

  const [search, setSearch] = React.useState("")
  const [fromDate, setFromDate] = React.useState("")
  const [toDate, setToDate] = React.useState("")
  const [categoryFilter, setCategoryFilter] = React.useState("")

  const fetchExpenses = React.useCallback(
    async (query: string, from: string, to: string, category: string) => {
      setLoading(true)
      setError(null)
      try {
        const params = new URLSearchParams()
        if (query.trim()) params.set("q", query.trim())
        if (from) params.set("from", from)
        if (to) params.set("to", to)
        if (category) params.set("category", category)

        const url = `/api/expenses${params.toString() ? `?${params.toString()}` : ""}`
        const res = await fetch(url, { cache: "no-store" })
        const data = await res.json()
        if (!res.ok) {
          setError(data.error || "Failed to load expenses")
        } else {
          setExpenses(data.expenses ?? [])
          setTotalExpense(data.totalExpense ?? 0)
          setCategoryReport(data.categoryReport ?? [])
          setDateReport(data.dateReport ?? [])
          setMonthlyReport(data.monthlyReport ?? [])
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load expenses")
      } finally {
        setLoading(false)
      }
    },
    []
  )

  React.useEffect(() => {
    const timer = setTimeout(() => {
      void fetchExpenses(search, fromDate, toDate, categoryFilter)
    }, 250)
    return () => clearTimeout(timer)
  }, [search, fromDate, toDate, categoryFilter, fetchExpenses])

  return (
    <div className="flex h-[calc(100vh-3rem)] flex-col gap-5">
      <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Expenses Management</h1>
          <p className="text-sm text-muted-foreground">
            Track factory expenses with category-wise, date-wise, and monthly reports.
          </p>
        </div>
        <Link
          href="/expenses/new"
          className={buttonVariants({ className: "shrink-0 self-start sm:self-auto" })}
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Expense
        </Link>
      </div>

      <div className="grid shrink-0 gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Expense</CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {totalExpense.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Entries</CardDescription>
            <CardTitle className="text-2xl tabular-nums">{expenses.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Active Categories</CardDescription>
            <CardTitle className="text-2xl tabular-nums">{categoryReport.length}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card className="flex min-h-0 flex-1 flex-col">
        <CardHeader className="flex shrink-0 flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="inline-flex flex-wrap rounded-md border p-0.5 self-start">
            {(
              [
                { id: "history", label: "Expense History" },
                { id: "category", label: "Category-wise" },
                { id: "date", label: "Date-wise" },
                { id: "monthly", label: "Monthly" },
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
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
              className="flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <option value="" className="bg-background">
                All Categories
              </option>
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat} className="bg-background">
                  {cat}
                </option>
              ))}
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

            {(fromDate || toDate || categoryFilter) && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setFromDate("")
                  setToDate("")
                  setCategoryFilter("")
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
                placeholder="Search ID, paid to, ref..."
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
            {viewMode === "history" ? (
              <Table>
                <TableHeader className="sticky top-0 z-10 bg-card">
                  <TableRow>
                    <TableHead>Expense ID</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Paid To</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>Ref No</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={9} className="h-24 text-center text-muted-foreground">
                        <div className="inline-flex items-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Loading expenses...
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : expenses.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="h-24 text-center text-muted-foreground">
                        No expenses found. Click &quot;Add Expense&quot; to record one.
                      </TableCell>
                    </TableRow>
                  ) : (
                    expenses.map((exp) => (
                      <TableRow key={exp.id}>
                        <TableCell className="font-medium">{exp.expense_no}</TableCell>
                        <TableCell className="whitespace-nowrap">
                          {format(new Date(exp.expense_date), "dd MMM yyyy")}
                        </TableCell>
                        <TableCell>{exp.category}</TableCell>
                        <TableCell className="max-w-[200px] truncate">{exp.description}</TableCell>
                        <TableCell>{exp.paid_to}</TableCell>
                        <TableCell>{exp.payment_method}</TableCell>
                        <TableCell>{exp.reference_no || "-"}</TableCell>
                        <TableCell className="text-right font-medium tabular-nums">
                          {Number(exp.amount).toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="inline-flex items-center justify-end gap-1">
                            <Link
                              href={`/expenses/${exp.id}`}
                              aria-label={`View ${exp.expense_no}`}
                              className={buttonVariants({ variant: "ghost", size: "icon" })}
                            >
                              <Eye className="h-4 w-4" />
                            </Link>
                            <Link
                              href={`/expenses/${exp.id}/edit`}
                              aria-label={`Edit ${exp.expense_no}`}
                              className={buttonVariants({ variant: "ghost", size: "icon" })}
                            >
                              <Pencil className="h-4 w-4" />
                            </Link>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            ) : viewMode === "category" ? (
              <Table>
                <TableHeader className="sticky top-0 z-10 bg-card">
                  <TableRow>
                    <TableHead>Category</TableHead>
                    <TableHead className="text-right">Entries</TableHead>
                    <TableHead className="text-right">Total Expense</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {categoryReport.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="h-24 text-center text-muted-foreground">
                        No data for selected filters.
                      </TableCell>
                    </TableRow>
                  ) : (
                    categoryReport.map((row) => (
                      <TableRow key={row.category}>
                        <TableCell className="font-medium">{row.category}</TableCell>
                        <TableCell className="text-right tabular-nums">{row.count}</TableCell>
                        <TableCell className="text-right font-semibold tabular-nums">
                          {row.total.toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            ) : viewMode === "date" ? (
              <Table>
                <TableHeader className="sticky top-0 z-10 bg-card">
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Entries</TableHead>
                    <TableHead className="text-right">Total Expense</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dateReport.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="h-24 text-center text-muted-foreground">
                        No data for selected filters.
                      </TableCell>
                    </TableRow>
                  ) : (
                    dateReport.map((row) => (
                      <TableRow key={row.date}>
                        <TableCell className="font-medium whitespace-nowrap">
                          {format(new Date(row.date), "dd MMM yyyy")}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">{row.count}</TableCell>
                        <TableCell className="text-right font-semibold tabular-nums">
                          {row.total.toLocaleString(undefined, {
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
                    <TableHead>Month</TableHead>
                    <TableHead className="text-right">Entries</TableHead>
                    <TableHead className="text-right">Total Expense</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {monthlyReport.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="h-24 text-center text-muted-foreground">
                        No data for selected filters.
                      </TableCell>
                    </TableRow>
                  ) : (
                    monthlyReport.map((row) => (
                      <TableRow key={row.month}>
                        <TableCell className="font-medium">{row.month}</TableCell>
                        <TableCell className="text-right tabular-nums">{row.count}</TableCell>
                        <TableCell className="text-right font-semibold tabular-nums">
                          {row.total.toLocaleString(undefined, {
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
