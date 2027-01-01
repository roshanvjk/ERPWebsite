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
import type { DispatchRecord } from "@/lib/dispatches/schema"
import type { Party } from "@/lib/parties/schema"

export default function DispatchesPage() {
  const [dispatches, setDispatches] = React.useState<DispatchRecord[]>([])
  const [parties, setParties] = React.useState<Party[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  const [search, setSearch] = React.useState("")
  const [fromDate, setFromDate] = React.useState("")
  const [toDate, setToDate] = React.useState("")
  const [partyFilter, setPartyFilter] = React.useState("")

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
        // Ignore party filter load error
      }
    }
    void loadParties()
    return () => {
      active = false
    }
  }, [])

  const fetchDispatches = React.useCallback(
    async (query: string, from: string, to: string, partyId: string) => {
      setLoading(true)
      setError(null)
      try {
        const params = new URLSearchParams()
        if (query.trim()) params.set("q", query.trim())
        if (from) params.set("from", from)
        if (to) params.set("to", to)
        if (partyId) params.set("party_id", partyId)

        const url = `/api/dispatches${params.toString() ? `?${params.toString()}` : ""}`
        const res = await fetch(url, { cache: "no-store" })
        const data = await res.json()
        if (!res.ok) {
          setError(data.error || "Failed to load dispatches")
          setDispatches([])
        } else {
          setDispatches(data.dispatches ?? [])
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load dispatches")
      } finally {
        setLoading(false)
      }
    },
    []
  )

  React.useEffect(() => {
    const timer = setTimeout(() => {
      void fetchDispatches(search, fromDate, toDate, partyFilter)
    }, 250)
    return () => clearTimeout(timer)
  }, [search, fromDate, toDate, partyFilter, fetchDispatches])

  return (
    <div className="flex h-[calc(100vh-3rem)] flex-col gap-5">
      <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dispatch Management</h1>
          <p className="text-sm text-muted-foreground">
            Track product dispatches, bags, weights, lorries, and destinations.
          </p>
        </div>
        <Link
          href="/dispatches/new"
          className={buttonVariants({ className: "shrink-0 self-start sm:self-auto" })}
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Dispatch
        </Link>
      </div>

      <Card className="flex min-h-0 flex-1 flex-col">
        <CardHeader className="flex shrink-0 flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <CardTitle>Dispatch History</CardTitle>
            <CardDescription>
              {loading
                ? "Loading dispatches..."
                : `${dispatches.length} ${dispatches.length === 1 ? "record" : "records"} found`}
            </CardDescription>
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

            {(fromDate || toDate || partyFilter) && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setFromDate("")
                  setToDate("")
                  setPartyFilter("")
                }}
              >
                Clear
              </Button>
            )}

            <div className="relative w-full sm:w-60">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search product, lorry, destination..."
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
            <Table>
              <TableHeader className="sticky top-0 z-10 bg-card">
                <TableRow>
                  <TableHead>Dispatch Date</TableHead>
                  <TableHead>Customer / Party</TableHead>
                  <TableHead>Product Name</TableHead>
                  <TableHead className="text-right">Bags</TableHead>
                  <TableHead className="text-right">Bag Wt (kg)</TableHead>
                  <TableHead className="text-right">Total Qty (kg)</TableHead>
                  <TableHead>Lorry No</TableHead>
                  <TableHead>Destination</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={9} className="h-24 text-center text-muted-foreground">
                      <div className="inline-flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Loading dispatches...
                      </div>
                    </TableCell>
                  </TableRow>
                ) : dispatches.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="h-24 text-center text-muted-foreground">
                      No dispatches found. Click &quot;Add Dispatch&quot; to create one.
                    </TableCell>
                  </TableRow>
                ) : (
                  dispatches.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium whitespace-nowrap">
                        {format(new Date(item.dispatch_date), "dd MMM yyyy")}
                      </TableCell>
                      <TableCell>{item.parties?.party_name ?? "-"}</TableCell>
                      <TableCell>{item.product_name}</TableCell>
                      <TableCell className="text-right tabular-nums">
                        {Number(item.number_of_bags).toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {Number(item.bag_weight).toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right font-medium tabular-nums">
                        {Number(item.total_quantity).toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </TableCell>
                      <TableCell>{item.lorry_number}</TableCell>
                      <TableCell>{item.destination}</TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          <Link
                            href={`/dispatches/${item.id}`}
                            aria-label="View dispatch"
                            className={buttonVariants({ variant: "ghost", size: "icon" })}
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          <Link
                            href={`/dispatches/${item.id}/edit`}
                            aria-label="Edit dispatch"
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
