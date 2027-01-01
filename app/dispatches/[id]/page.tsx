"use client"

import * as React from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { format } from "date-fns"
import { ArrowLeft, Loader2, Pencil } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { DispatchRecord } from "@/lib/dispatches/schema"

export default function ViewDispatchPage() {
  const params = useParams<{ id: string }>()
  const id = params?.id

  const [dispatch, setDispatch] = React.useState<DispatchRecord | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!id) return
    let active = true

    async function loadDispatch() {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch(`/api/dispatches/${id}`, { cache: "no-store" })
        const data = await res.json()
        if (!active) return
        if (!res.ok) {
          setError(data.error || "Failed to load dispatch")
        } else {
          setDispatch(data.dispatch)
        }
      } catch (err) {
        if (!active) return
        setError(err instanceof Error ? err.message : "Failed to load dispatch")
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadDispatch()
    return () => {
      active = false
    }
  }, [id])

  if (loading) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-muted-foreground">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Loading dispatch...
      </div>
    )
  }

  if (error || !dispatch) {
    return (
      <div className="space-y-4">
        <div className="rounded-md border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error || "Dispatch not found"}
        </div>
        <Link href="/dispatches" className={buttonVariants({ variant: "outline" })}>
          Back to Dispatch Management
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/dispatches"
            aria-label="Back to Dispatch Management"
            className={buttonVariants({ variant: "outline", size: "icon" })}
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              {dispatch.parties?.party_name ?? "Dispatch"}
            </h1>
            <p className="text-sm text-muted-foreground">
              {format(new Date(dispatch.dispatch_date), "dd MMM yyyy")} • {dispatch.lorry_number}
            </p>
          </div>
        </div>
        <Link
          href={`/dispatches/${dispatch.id}/edit`}
          className={buttonVariants({ variant: "outline" })}
        >
          <Pencil className="mr-2 h-4 w-4" />
          Edit Dispatch
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Dispatch Details</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Dispatch Date</p>
            <p className="text-sm font-medium">
              {format(new Date(dispatch.dispatch_date), "dd MMM yyyy")}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Customer / Party Name</p>
            <p className="text-sm font-medium">{dispatch.parties?.party_name ?? "-"}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Product Name</p>
            <p className="text-sm font-medium">{dispatch.product_name}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Number of Bags</p>
            <p className="text-sm font-medium tabular-nums">
              {Number(dispatch.number_of_bags).toLocaleString()}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Bag Weight (kg)</p>
            <p className="text-sm font-medium tabular-nums">
              {Number(dispatch.bag_weight).toLocaleString()} kg
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Total Dispatch Quantity</p>
            <p className="text-sm font-semibold tabular-nums">
              {Number(dispatch.total_quantity).toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}{" "}
              kg
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Lorry Number</p>
            <p className="text-sm font-medium">{dispatch.lorry_number}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Driver Name</p>
            <p className="text-sm">{dispatch.driver_name || "-"}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Destination</p>
            <p className="text-sm font-medium">{dispatch.destination}</p>
          </div>
          <div className="space-y-1 sm:col-span-2 lg:col-span-3">
            <p className="text-xs font-medium text-muted-foreground">Notes</p>
            <p className="text-sm">{dispatch.notes || "-"}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
