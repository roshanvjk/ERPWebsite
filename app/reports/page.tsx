"use client"

import * as React from "react"
import { format } from "date-fns"
import {
  Banknote,
  Boxes,
  ChartColumn,
  Download,
  Flame,
  Loader2,
  PackageCheck,
  Printer,
  Receipt,
  Scale,
  TrendingUp,
  Truck,
  UserCheck,
  Users,
  Wallet,
} from "lucide-react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ComboboxSelect } from "@/components/ui/combobox-select"
import { DatePicker } from "@/components/ui/date-picker"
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

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ReportsPayload = Record<string, any>

const SECTION_LINKS = [
  { id: "purchases", label: "1. Purchases" },
  { id: "billing", label: "2. Billing" },
  { id: "roasting", label: "3. Roasting" },
  { id: "packaging", label: "4. Packaging" },
  { id: "thippi", label: "5. Thippi" },
  { id: "dispatches", label: "6. Dispatches" },
  { id: "parties", label: "7. Parties" },
  { id: "payments", label: "8. Payments" },
  { id: "expenses", label: "9. Expenses" },
  { id: "salaries", label: "10. Salaries" },
  { id: "pnl", label: "11. P&L" },
]

export default function ReportsPage() {
  const [data, setData] = React.useState<ReportsPayload | null>(null)
  const [parties, setParties] = React.useState<Party[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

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

  const fetchReports = React.useCallback(
    async (f = fromDate, t = toDate, c = category, p = partyId) => {
      setLoading(true)
      setError(null)
      try {
        const params = new URLSearchParams()
        if (f) params.set("from", f)
        if (t) params.set("to", t)
        if (c) params.set("category", c)
        if (p) params.set("party_id", p)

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
    },
    [fromDate, toDate, category, partyId]
  )

  React.useEffect(() => {
    void fetchReports()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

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

  const fmtCurrency = (val?: number) =>
    `₹ ${(val ?? 0).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`

  const chartData = data?.summary
    ? [
        { name: "Purchases", amount: data.summary.totalPurchases },
        { name: "Received", amount: data.summary.totalPaymentsReceived },
        { name: "Paid", amount: data.summary.totalPaymentsPaid },
        { name: "Expenses", amount: data.summary.totalExpenses },
        { name: "Salaries", amount: data.summary.totalSalariesPaid },
      ]
    : []

  return (
    <div className="space-y-6 pb-12">
      <style jsx global>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 10mm;
          }
          thead {
            display: table-header-group;
          }
        }
      `}</style>

      {/* 1. Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#172B4D]">
            Reports &amp; Analytics
          </h1>
          <p className="text-sm text-[#64748B]">
            Unified single-page operational and financial analytics from live Supabase records.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" onClick={handleExportCsv} disabled={!data}>
            <Download className="mr-2 h-4 w-4" />
            Export Excel
          </Button>
          <Button type="button" onClick={() => window.print()}>
            <Printer className="mr-2 h-4 w-4" />
            Print / PDF
          </Button>
        </div>
      </div>

      {/* 2. Global Filters */}
      <Card className="print:hidden">
        <CardContent className="grid gap-3 pt-6 sm:grid-cols-2 lg:grid-cols-6">
          <DatePicker
            value={fromDate}
            onChange={setFromDate}
            placeholder="From Date"
            aria-label="From date"
          />
          <DatePicker
            value={toDate}
            onChange={setToDate}
            placeholder="To Date"
            aria-label="To date"
          />
          <ComboboxSelect
            value={partyId}
            onValueChange={setPartyId}
            placeholder="All Parties"
            aria-label="Filter by party"
            options={[
              { value: "", label: "All Parties" },
              ...parties.map((p) => ({ value: p.id, label: p.party_name })),
            ]}
          />
          <ComboboxSelect
            value={category}
            onValueChange={setCategory}
            placeholder="All Categories"
            aria-label="Filter by expense category"
            options={[
              { value: "", label: "All Categories" },
              ...EXPENSE_CATEGORIES.map((c) => ({ value: c, label: c })),
            ]}
          />
          <Button
            type="button"
            onClick={() => void fetchReports(fromDate, toDate, category, partyId)}
            disabled={loading}
          >
            Apply Filters
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setFromDate("")
              setToDate("")
              setPartyId("")
              setCategory("")
              void fetchReports("", "", "", "")
            }}
          >
            Clear Filters
          </Button>
        </CardContent>
      </Card>

      {/* Sticky Section Navigation */}
      <div className="sticky top-0 z-20 flex flex-wrap gap-1.5 rounded-lg border bg-white/95 p-2 shadow-xs backdrop-blur print:hidden">
        {SECTION_LINKS.map((sec) => (
          <a
            key={sec.id}
            href={`#${sec.id}`}
            className="rounded-md px-2.5 py-1 text-xs font-medium text-[#172B4D] transition-colors hover:bg-[#16A085] hover:text-white"
          >
            {sec.label}
          </a>
        ))}
      </div>

      {error && (
        <div className="rounded-md border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex h-64 items-center justify-center text-sm text-[#64748B]">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Loading all 11 reports...
        </div>
      ) : (
        <div className="space-y-8">
          {/* 3. Financial Summary KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Total Purchases</CardDescription>
                <CardTitle className="text-2xl tabular-nums text-[#172B4D]">
                  {fmtCurrency(data?.summary?.totalPurchases)}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Payments Received</CardDescription>
                <CardTitle className="text-2xl tabular-nums text-[#16A085]">
                  {fmtCurrency(data?.summary?.totalPaymentsReceived)}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Payments Paid</CardDescription>
                <CardTitle className="text-2xl tabular-nums text-[#172B4D]">
                  {fmtCurrency(data?.summary?.totalPaymentsPaid)}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Total Expenses</CardDescription>
                <CardTitle className="text-2xl tabular-nums text-[#172B4D]">
                  {fmtCurrency(data?.summary?.totalExpenses)}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Salaries Paid</CardDescription>
                <CardTitle className="text-2xl tabular-nums text-[#172B4D]">
                  {fmtCurrency(data?.summary?.totalSalariesPaid)}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Net Profit / Loss</CardDescription>
                <CardTitle
                  className={`text-2xl tabular-nums ${
                    (data?.summary?.netProfitLoss ?? 0) >= 0
                      ? "text-[#16A34A]"
                      : "text-[#DC2626]"
                  }`}
                >
                  {fmtCurrency(data?.summary?.netProfitLoss)}
                </CardTitle>
              </CardHeader>
            </Card>
          </div>

          {/* 4. Financial Overview Chart */}
          <Card className="break-inside-avoid">
            <CardHeader>
              <div className="flex items-center gap-2">
                <ChartColumn className="h-5 w-5 text-[#16A085]" />
                <CardTitle>Financial Overview</CardTitle>
              </div>
              <CardDescription>
                Comparison of Purchases, Payments Received, Payments Paid, Expenses, and Salaries.
              </CardDescription>
            </CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="name" fontSize={12} stroke="#64748B" />
                  <YAxis fontSize={12} stroke="#64748B" />
                  <Tooltip />
                  <Bar dataKey="amount" fill="#16A085" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Report 1: Purchase Reports (Daily, Weekly, Monthly) */}
          <Card id="purchases" className="scroll-mt-16">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Scale className="h-5 w-5 text-[#16A085]" />
                  <CardTitle>1. Purchase Reports (Daily, Weekly &amp; Monthly)</CardTitle>
                </div>
                <CardDescription>
                  Raw material purchase summaries grouped by day, week, and month.
                </CardDescription>
              </div>
              <Badge variant="secondary">{fmtCurrency(data?.summary?.totalPurchases)}</Badge>
            </CardHeader>
            <CardContent className="grid gap-6 lg:grid-cols-3">
              {[
                { title: "Daily Purchases", rows: data?.dailyPurchases ?? [] },
                { title: "Weekly Purchases", rows: data?.weeklyPurchases ?? [] },
                { title: "Monthly Purchases", rows: data?.monthlyPurchases ?? [] },
              ].map((group) => (
                <div key={group.title} className="space-y-2">
                  <h3 className="text-sm font-semibold text-[#172B4D]">{group.title}</h3>
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Period</TableHead>
                          <TableHead className="text-right">Bills</TableHead>
                          <TableHead className="text-right">Amount</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {group.rows.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={3} className="text-center text-xs text-[#64748B]">
                              No records
                            </TableCell>
                          </TableRow>
                        ) : (
                          group.rows.map((r: { period: string; count: number; amount: number }) => (
                            <TableRow key={r.period}>
                              <TableCell className="text-xs font-medium">{r.period}</TableCell>
                              <TableCell className="text-right text-xs tabular-nums">{r.count}</TableCell>
                              <TableCell className="text-right text-xs font-semibold tabular-nums">
                                {fmtCurrency(r.amount)}
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Report 2: Billing Reports */}
          <Card id="billing" className="scroll-mt-16">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Receipt className="h-5 w-5 text-[#16A085]" />
                  <CardTitle>2. Billing Reports</CardTitle>
                </div>
                <CardDescription>Complete list of generated purchase bills.</CardDescription>
              </div>
              <Badge variant="secondary">{(data?.bills ?? []).length} bills</Badge>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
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
                          {fmtCurrency(Number(b.total_amount))}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {/* Report 3: Roasting & Drying */}
          <Card id="roasting" className="scroll-mt-16">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Flame className="h-5 w-5 text-[#16A085]" />
                  <CardTitle>3. Roasting &amp; Drying Quantity Reports</CardTitle>
                </div>
                <CardDescription>Daily processed bags (45 kg per bag).</CardDescription>
              </div>
              <Badge variant="secondary">{data?.summary?.totalRoastingBags ?? 0} bags</Badge>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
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
              </div>
            </CardContent>
          </Card>

          {/* Report 4: Packaging Reports */}
          <Card id="packaging" className="scroll-mt-16">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Boxes className="h-5 w-5 text-[#16A085]" />
                <CardTitle>4. Packaging Reports</CardTitle>
              </div>
              <CardDescription>Bag counts across purchase, roasting/drying, and dispatch.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-md border p-4">
                <p className="text-xs text-[#64748B]">Purchase Bags (75 kg)</p>
                <p className="text-2xl font-bold tabular-nums text-[#172B4D]">
                  {data?.summary?.totalPurchaseBags ?? 0}
                </p>
              </div>
              <div className="rounded-md border p-4">
                <p className="text-xs text-[#64748B]">Roasting &amp; Drying Bags (45 kg)</p>
                <p className="text-2xl font-bold tabular-nums text-[#172B4D]">
                  {data?.summary?.totalRoastingBags ?? 0}
                </p>
              </div>
              <div className="rounded-md border p-4">
                <p className="text-xs text-[#64748B]">Dispatched Product Bags</p>
                <p className="text-2xl font-bold tabular-nums text-[#16A085]">
                  {data?.summary?.totalDispatchBags ?? 0}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Report 5: Thippi Dispatch */}
          <Card id="thippi" className="scroll-mt-16">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Truck className="h-5 w-5 text-[#16A085]" />
                  <CardTitle>5. Thippi Dispatch Reports</CardTitle>
                </div>
                <CardDescription>Thippi dispatches by date, Andar, and lorry.</CardDescription>
              </div>
              <Badge variant="secondary">{(data?.thippi ?? []).length} dispatches</Badge>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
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
              </div>
            </CardContent>
          </Card>

          {/* Report 6: Finished Product Dispatch */}
          <Card id="dispatches" className="scroll-mt-16">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <PackageCheck className="h-5 w-5 text-[#16A085]" />
                  <CardTitle>6. Finished Product Dispatch Reports</CardTitle>
                </div>
                <CardDescription>Finished product dispatches to customers/parties.</CardDescription>
              </div>
              <Badge variant="secondary">{data?.summary?.totalDispatchesQty ?? 0} kg</Badge>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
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
              </div>
            </CardContent>
          </Card>

          {/* Report 7: Party-wise Transaction Reports */}
          <Card id="parties" className="scroll-mt-16">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-[#16A085]" />
                  <CardTitle>7. Party-wise Transaction Reports</CardTitle>
                </div>
                <CardDescription>Billed, paid, received, dispatched quantity, and outstanding balance.</CardDescription>
              </div>
              <Badge variant="secondary">{(data?.partyTransactions ?? []).length} parties</Badge>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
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
                        <TableCell className="text-right tabular-nums">{fmtCurrency(p.billed)}</TableCell>
                        <TableCell className="text-right tabular-nums">{fmtCurrency(p.paid)}</TableCell>
                        <TableCell className="text-right tabular-nums">{fmtCurrency(p.received)}</TableCell>
                        <TableCell className="text-right tabular-nums">{p.dispatchedQty}</TableCell>
                        <TableCell className="text-right font-semibold tabular-nums">
                          {fmtCurrency(p.outstanding)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {/* Report 8: Payment Reports */}
          <Card id="payments" className="scroll-mt-16">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Wallet className="h-5 w-5 text-[#16A085]" />
                  <CardTitle>8. Payment Reports</CardTitle>
                </div>
                <CardDescription>All received and paid transactions.</CardDescription>
              </div>
              <Badge variant="secondary">{(data?.payments ?? []).length} payments</Badge>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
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
                          {fmtCurrency(Number(p.amount))}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {/* Report 9: Expense Reports */}
          <Card id="expenses" className="scroll-mt-16">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Banknote className="h-5 w-5 text-[#16A085]" />
                  <CardTitle>9. Expense Reports</CardTitle>
                </div>
                <CardDescription>Factory and operational expenses.</CardDescription>
              </div>
              <Badge variant="secondary">{fmtCurrency(data?.summary?.totalExpenses)}</Badge>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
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
                          {fmtCurrency(Number(e.amount))}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {/* Report 10: Employee Salary Reports */}
          <Card id="salaries" className="scroll-mt-16">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <UserCheck className="h-5 w-5 text-[#16A085]" />
                  <CardTitle>10. Employee Salary Reports</CardTitle>
                </div>
                <CardDescription>Employee salary and advance payment history.</CardDescription>
              </div>
              <Badge variant="secondary">{fmtCurrency(data?.summary?.totalSalariesPaid)}</Badge>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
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
                          {fmtCurrency(Number(s.net_salary))}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {/* Report 11: Profit & Loss Summary */}
          <Card id="pnl" className="scroll-mt-16 break-inside-avoid">
            <CardHeader>
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-[#16A085]" />
                <CardTitle>11. Profit &amp; Loss Summary</CardTitle>
              </div>
              <CardDescription>Summary of inflows, outflows, and net profit/loss.</CardDescription>
            </CardHeader>
            <CardContent className="max-w-lg space-y-3 text-sm">
              <div className="flex justify-between">
                <span>Total Payments Received (Inflow)</span>
                <span className="font-medium tabular-nums text-[#16A34A]">
                  + {fmtCurrency(data?.summary?.totalPaymentsReceived)}
                </span>
              </div>
              <div className="flex justify-between text-[#64748B]">
                <span>Total Raw Material Purchases (Billed)</span>
                <span className="tabular-nums">- {fmtCurrency(data?.summary?.totalPurchases)}</span>
              </div>
              <div className="flex justify-between text-[#64748B]">
                <span>Total Factory &amp; Operational Expenses</span>
                <span className="tabular-nums">- {fmtCurrency(data?.summary?.totalExpenses)}</span>
              </div>
              <div className="flex justify-between text-[#64748B]">
                <span>Total Employee Salaries Paid</span>
                <span className="tabular-nums">- {fmtCurrency(data?.summary?.totalSalariesPaid)}</span>
              </div>
              <div className="flex justify-between border-t pt-3 text-base font-bold">
                <span>Net Profit / Loss</span>
                <span
                  className={`tabular-nums ${
                    (data?.summary?.netProfitLoss ?? 0) >= 0
                      ? "text-[#16A34A]"
                      : "text-[#DC2626]"
                  }`}
                >
                  {fmtCurrency(data?.summary?.netProfitLoss)}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
