"use client"

import * as React from "react"
import Link from "next/link"
import { format } from "date-fns"
import { Eye, Loader2, Pencil, Plus, Search } from "lucide-react"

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
import type { NeftFormRecord } from "@/lib/neft/schema"

export default function NeftFormsPage() {
  const [forms, setForms] = React.useState<NeftFormRecord[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [search, setSearch] = React.useState("")

  const fetchForms = React.useCallback(async (query: string) => {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams()
      if (query.trim()) params.set("q", query.trim())
      const url = `/api/neft-forms${params.toString() ? `?${params.toString()}` : ""}`
      const res = await fetch(url, { cache: "no-store" })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Failed to load NEFT forms")
        setForms([])
      } else {
        setForms(data.forms ?? [])
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load NEFT forms")
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    const timer = setTimeout(() => {
      void fetchForms(search)
    }, 250)
    return () => clearTimeout(timer)
  }, [search, fetchForms])

  return (
    <div className="flex h-[calc(100vh-3rem)] flex-col gap-5">
      <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Bank NEFT / RTGS Forms</h1>
          <p className="text-sm text-muted-foreground">
            Generate, save, edit, and print A4 Canara Bank NEFT/RTGS forms.
          </p>
        </div>
        <Link
          href="/neft-forms/new"
          className={buttonVariants({ className: "shrink-0 self-start sm:self-auto" })}
        >
          <Plus className="mr-2 h-4 w-4" />
          New NEFT / RTGS Form
        </Link>
      </div>

      <Card className="flex min-h-0 flex-1 flex-col">
        <CardHeader className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Saved Forms</CardTitle>
            <CardDescription>
              {loading
                ? "Loading forms..."
                : `${forms.length} ${forms.length === 1 ? "form" : "forms"} found`}
            </CardDescription>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search form no, remitter, beneficiary..."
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
                  <TableHead>Form No</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Remitter</TableHead>
                  <TableHead>Beneficiary</TableHead>
                  <TableHead>IFSC</TableHead>
                  <TableHead className="text-right">Amount (₹)</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                      <div className="inline-flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Loading forms...
                      </div>
                    </TableCell>
                  </TableRow>
                ) : forms.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                      No NEFT/RTGS forms found. Click &quot;New NEFT / RTGS Form&quot; to create one.
                    </TableCell>
                  </TableRow>
                ) : (
                  (() => {
                    const groups = new Map<string, NeftFormRecord[]>()
                    for (const f of forms) {
                      const dateKey = f.form_date || f.created_at.slice(0, 10)
                      const list = groups.get(dateKey) ?? []
                      list.push(f)
                      groups.set(dateKey, list)
                    }
                    return Array.from(groups.entries()).map(([dateKey, items]) => (
                      <React.Fragment key={dateKey}>
                        <TableRow className="bg-muted/50 hover:bg-muted/50">
                          <TableCell colSpan={7} className="py-1.5 text-xs font-semibold text-muted-foreground">
                            {format(new Date(dateKey), "dd MMM yyyy")} ({items.length})
                          </TableCell>
                        </TableRow>
                        {items.map((f) => (
                          <TableRow key={f.id}>
                            <TableCell className="font-medium">{f.form_no}</TableCell>
                            <TableCell className="whitespace-nowrap">
                              {f.form_date || format(new Date(f.created_at), "dd MMM yyyy")}
                            </TableCell>
                            <TableCell>{f.remitter_name || "-"}</TableCell>
                            <TableCell>{f.beneficiary_name || "-"}</TableCell>
                            <TableCell className="font-mono text-xs">{f.ifsc_code || "-"}</TableCell>
                            <TableCell className="text-right font-medium tabular-nums">
                              {f.amount_numeric || "-"}
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="inline-flex items-center justify-end gap-1">
                                <Link
                                  href={`/neft-forms/${f.id}`}
                                  aria-label={`View ${f.form_no}`}
                                  className={buttonVariants({ variant: "ghost", size: "icon" })}
                                >
                                  <Eye className="h-4 w-4" />
                                </Link>
                                <Link
                                  href={`/neft-forms/${f.id}/edit`}
                                  aria-label={`Edit ${f.form_no}`}
                                  className={buttonVariants({ variant: "ghost", size: "icon" })}
                                >
                                  <Pencil className="h-4 w-4" />
                                </Link>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </React.Fragment>
                    ))
                  })()
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
