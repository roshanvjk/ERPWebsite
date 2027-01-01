"use client"

import * as React from "react"
import Link from "next/link"
import { format } from "date-fns"
import { Loader2, Pencil, Plus, Receipt, Search, Trash2 } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { WeightEntry } from "@/lib/weights/schema"

export default function WeightsPage() {
  const [entries, setEntries] = React.useState<WeightEntry[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [search, setSearch] = React.useState("")
  const [deletingId, setDeletingId] = React.useState<string | null>(null)

  const fetchEntries = React.useCallback(async (query: string) => {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams()
      if (query.trim()) {
        params.set("q", query.trim())
      }
      const url = `/api/weights${params.toString() ? `?${params.toString()}` : ""}`
      const res = await fetch(url, { cache: "no-store" })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Failed to load weight entries")
        setEntries([])
      } else {
        setEntries(data.entries ?? [])
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load weight entries")
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    const timer = setTimeout(() => {
      void fetchEntries(search)
    }, 250)
    return () => clearTimeout(timer)
  }, [search, fetchEntries])

  async function handleDelete(entry: WeightEntry) {
    const confirmed = window.confirm(
      `Delete weight entry for RST No "${entry.rst_no}" (${entry.lorry_no})?`
    )
    if (!confirmed) return

    setDeletingId(entry.id)
    try {
      const res = await fetch(`/api/weights/${entry.id}`, {
        method: "DELETE",
      })
      const data = await res.json()
      if (!res.ok) {
        const msg = data.error || "Failed to delete weight entry"
        setError(msg)
        toast.add({ title: "Delete failed", description: msg, type: "error" })
      } else {
        setEntries((prev) => prev.filter((item) => item.id !== entry.id))
        toast.add({
          title: "Weight entry deleted",
          description: `RST No ${entry.rst_no} removed.`,
          type: "success",
        })
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete weight entry")
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="flex h-[calc(100vh-3rem)] flex-col gap-5">
      <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Weight Management</h1>
          <p className="text-sm text-muted-foreground">
            View, search, add, and edit lorry weight records saved in the database.
          </p>
        </div>
        <Link href="/weights/new" className={buttonVariants({ className: "shrink-0 self-start sm:self-auto" })}>
          <Plus className="mr-2 h-4 w-4" />
          Add Weight Entry
        </Link>
      </div>

      <Card className="flex min-h-0 flex-1 flex-col">
        <CardHeader className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Weight Listing</CardTitle>
            <CardDescription>
              {loading
                ? "Loading records..."
                : `${entries.length} ${entries.length === 1 ? "record" : "records"} found`}
            </CardDescription>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search lorry, RST, material, broker..."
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
                  <TableHead>RST No</TableHead>
                  <TableHead>Lorry No</TableHead>
                  <TableHead>Material</TableHead>
                  <TableHead className="text-right">First Weight</TableHead>
                  <TableHead className="text-right">Second Weight</TableHead>
                  <TableHead className="text-right">Net Weight</TableHead>
                  <TableHead>Broker</TableHead>
                  <TableHead>Date &amp; Time</TableHead>
                  <TableHead className="text-right">Weight Charges</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={10} className="h-24 text-center text-muted-foreground">
                      <div className="inline-flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Loading weight entries...
                      </div>
                    </TableCell>
                  </TableRow>
                ) : entries.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={10} className="h-24 text-center text-muted-foreground">
                      No weight entries found. Click &quot;Add Weight Entry&quot; to create one.
                    </TableCell>
                  </TableRow>
                ) : (
                  entries.map((entry) => (
                    <TableRow key={entry.id}>
                      <TableCell className="font-medium">{entry.rst_no}</TableCell>
                      <TableCell>{entry.lorry_no}</TableCell>
                      <TableCell>{entry.material}</TableCell>
                      <TableCell className="text-right tabular-nums">
                        {Number(entry.first_weight).toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {Number(entry.second_weight).toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right font-medium tabular-nums">
                        {Number(entry.net_weight).toLocaleString()}
                      </TableCell>
                      <TableCell>{entry.broker || "-"}</TableCell>
                      <TableCell className="whitespace-nowrap">
                        {format(new Date(entry.entry_time), "dd MMM yyyy, hh:mm a")}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {Number(entry.weight_charges).toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          {!entry.has_bill && (
                            <Link
                              href={`/billing/new?weightId=${entry.id}`}
                              title="Create Bill"
                              aria-label={`Create bill for ${entry.rst_no}`}
                              className={buttonVariants({ variant: "ghost", size: "icon" })}
                            >
                              <Receipt className="h-4 w-4 text-primary" />
                            </Link>
                          )}
                          <Link
                            href={`/weights/${entry.id}/edit`}
                            aria-label={`Edit ${entry.rst_no}`}
                            className={buttonVariants({ variant: "ghost", size: "icon" })}
                          >
                            <Pencil className="h-4 w-4" />
                          </Link>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(entry)}
                            disabled={deletingId === entry.id}
                            aria-label={`Delete ${entry.rst_no}`}
                          >
                            {deletingId === entry.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4 text-destructive" />
                            )}
                          </Button>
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
