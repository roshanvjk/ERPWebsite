"use client"

import * as React from "react"
import { format } from "date-fns"
import { Eye, Loader2, Search, X } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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
import type { AuditLogEntry } from "@/lib/audit/logger"

const MODULES = [
  "Weight Management",
  "Billing",
  "Roasting & Drying",
  "Thippi Dispatch",
  "Dispatch Management",
  "Payment Management",
  "Expenses Management",
  "Employees & Salary",
  "Party Management",
  "Configs",
]

export default function AuditLogsPage() {
  const [logs, setLogs] = React.useState<AuditLogEntry[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [selectedLog, setSelectedLog] = React.useState<AuditLogEntry | null>(null)

  const [search, setSearch] = React.useState("")
  const [fromDate, setFromDate] = React.useState("")
  const [toDate, setToDate] = React.useState("")
  const [moduleFilter, setModuleFilter] = React.useState("")

  const fetchLogs = React.useCallback(
    async (query: string, from: string, to: string, mod: string) => {
      setLoading(true)
      setError(null)
      try {
        const params = new URLSearchParams()
        if (query.trim()) params.set("q", query.trim())
        if (from) params.set("from", from)
        if (to) params.set("to", to)
        if (mod) params.set("module", mod)

        const url = `/api/audit-logs${params.toString() ? `?${params.toString()}` : ""}`
        const res = await fetch(url, { cache: "no-store" })
        const data = await res.json()
        if (!res.ok) {
          setError(data.error || "Failed to load audit logs")
          setLogs([])
        } else {
          setLogs(data.logs ?? [])
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load audit logs")
      } finally {
        setLoading(false)
      }
    },
    []
  )

  React.useEffect(() => {
    const timer = setTimeout(() => {
      void fetchLogs(search, fromDate, toDate, moduleFilter)
    }, 250)
    return () => clearTimeout(timer)
  }, [search, fromDate, toDate, moduleFilter, fetchLogs])

  return (
    <div className="flex h-[calc(100vh-3rem)] flex-col gap-5">
      <div className="shrink-0">
        <h1 className="text-2xl font-semibold tracking-tight">Audit Log &amp; Activity History</h1>
        <p className="text-sm text-muted-foreground">
          Immutable chronological record of ERP activities. Audit logs cannot be edited or deleted.
        </p>
      </div>

      <Card className="flex min-h-0 flex-1 flex-col">
        <CardHeader className="flex shrink-0 flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <CardTitle>Activity History</CardTitle>
            <CardDescription>
              {loading
                ? "Loading activity logs..."
                : `${logs.length} ${logs.length === 1 ? "entry" : "entries"} found`}
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value)}
              aria-label="Filter by module"
              className="flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <option value="" className="bg-background">
                All Modules
              </option>
              {MODULES.map((m) => (
                <option key={m} value={m} className="bg-background">
                  {m}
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

            {(fromDate || toDate || moduleFilter) && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setFromDate("")
                  setToDate("")
                  setModuleFilter("")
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
                placeholder="Search record ID, action..."
                className="pl-9"
              />
            </div>
          </div>
        </CardHeader>

        <CardContent className="flex min-h-0 flex-1 flex-col gap-4">
          {error && (
            <div className="shrink-0 rounded-md border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {error}
            </div>
          )}

          {selectedLog && (
            <div className="shrink-0 rounded-md border bg-muted/40 p-4 text-xs">
              <div className="mb-2 flex items-center justify-between">
                <span className="font-semibold">
                  {selectedLog.module_name} • {selectedLog.action_type} ({selectedLog.record_id})
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={() => setSelectedLog(null)}
                >
                  <X className="h-3.5 w-3.5" />
                </Button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <p className="mb-1 font-medium text-muted-foreground">Previous Value</p>
                  <pre className="max-h-32 overflow-auto rounded border bg-background p-2">
                    {selectedLog.previous_value
                      ? JSON.stringify(selectedLog.previous_value, null, 2)
                      : "null"}
                  </pre>
                </div>
                <div>
                  <p className="mb-1 font-medium text-muted-foreground">Updated Value</p>
                  <pre className="max-h-32 overflow-auto rounded border bg-background p-2">
                    {selectedLog.updated_value
                      ? JSON.stringify(selectedLog.updated_value, null, 2)
                      : "null"}
                  </pre>
                </div>
              </div>
            </div>
          )}

          <div className="min-h-0 flex-1 overflow-auto rounded-md border">
            <Table>
              <TableHeader className="sticky top-0 z-10 bg-card">
                <TableRow>
                  <TableHead>Date &amp; Time</TableHead>
                  <TableHead>Module</TableHead>
                  <TableHead>Record ID</TableHead>
                  <TableHead>Action Type</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead className="text-right">Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                      <div className="inline-flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Loading audit logs...
                      </div>
                    </TableCell>
                  </TableRow>
                ) : logs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                      No audit logs found.
                    </TableCell>
                  </TableRow>
                ) : (
                  logs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell className="whitespace-nowrap text-xs">
                        {format(new Date(log.activity_time), "dd MMM yyyy, hh:mm:ss a")}
                      </TableCell>
                      <TableCell className="font-medium">{log.module_name}</TableCell>
                      <TableCell className="font-mono text-xs">{log.record_id || "-"}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{log.action_type}</Badge>
                      </TableCell>
                      <TableCell className="max-w-xs truncate">{log.description}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => setSelectedLog(log)}
                          aria-label="View audit log details"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
