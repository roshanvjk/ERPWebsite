"use client"

import * as React from "react"
import Link from "next/link"
import { format } from "date-fns"
import { Eye, Loader2, Pencil, Scale, Search } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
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
import type { BillRecord } from "@/lib/billing/schema"

export default function BillingHistoryPage() {
  const [bills, setBills] = React.useState<BillRecord[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [search, setSearch] = React.useState("")

  const fetchBills = React.useCallback(async (query: string) => {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams()
      if (query.trim()) params.set("q", query.trim())
      const url = `/api/bills${params.toString() ? `?${params.toString()}` : ""}`
      const res = await fetch(url, { cache: "no-store" })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Failed to load bills")
        setBills([])
      } else {
        setBills(data.bills ?? [])
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load bills")
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    const timer = setTimeout(() => {
      void fetchBills(search)
    }, 250)
    return () => clearTimeout(timer)
  }, [search, fetchBills])

  return (
    <div className="flex h-[calc(100vh-3rem)] flex-col gap-5">
      <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Billing History</h1>
          <p className="text-sm text-muted-foreground">
            Raw material purchase bills linked to Weight Management and Party Management.
          </p>
        </div>
        <Link
          href="/weights"
          className={buttonVariants({ className: "shrink-0 self-start sm:self-auto" })}
        >
          <Scale className="mr-2 h-4 w-4" />
          New Bill from Weight Management
        </Link>
      </div>

      <Card className="flex min-h-0 flex-1 flex-col">
        <CardHeader className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Bills</CardTitle>
            <CardDescription>
              {loading
                ? "Loading bills..."
                : `${bills.length} ${bills.length === 1 ? "bill" : "bills"} found`}
            </CardDescription>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search bill no, lorry, material..."
              className="pl-9"
            />
          </div>
        </CardHeader>

        <CardContent className="flex min-h-0 flex-1 flex-col">
          {error && (
            <div className="mb-4 shrink-0 rounded-md border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {error}
            </div>
          )}

          <div className="min-h-0 flex-1 overflow-auto rounded-md border">
            <Table>
              <TableHeader className="sticky top-0 z-10 bg-card">
                <TableRow>
                  <TableHead>Bill No</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Party</TableHead>
                  <TableHead>Lorry No</TableHead>
                  <TableHead>Material</TableHead>
                  <TableHead className="text-right">Gross Wt</TableHead>
                  <TableHead className="text-right">Avg Point</TableHead>
                  <TableHead className="text-right">Bags</TableHead>
                  <TableHead className="text-right">Total Amount</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={10} className="h-24 text-center text-muted-foreground">
                      <div className="inline-flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Loading bills...
                      </div>
                    </TableCell>
                  </TableRow>
                ) : bills.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={10} className="h-24 text-center text-muted-foreground">
                      No bills found. Create a bill from Weight Management.
                    </TableCell>
                  </TableRow>
                ) : (
                  bills.map((bill) => (
                    <TableRow key={bill.id}>
                      <TableCell className="font-medium">{bill.bill_no}</TableCell>
                      <TableCell className="whitespace-nowrap">
                        {format(new Date(bill.bill_date), "dd MMM yyyy")}
                      </TableCell>
                      <TableCell>{bill.parties?.party_name ?? "-"}</TableCell>
                      <TableCell>{bill.lorry_number}</TableCell>
                      <TableCell>{bill.material}</TableCell>
                      <TableCell className="text-right tabular-nums">
                        {Number(bill.gross_weight).toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {Number(bill.average_point)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {Number(bill.bags).toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right font-medium tabular-nums">
                        {Number(bill.total_amount).toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          <Link
                            href={`/billing/${bill.id}`}
                            aria-label={`View ${bill.bill_no}`}
                            className={buttonVariants({ variant: "ghost", size: "icon" })}
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          <Link
                            href={`/billing/${bill.id}/edit`}
                            aria-label={`Edit ${bill.bill_no}`}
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
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
