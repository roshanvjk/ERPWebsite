"use client"

import * as React from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { format } from "date-fns"
import { ArrowLeft, Loader2, Pencil } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { RoastingDryingEntry } from "@/lib/roasting-drying/schema"

export default function ViewRoastingDryingPage() {
  const params = useParams<{ id: string }>()
  const id = params?.id

  const [entry, setEntry] = React.useState<RoastingDryingEntry | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!id) return
    let active = true

    async function loadEntry() {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch(`/api/roasting-drying/${id}`, { cache: "no-store" })
        const data = await res.json()
        if (!active) return
        if (!res.ok) {
          setError(data.error || "Failed to load entry")
        } else {
          setEntry(data.entry)
        }
      } catch (err) {
        if (!active) return
        setError(err instanceof Error ? err.message : "Failed to load entry")
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadEntry()
    return () => {
      active = false
    }
  }, [id])

  if (loading) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-muted-foreground">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Loading entry...
      </div>
    )
  }

  if (error || !entry) {
    return (
      <div className="space-y-4">
        <div className="rounded-md border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error || "Entry not found"}
        </div>
        <Link href="/roasting-drying" className={buttonVariants({ variant: "outline" })}>
          Back to Roasting &amp; Drying
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/roasting-drying"
            aria-label="Back to Roasting & Drying"
            className={buttonVariants({ variant: "outline", size: "icon" })}
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              {format(new Date(entry.processing_date), "dd MMM yyyy")}
            </h1>
            <p className="text-sm text-muted-foreground">Roasting &amp; Drying Entry</p>
          </div>
        </div>
        <Link
          href={`/roasting-drying/${entry.id}/edit`}
          className={buttonVariants({ variant: "outline" })}
        >
          <Pencil className="mr-2 h-4 w-4" />
          Edit Entry
        </Link>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Processing Details</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Processing Date</p>
            <p className="text-sm font-medium">
              {format(new Date(entry.processing_date), "dd MMM yyyy")}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Processed Bags (45 kg)</p>
            <p className="text-sm font-medium tabular-nums">
              {Number(entry.processed_quantity).toLocaleString()} bags
            </p>
          </div>
          <div className="space-y-1 sm:col-span-2">
            <p className="text-xs font-medium text-muted-foreground">Notes</p>
            <p className="text-sm">{entry.notes || "-"}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
