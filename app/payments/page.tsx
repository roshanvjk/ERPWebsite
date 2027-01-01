"use client"

import * as React from "react"
import Link from "next/link"
import { format } from "date-fns"
import { Eye, Loader2, Pencil, Plus, Search } from "lucide-react"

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
import type { Party } from "@/lib/parties/schema"
import type { PaymentRecord } from "@/lib/payments/schema"

type PartyBalanceRow = {
  partyId: string
  partyName: string
  totalBilled: number
  totalPaid: number
  totalReceived: number
  outstanding: number
}

type DateReportRow = {
  date: string
  received: number
  paid: number
  count: number
}

export default function PaymentsPage() {
  const [payments, setPayments] = React.useState<PaymentRecord[]>([])
  const [partyBalances, setPartyBalances] = React.useState<PartyBalanceRow[]>([])
  const [dateReport, setDateReport] = React.useState<DateReportRow[]>([])
  const [totalReceived, setTotalReceived] = React.useState(0)
  const [totalPaid, setTotalPaid] = React.useState(0)
  const [parties, setParties] = React.useState<Party[]>([])

  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [viewMode, setViewMode] = React.useState<"history" | "balances" | "report">("history")

  const [search, setSearch] = React.useState("")
  const [fromDate, setFromDate] = React.useState("")
  const [toDate, setToDate] = React.useState("")
  const [partyFilter, setPartyFilter] = React.useState("")
  const [typeFilter, setTypeFilter] = React.useState("")

  React.useEffect(() => {
    let active = true
    async function loadParties() {
      try {
        const res = await fetch("/api/parties", { cache: "no-store" })
        const data = await res.json()
        if (active && res.ok) {
          setParties(data.parties ?? [])
        }
      } catch {
        // Ignore
      }
    }
    void loadParties()
    return () => {
      active = false
    }
  }, [])

  const fetchPayments = React.useCallback(
    async (query: string, from: string, to: string, partyId: string, type: string) => {
      setLoading(true)
      setError(null)
      try {
        const params = new URLSearchParams()
        if (query.trim()) params.set("q", query.trim())
        if (from) params.set("from", from)
        if (to) params.set("to", to)
        if (partyId) params.set("party_id", partyId)
        if (type) params.set("payment_type", type)

        const url = `/api/payments${params.toString() ? `?${params.toString()}` : ""}`
        const res = await fetch(url, { cache: "no-store" })
        const data = await res.json()
        if (!res.ok) {
          setError(data.error || "Failed to load payments")
        } else {
          setPayments(data.payments ?? [])
          setPartyBalances(data.partyBalances ?? [])
          setDateReport(data.dateReport ?? [])
          setTotalReceived(data.totalReceived ?? 0)
          setTotalPaid(data.totalPaid ?? 0)
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load payments")
      } finally {
        setLoading(false)
      }
    },
    []
  )

  React.useEffect(() => {
    const timer = setTimeout(() => {
      void fetchPayments(search, fromDate, toDate, partyFilter, typeFilter)
    }, 250)
    return () => clearTimeout(timer)
  }, [search, fromDate, toDate, partyFilter, typeFilter, fetchPayments])

  return (
    <div className="flex h-[calc(100vh-3rem)] flex-col gap-5">
      <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Payment Management</h1>
          <p className="text-sm text-muted-foreground">
            Track received and paid amounts, party-wise outstanding balances, and date-wise reports.
          </p>
        </div>
        <Link
          href="/payments/new"
          className={buttonVariants({ className: "shrink-0 self-start sm:self-auto" })}
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Payment
        </Link>
      </div>

      <div className="grid shrink-0 gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Received</CardDescription>
            <CardTitle className="text-2xl tabular-nums text-emerald-500">
              {totalReceived.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Paid</CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {totalPaid.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Transactions</CardDescription>
            <CardTitle className="text-2xl tabular-nums">{payments.length}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card className="flex min-h-0 flex-1 flex-col">
        <CardHeader className="flex shrink-0 flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="inline-flex rounded-md border p-0.5 self-start">
            <Button
              type="button"
              size="sm"
              variant={viewMode === "history" ? "default" : "ghost"}
              onClick={() => setViewMode("history")}
              className="h-7 px-3 text-xs"
            >
              Payment History
            </Button>
            <Button
              type="button"
              size="sm"
              variant={viewMode === "balances" ? "default" : "ghost"}
              onClick={() => setViewMode("balances")}
              className="h-7 px-3 text-xs"
            >
              Party Balances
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
            <select
              value={partyFilter}
              onChange={(e) => setPartyFilter(e.target.value)}
              aria-label="Filter by party"
              className="flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <option value="" className="bg-background">
                All Parties
              </option>
              {parties.map((p) => (
                <option key={p.id} value={p.id} className="bg-background">
                  {p.party_name}
                </option>
              ))}
            </select>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label="Filter by payment type"
              className="flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <option value="" className="bg-background">
                All Types
              </option>
              <option value="Received" className="bg-background">
                Received
              </option>
              <option value="Paid" className="bg-background">
                Paid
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

            {(fromDate || toDate || partyFilter || typeFilter) && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setFromDate("")
                  setToDate("")
                  setPartyFilter("")
                  setTypeFilter("")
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
                placeholder="Search ID, ref, notes..."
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
                    <TableHead>Payment ID</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Party</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>Tx Ref</TableHead>
                    <TableHead>Reference</TableHead>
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
                          Loading payments...
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : payments.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="h-24 text-center text-muted-foreground">
                        No payments found. Click &quot;Add Payment&quot; to record one.
                      </TableCell>
                    </TableRow>
                  ) : (
                    payments.map((p) => (
                      <TableRow key={p.id}>
                        <TableCell className="font-medium">{p.payment_no}</TableCell>
                        <TableCell className="whitespace-nowrap">
                          {format(new Date(p.payment_date), "dd MMM yyyy")}
                        </TableCell>
                        <TableCell>{p.parties?.party_name ?? "-"}</TableCell>
                        <TableCell>
                          <Badge variant={p.payment_type === "Received" ? "default" : "secondary"}>
                            {p.payment_type}
                          </Badge>
                        </TableCell>
                        <TableCell>{p.payment_method}</TableCell>
                        <TableCell>{p.transaction_ref || "-"}</TableCell>
                        <TableCell>
                          {p.reference_no ? `${p.reference_type}: ${p.reference_no}` : "-"}
                        </TableCell>
                        <TableCell className="text-right font-medium tabular-nums">
                          {Number(p.amount).toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="inline-flex items-center justify-end gap-1">
                            <Link
                              href={`/payments/${p.id}`}
                              aria-label={`View ${p.payment_no}`}
                              className={buttonVariants({ variant: "ghost", size: "icon" })}
                            >
                              <Eye className="h-4 w-4" />
                            </Link>
                            <Link
                              href={`/payments/${p.id}/edit`}
                              aria-label={`Edit ${p.payment_no}`}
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
            ) : viewMode === "balances" ? (
              <Table>
                <TableHeader className="sticky top-0 z-10 bg-card">
                  <TableRow>
                    <TableHead>Party Name</TableHead>
                    <TableHead className="text-right">Total Billed</TableHead>
                    <TableHead className="text-right">Total Paid</TableHead>
                    <TableHead className="text-right">Total Received</TableHead>
                    <TableHead className="text-right">Outstanding Balance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                        <div className="inline-flex items-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Loading balances...
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : partyBalances.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                        No party balance records found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    partyBalances.map((row) => (
                      <TableRow key={row.partyId}>
                        <TableCell className="font-medium">{row.partyName}</TableCell>
                        <TableCell className="text-right tabular-nums">
                          {row.totalBilled.toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {row.totalPaid.toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {row.totalReceived.toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </TableCell>
                        <TableCell className="text-right font-semibold tabular-nums">
                          {row.outstanding.toLocaleString(undefined, {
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
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Transactions</TableHead>
                    <TableHead className="text-right">Received</TableHead>
                    <TableHead className="text-right">Paid</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                        <div className="inline-flex items-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Loading report...
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : dateReport.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                        No payment data for the selected filters.
                      </TableCell>
                    </TableRow>
                  ) : (
                    dateReport.map((row) => (
                      <TableRow key={row.date}>
                        <TableCell className="font-medium whitespace-nowrap">
                          {format(new Date(row.date), "dd MMM yyyy")}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">{row.count}</TableCell>
                        <TableCell className="text-right tabular-nums text-emerald-500">
                          {row.received.toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {row.paid.toLocaleString(undefined, {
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
