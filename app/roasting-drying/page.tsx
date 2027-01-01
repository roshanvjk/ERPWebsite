"use client"

import * as React from "react"
import Link from "next/link"
import { format } from "date-fns"
import { Eye, Loader2, Pencil, Plus } from "lucide-react"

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
import type { RoastingDryingEntry } from "@/lib/roasting-drying/schema"

type DailyReportRow = {
  date: string
  totalQuantity: number
  count: number
}

export default function RoastingDryingPage() {
  const [entries, setEntries] = React.useState<RoastingDryingEntry[]>([])
  const [dailyReport, setDailyReport] = React.useState<DailyReportRow[]>([])
  const [totalQuantity, setTotalQuantity] = React.useState(0)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  const [fromDate, setFromDate] = React.useState("")
  const [toDate, setToDate] = React.useState("")
  const [viewMode, setViewMode] = React.useState<"history" | "report">("history")

  const fetchData = React.useCallback(async (from: string, to: string) => {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams()
      if (from) params.set("from", from)
      if (to) params.set("to", to)

      const url = `/api/roasting-drying${params.toString() ? `?${params.toString()}` : ""}`
      const res = await fetch(url, { cache: "no-store" })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Failed to load entries")
      } else {
        setEntries(data.entries ?? [])
        setDailyReport(data.dailyReport ?? [])
        setTotalQuantity(data.totalQuantity ?? 0)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load entries")
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    void fetchData(fromDate, toDate)
  }, [fromDate, toDate, fetchData])

  return (
    <div className="flex h-[calc(100vh-3rem)] flex-col gap-5">
      <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Roasting &amp; Drying</h1>
          <p className="text-sm text-muted-foreground">
            Track daily processed bags (45 kg), processing history, and date-wise reports.
          </p>
        </div>
        <Link
          href="/roasting-drying/new"
          className={buttonVariants({ className: "shrink-0 self-start sm:self-auto" })}
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Entry
        </Link>
      </div>

      <div className="grid shrink-0 gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Bags Processed (45 kg)</CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {totalQuantity.toLocaleString()} bags
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Entries</CardDescription>
            <CardTitle className="text-2xl tabular-nums">{entries.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Processing Days</CardDescription>
            <CardTitle className="text-2xl tabular-nums">{dailyReport.length}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card className="flex min-h-0 flex-1 flex-col">
        <CardHeader className="flex shrink-0 flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="inline-flex rounded-md border p-0.5 self-start">
            <Button
              type="button"
              size="sm"
              variant={viewMode === "history" ? "default" : "ghost"}
              onClick={() => setViewMode("history")}
              className="h-7 px-3 text-xs"
            >
              Daily Processing History
            </Button>
            <Button
              type="button"
              size="sm"
              variant={viewMode === "report" ? "default" : "ghost"}
              onClick={() => setViewMode("report")}
              className="h-7 px-3 text-xs"
            >
              Date-wise Report
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              aria-label="From date"
              className="w-40"
            />
            <span className="text-xs text-muted-foreground">to</span>
            <Input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              aria-label="To date"
              className="w-40"
            />
            {(fromDate || toDate) && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setFromDate("")
                  setToDate("")
                }}
              >
                Clear
              </Button>
            )}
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
                    <TableHead>Processing Date</TableHead>
                    <TableHead className="text-right">Processed Bags (45 kg)</TableHead>
                    <TableHead>Notes</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                        <div className="inline-flex items-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Loading entries...
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : entries.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                        No entries found. Click &quot;Add Entry&quot; to record processing.
                      </TableCell>
                    </TableRow>
                  ) : (
                    entries.map((entry) => (
                      <TableRow key={entry.id}>
                        <TableCell className="font-medium whitespace-nowrap">
                          {format(new Date(entry.processing_date), "dd MMM yyyy")}
                        </TableCell>
                        <TableCell className="text-right font-medium tabular-nums">
                          {Number(entry.processed_quantity).toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </TableCell>
                        <TableCell>{entry.notes || "-"}</TableCell>
                        <TableCell className="text-right">
                          <div className="inline-flex items-center justify-end gap-1">
                            <Link
                              href={`/roasting-drying/${entry.id}`}
                              aria-label="View entry"
                              className={buttonVariants({ variant: "ghost", size: "icon" })}
                            >
                              <Eye className="h-4 w-4" />
                            </Link>
                            <Link
                              href={`/roasting-drying/${entry.id}/edit`}
                              aria-label="Edit entry"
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
            ) : (
              <Table>
                <TableHeader className="sticky top-0 z-10 bg-card">
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Entries</TableHead>
                    <TableHead className="text-right">Total Bags (45 kg)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={3} className="h-24 text-center text-muted-foreground">
                        <div className="inline-flex items-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Loading report...
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : dailyReport.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="h-24 text-center text-muted-foreground">
                        No data for the selected date range.
                      </TableCell>
                    </TableRow>
                  ) : (
                    dailyReport.map((row) => (
                      <TableRow key={row.date}>
                        <TableCell className="font-medium whitespace-nowrap">
                          {format(new Date(row.date), "dd MMM yyyy")}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">{row.count}</TableCell>
                        <TableCell className="text-right font-medium tabular-nums">
                          {row.totalQuantity.toLocaleString(undefined, {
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
