"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRight, ChartColumn, Loader2 } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

type SummaryData = {
  totalPurchases: number
  totalPurchaseBags: number
  totalDispatchesQty: number
  totalDispatchBags: number
  totalRoastingBags: number
  totalPaymentsReceived: number
  totalPaymentsPaid: number
  pendingBalances: number
  totalExpenses: number
  totalSalariesPaid: number
  netProfitLoss: number
}

export default function CentralDashboardPage() {
  const [summary, setSummary] = React.useState<SummaryData | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    let active = true
    async function loadSummary() {
      setLoading(true)
      try {
        const res = await fetch("/api/reports", { cache: "no-store" })
        const data = await res.json()
        if (!active) return
        if (!res.ok) {
          setError(data.error || "Failed to load dashboard summary")
        } else {
          setSummary(data.summary)
        }
      } catch (err) {
        if (!active) return
        setError(err instanceof Error ? err.message : "Failed to load dashboard summary")
      } finally {
        if (active) setLoading(false)
      }
    }
    void loadSummary()
    return () => {
      active = false
    }
  }, [])

  const fmt = (val?: number) =>
    (val ?? 0).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Sabudana ERP Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Live business overview from your Supabase database.
          </p>
        </div>
        <Link href="/reports" className={buttonVariants()}>
          <ChartColumn className="mr-2 h-4 w-4" />
          Open Reports &amp; Analytics
        </Link>
      </div>

      {error && (
        <div className="rounded-md border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex h-48 items-center justify-center text-sm text-muted-foreground">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Loading live ERP summary...
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Total Purchases (Billed)</CardDescription>
                <CardTitle className="text-2xl tabular-nums">
                  {fmt(summary?.totalPurchases)}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                {fmt(summary?.totalPurchaseBags)} bags (75 kg)
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Total Dispatches</CardDescription>
                <CardTitle className="text-2xl tabular-nums">
                  {fmt(summary?.totalDispatchesQty)} kg
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                {summary?.totalDispatchBags ?? 0} bags dispatched
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Total Payments</CardDescription>
                <CardTitle className="text-2xl tabular-nums text-emerald-500">
                  {fmt(summary?.totalPaymentsReceived)}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                Received • Paid: {fmt(summary?.totalPaymentsPaid)}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Pending Balances</CardDescription>
                <CardTitle className="text-2xl tabular-nums text-amber-500">
                  {fmt(summary?.pendingBalances)}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                Total Billed − Total Paid
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Total Expenses</CardDescription>
                <CardTitle className="text-2xl tabular-nums">
                  {fmt(summary?.totalExpenses)}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                Salaries Paid: {fmt(summary?.totalSalariesPaid)}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Net Profit &amp; Loss</CardDescription>
                <CardTitle
                  className={`text-2xl tabular-nums ${
                    (summary?.netProfitLoss ?? 0) >= 0
                      ? "text-emerald-500"
                      : "text-destructive"
                  }`}
                >
                  {fmt(summary?.netProfitLoss)}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                Roasting &amp; Drying: {summary?.totalRoastingBags ?? 0} bags (45 kg)
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Quick Navigation</CardTitle>
              <CardDescription>Jump directly to any ERP module.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { href: "/weights", label: "Weight Management" },
                { href: "/billing", label: "Billing" },
                { href: "/roasting-drying", label: "Roasting & Drying" },
                { href: "/thippi-dispatch", label: "Thippi Dispatch" },
                { href: "/dispatches", label: "Dispatch Management" },
                { href: "/payments", label: "Payment Management" },
                { href: "/expenses", label: "Expenses Management" },
                { href: "/employees", label: "Employees & Salary" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center justify-between rounded-md border px-4 py-3 text-sm font-medium transition-colors hover:bg-accent"
                >
                  <span>{item.label}</span>
                  <ArrowRight className="h-4 w-4 text-muted-foreground" />
                </Link>
              ))}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
