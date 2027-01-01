"use client"

import * as React from "react"
import Link from "next/link"
import { Eye, Loader2, Pencil, Plus, Power, Search } from "lucide-react"

import { Badge } from "@/components/ui/badge"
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
import type { Party } from "@/lib/parties/schema"

export default function PartiesPage() {
  const [parties, setParties] = React.useState<Party[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [search, setSearch] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState<"all" | "active" | "inactive">("all")
  const [togglingId, setTogglingId] = React.useState<string | null>(null)

  const fetchParties = React.useCallback(async (query: string, status: string) => {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams()
      if (query.trim()) params.set("q", query.trim())
      if (status !== "all") params.set("status", status)

      const url = `/api/parties${params.toString() ? `?${params.toString()}` : ""}`
      const res = await fetch(url, { cache: "no-store" })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Failed to load parties")
        setParties([])
      } else {
        setParties(data.parties ?? [])
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load parties")
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    const timer = setTimeout(() => {
      void fetchParties(search, statusFilter)
    }, 250)
    return () => clearTimeout(timer)
  }, [search, statusFilter, fetchParties])

  async function handleToggleActive(party: Party) {
    setTogglingId(party.id)
    setError(null)
    try {
      const res = await fetch(`/api/parties/${party.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !party.is_active }),
      })
      const data = await res.json()
      if (!res.ok) {
        const msg = data.error || "Failed to update party status"
        setError(msg)
        toast.add({ title: "Status update failed", description: msg, type: "error" })
      } else {
        setParties((prev) =>
          prev.map((item) => (item.id === party.id ? data.party : item))
        )
        toast.add({
          title: data.party?.is_active ? "Party activated" : "Party deactivated",
          description: `${party.party_name} is now ${data.party?.is_active ? "active" : "inactive"}.`,
          type: "success",
        })
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update party status")
    } finally {
      setTogglingId(null)
    }
  }

  return (
    <div className="flex h-[calc(100vh-3rem)] flex-col gap-5">
      <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Party Management</h1>
          <p className="text-sm text-muted-foreground">
            Manage unified Vendor &amp; Broker records, contact details, tax info, and bank accounts.
          </p>
        </div>
        <Link
          href="/parties/new"
          className={buttonVariants({ className: "shrink-0 self-start sm:self-auto" })}
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Party
        </Link>
      </div>

      <Card className="flex min-h-0 flex-1 flex-col">
        <CardHeader className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Party Directory</CardTitle>
            <CardDescription>
              {loading
                ? "Loading parties..."
                : `${parties.length} ${parties.length === 1 ? "party" : "parties"} found`}
            </CardDescription>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="inline-flex rounded-md border p-0.5">
              {(["all", "active", "inactive"] as const).map((status) => (
                <Button
                  key={status}
                  type="button"
                  size="sm"
                  variant={statusFilter === status ? "default" : "ghost"}
                  onClick={() => setStatusFilter(status)}
                  className="h-7 px-2.5 text-xs capitalize"
                >
                  {status}
                </Button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search party, company, mobile, GST..."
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
                  <TableHead>Party Name</TableHead>
                  <TableHead>Company Name</TableHead>
                  <TableHead>Contact Person</TableHead>
                  <TableHead>Mobile</TableHead>
                  <TableHead>City / State</TableHead>
                  <TableHead>GST Number</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={8} className="h-24 text-center text-muted-foreground">
                      <div className="inline-flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Loading parties...
                      </div>
                    </TableCell>
                  </TableRow>
                ) : parties.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="h-24 text-center text-muted-foreground">
                      No parties found. Click &quot;Add Party&quot; to create one.
                    </TableCell>
                  </TableRow>
                ) : (
                  parties.map((party) => (
                    <TableRow key={party.id}>
                      <TableCell className="font-medium">{party.party_name}</TableCell>
                      <TableCell>{party.company_name || "-"}</TableCell>
                      <TableCell>{party.contact_person || "-"}</TableCell>
                      <TableCell>{party.mobile_number || "-"}</TableCell>
                      <TableCell>
                        {[party.city, party.state].filter(Boolean).join(", ") || "-"}
                      </TableCell>
                      <TableCell className="font-mono text-xs">
                        {party.gst_number || "-"}
                      </TableCell>
                      <TableCell>
                        <Badge variant={party.is_active ? "default" : "secondary"}>
                          {party.is_active ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          <Link
                            href={`/parties/${party.id}`}
                            aria-label={`View ${party.party_name}`}
                            className={buttonVariants({ variant: "ghost", size: "icon" })}
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          <Link
                            href={`/parties/${party.id}/edit`}
                            aria-label={`Edit ${party.party_name}`}
                            className={buttonVariants({ variant: "ghost", size: "icon" })}
                          >
                            <Pencil className="h-4 w-4" />
                          </Link>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleToggleActive(party)}
                            disabled={togglingId === party.id}
                            title={party.is_active ? "Deactivate party" : "Activate party"}
                            aria-label={
                              party.is_active
                                ? `Deactivate ${party.party_name}`
                                : `Activate ${party.party_name}`
                            }
                          >
                            {togglingId === party.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Power
                                className={`h-4 w-4 ${
                                  party.is_active ? "text-emerald-500" : "text-muted-foreground"
                                }`}
                              />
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
