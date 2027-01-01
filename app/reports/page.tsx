"use client"

import * as React from "react"
import { format } from "date-fns"
import { Download, Loader2, Printer } from "lucide-react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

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
import { EXPENSE_CATEGORIES } from "@/lib/expenses/schema"
import type { Party } from "@/lib/parties/schema"

type ReportTab =
  | "purchases"
  | "bills"
  | "roasting"
  | "packaging"
  | "thippi"
  | "dispatches"
  | "parties"
  | "payments"
  | "expenses"
  | "salaries"
  | "pnl"

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ReportsPayload = Record<string, any>

export default function ReportsPage() {
  const [data, setData] = React.useState<ReportsPayload | null>(null)
  const [parties, setParties] = React.useState<Party[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  const [tab, setTab] = React.useState<ReportTab>("purchases")
  const [purchasePeriod, setPurchasePeriod] = React.useState<"daily" | "weekly" | "monthly">(
    "daily"
  )
  const [fromDate, setFromDate] = React.useState("")
  const [toDate, setToDate] = React.useState("")
  const [category, setCategory] = React.useState("")
  const [partyId, setPartyId] = React.useState("")

  React.useEffect(() => {
    let active = true
    async function loadParties() {
      try {
        const res = await fetch("/api/parties", { cache: "no-store" })
        const json = await res.json()
        if (active && res.ok) setParties(json.parties ?? [])
      } catch {
        // Ignore
      }
    }
    void loadParties()
    return () => {
      active = false
    }
  }, [])

  const fetchReports = React.useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams()
      if (fromDate) params.set("from", fromDate)
      if (toDate) params.set("to", toDate)
      if (category) params.set("category", category)
      if (partyId) params.set("party_id", partyId)

      const url = `/api/reports${params.toString() ? `?${params.toString()}` : ""}`
      const res = await fetch(url, { cache: "no-store" })
      const json = await res.json()
      if (!res.ok) {
        setError(json.error || "Failed to load reports")
      } else {
        setData(json)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load reports")
    } finally {
      setLoading(false)
    }
  }, [fromDate, toDate, category, partyId])

  React.useEffect(() => {
    void fetchReports()
  }, [fetchReports])

  function handleExportCsv() {
    if (!data) return
    const rows: string[][] = [
      ["Metric", "Value"],
      ["Total Purchases", String(data.summary?.totalPurchases ?? 0)],
      ["Total Dispatches (kg)", String(data.summary?.totalDispatchesQty ?? 0)],
      ["Total Payments Received", String(data.summary?.totalPaymentsReceived ?? 0)],
      ["Total Payments Paid", String(data.summary?.totalPaymentsPaid ?? 0)],
      ["Pending Balances", String(data.summary?.pendingBalances ?? 0)],
      ["Total Expenses", String(data.summary?.totalExpenses ?? 0)],
      ["Total Salaries Paid", String(data.summary?.totalSalariesPaid ?? 0)],
      ["Net Profit & Loss", String(data.summary?.netProfitLoss ?? 0)],
    ]
    const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `sago-erp-report-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const chartData = data?.summary
    ? [
        { name: "Purchases", amount: data.summary.totalPurchases },
        { name: "Received", amount: data.summary.totalPaymentsReceived },
        { name: "Paid", amount: data.summary.totalPaymentsPaid },
        { name: "Expenses", amount: data.summary.totalExpenses },
        { name: "Salaries", amount: data.summary.totalSalariesPaid },
      ]
    : []

  const purchaseRows =
    purchasePeriod === "daily"
      ? data?.dailyPurchases ?? []
      : purchasePeriod === "weekly"
        ? data?.weeklyPurchases ?? []
        : data?.monthlyPurchases ?? []

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Reports &amp; Analytics</h1>
          <p className="text-sm text-muted-foreground">
            Live operational and financial reports from your ERP database.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" onClick={handleExportCsv} disabled={!data}>
            <Download className="mr-2 h-4 w-4" />
            Export Excel (CSV)
          </Button>
          <Button type="button" variant="outline" onClick={() => window.print()}>
            <Printer className="mr-2 h-4 w-4" />
            Print / PDF
          </Button>
        </div>
      </div>

      <Card className="print:hidden">
        <CardContent className="flex flex-wrap items-center gap-3 pt-6">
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

          <select
            value={partyId}
            onChange={(e) => setPartyId(e.target.value)}
            aria-label="Filter by party"
            className="flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs"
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
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by expense category"
            className="flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs"
          >
            <option value="" className="bg-background">
              All Expense Categories
            </option>
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c} value={c} className="bg-background">
                {c}
              </option>
            ))}
          </select>

          {(fromDate || toDate || partyId || category) && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setFromDate("")
                setToDate("")
                setPartyId("")
                setCategory("")
              }}
            >
              Clear
            </Button>
          )}
        </CardContent>
      </Card>

      {error && (
        <div className="rounded-md border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex h-48 items-center justify-center text-sm text-muted-foreground">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Loading reports...
        </div>
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Financial Overview Chart</CardTitle>
              <CardDescription>Purchases, Payments, Expenses, and Salaries</CardDescription>
            </CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="name" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="amount" fill="currentColor" className="fill-primary" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="flex flex-wrap gap-1.5 print:hidden">
            {(
              [
                { id: "purchases", label: "Purchase Reports" },
                { id: "bills", label: "Billing Reports" },
                { id: "roasting", label: "Roasting & Drying" },
                { id: "packaging", label: "Packaging Reports" },
                { id: "thippi", label: "Thippi Dispatch" },
                { id: "dispatches", label: "Product Dispatch" },
                { id: "parties", label: "Party Transactions" },
                { id: "payments", label: "Payment Reports" },
                { id: "expenses", label: "Expense Reports" },
                { id: "salaries", label: "Salary Reports" },
                { id: "pnl", label: "Profit & Loss" },
              ] as const
            ).map((item) => (
              <Button
                key={item.id}
                type="button"
                size="sm"
                variant={tab === item.id ? "default" : "outline"}
                onClick={() => setTab(item.id)}
              >
                {item.label}
              </Button>
            ))}
          </div>

          <Card>
            <CardContent className="pt-6">
              {tab === "purchases" && (
                <div className="space-y-4">
                  <div className="flex gap-2">
                    {(["daily", "weekly", "monthly"] as const).map((p) => (
                      <Button
                        key={p}
                        type="button"
                        size="sm"
                        variant={purchasePeriod === p ? "default" : "outline"}
                        onClick={() => setPurchasePeriod(p)}
                        className="capitalize"
                      >
                        {p}
                      </Button>
                    ))}
                  </div>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Period</TableHead>
                        <TableHead className="text-right">Bills</TableHead>
                        <TableHead className="text-right">Total Amount</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {purchaseRows.map((r: { period: string; count: number; amount: number }) => (
                        <TableRow key={r.period}>
                          <TableCell className="font-medium">{r.period}</TableCell>
                          <TableCell className="text-right tabular-nums">{r.count}</TableCell>
                          <TableCell className="text-right font-semibold tabular-nums">
                            {r.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}

              {tab === "bills" && (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Bill No</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Party</TableHead>
                      <TableHead>Material</TableHead>
                      <TableHead className="text-right">Gross Wt</TableHead>
                      <TableHead className="text-right">Total Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(data?.bills ?? []).map((b: ReportsPayload) => (
                      <TableRow key={b.id}>
                        <TableCell className="font-medium">{b.bill_no}</TableCell>
                        <TableCell>{format(new Date(b.bill_date), "dd MMM yyyy")}</TableCell>
                        <TableCell>{b.parties?.party_name ?? "-"}</TableCell>
                        <TableCell>{b.material}</TableCell>
                        <TableCell className="text-right tabular-nums">{b.gross_weight}</TableCell>
                        <TableCell className="text-right font-semibold tabular-nums">
                          {Number(b.total_amount).toFixed(2)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}

              {tab === "roasting" && (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Processing Date</TableHead>
                      <TableHead className="text-right">Processed Bags (45 kg)</TableHead>
                      <TableHead>Notes</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(data?.roasting ?? []).map((r: ReportsPayload) => (
                      <TableRow key={r.id}>
                        <TableCell>{format(new Date(r.processing_date), "dd MMM yyyy")}</TableCell>
                        <TableCell className="text-right font-medium tabular-nums">
                          {r.processed_quantity}
                        </TableCell>
                        <TableCell>{r.notes || "-"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}

              {tab === "packaging" && (
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-md border p-4">
                    <p className="text-xs text-muted-foreground">Purchase Bags (75 kg)</p>
                    <p className="text-2xl font-bold tabular-nums">
                      {data?.summary?.totalPurchaseBags ?? 0}
                    </p>
                  </div>
                  <div className="rounded-md border p-4">
                    <p className="text-xs text-muted-foreground">Roasting &amp; Drying Bags (45 kg)</p>
                    <p className="text-2xl font-bold tabular-nums">
                      {data?.summary?.totalRoastingBags ?? 0}
                    </p>
                  </div>
                  <div className="rounded-md border p-4">
                    <p className="text-xs text-muted-foreground">Dispatched Product Bags</p>
                    <p className="text-2xl font-bold tabular-nums">
                      {data?.summary?.totalDispatchBags ?? 0}
                    </p>
                  </div>
                </div>
              )}

              {tab === "thippi" && (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Dispatch Date</TableHead>
                      <TableHead>Andar</TableHead>
                      <TableHead>Lorry Number</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(data?.thippi ?? []).map((t: ReportsPayload) => (
                      <TableRow key={t.id}>
                        <TableCell>{format(new Date(t.dispatch_date), "dd MMM yyyy")}</TableCell>
                        <TableCell>{t.andar}</TableCell>
                        <TableCell>{t.lorry_number}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}

              {tab === "dispatches" && (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Party</TableHead>
                      <TableHead>Product</TableHead>
                      <TableHead className="text-right">Bags</TableHead>
                      <TableHead className="text-right">Total Qty (kg)</TableHead>
                      <TableHead>Destination</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(data?.dispatches ?? []).map((d: ReportsPayload) => (
                      <TableRow key={d.id}>
                        <TableCell>{format(new Date(d.dispatch_date), "dd MMM yyyy")}</TableCell>
                        <TableCell>{d.parties?.party_name ?? "-"}</TableCell>
                        <TableCell>{d.product_name}</TableCell>
                        <TableCell className="text-right tabular-nums">{d.number_of_bags}</TableCell>
                        <TableCell className="text-right font-semibold tabular-nums">
                          {d.total_quantity}
                        </TableCell>
                        <TableCell>{d.destination}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}

              {tab === "parties" && (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Party Name</TableHead>
                      <TableHead className="text-right">Billed</TableHead>
                      <TableHead className="text-right">Paid</TableHead>
                      <TableHead className="text-right">Received</TableHead>
                      <TableHead className="text-right">Dispatched (kg)</TableHead>
                      <TableHead className="text-right">Outstanding</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(data?.partyTransactions ?? []).map((p: ReportsPayload) => (
                      <TableRow key={p.partyId}>
                        <TableCell className="font-medium">{p.partyName}</TableCell>
                        <TableCell className="text-right tabular-nums">{p.billed.toFixed(2)}</TableCell>
                        <TableCell className="text-right tabular-nums">{p.paid.toFixed(2)}</TableCell>
                        <TableCell className="text-right tabular-nums">{p.received.toFixed(2)}</TableCell>
                        <TableCell className="text-right tabular-nums">{p.dispatchedQty}</TableCell>
                        <TableCell className="text-right font-semibold tabular-nums">
                          {p.outstanding.toFixed(2)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}

              {tab === "payments" && (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Payment ID</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Party</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Method</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(data?.payments ?? []).map((p: ReportsPayload) => (
                      <TableRow key={p.id}>
                        <TableCell className="font-medium">{p.payment_no}</TableCell>
                        <TableCell>{format(new Date(p.payment_date), "dd MMM yyyy")}</TableCell>
                        <TableCell>{p.parties?.party_name ?? "-"}</TableCell>
                        <TableCell>{p.payment_type}</TableCell>
                        <TableCell>{p.payment_method}</TableCell>
                        <TableCell className="text-right font-semibold tabular-nums">
                          {Number(p.amount).toFixed(2)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}

              {tab === "expenses" && (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Expense ID</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Paid To</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(data?.expenses ?? []).map((e: ReportsPayload) => (
                      <TableRow key={e.id}>
                        <TableCell className="font-medium">{e.expense_no}</TableCell>
                        <TableCell>{format(new Date(e.expense_date), "dd MMM yyyy")}</TableCell>
                        <TableCell>{e.category}</TableCell>
                        <TableCell>{e.paid_to}</TableCell>
                        <TableCell className="text-right font-semibold tabular-nums">
                          {Number(e.amount).toFixed(2)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}

              {tab === "salaries" && (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Employee</TableHead>
                      <TableHead>Period</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Net Salary</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(data?.salaries ?? []).map((s: ReportsPayload) => (
                      <TableRow key={s.id}>
                        <TableCell>{format(new Date(s.payment_date), "dd MMM yyyy")}</TableCell>
                        <TableCell className="font-medium">
                          {s.employees?.employee_name ?? "-"}
                        </TableCell>
                        <TableCell>{s.salary_period}</TableCell>
                        <TableCell>{s.payment_status}</TableCell>
                        <TableCell className="text-right font-semibold tabular-nums">
                          {Number(s.net_salary).toFixed(2)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}

              {tab === "pnl" && (
                <div className="max-w-lg space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span>Total Payments Received (Inflow)</span>
                    <span className="font-medium tabular-nums text-emerald-500">
                      + {(data?.summary?.totalPaymentsReceived ?? 0).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Total Raw Material Purchases (Billed)</span>
                    <span className="tabular-nums">
                      - {(data?.summary?.totalPurchases ?? 0).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Total Factory &amp; Operational Expenses</span>
                    <span className="tabular-nums">
                      - {(data?.summary?.totalExpenses ?? 0).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Total Employee Salaries Paid</span>
                    <span className="tabular-nums">
                      - {(data?.summary?.totalSalariesPaid ?? 0).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t pt-3 text-base font-bold">
                    <span>Net Profit / Loss</span>
                    <span
                      className={`tabular-nums ${
                        (data?.summary?.netProfitLoss ?? 0) >= 0
                          ? "text-emerald-500"
                          : "text-destructive"
                      }`}
                    >
                      {(data?.summary?.netProfitLoss ?? 0).toFixed(2)}
                    </span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
