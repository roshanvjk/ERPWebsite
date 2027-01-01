"use client"

import * as React from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { Loader2 } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { WeightForm } from "@/components/weights/weight-form"
import type { WeightEntry } from "@/lib/weights/schema"

export default function EditWeightPage() {
  const params = useParams<{ id: string }>()
  const id = params?.id

  const [entry, setEntry] = React.useState<WeightEntry | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!id) return
    let active = true

    async function loadEntry() {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch(`/api/weights/${id}`, { cache: "no-store" })
        const data = await res.json()
        if (!active) return
        if (!res.ok) {
          setError(data.error || "Failed to load weight entry")
        } else {
          setEntry(data.entry)
        }
      } catch (err) {
        if (!active) return
        setError(err instanceof Error ? err.message : "Failed to load weight entry")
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
        Loading weight entry...
      </div>
    )
  }

  if (error || !entry) {
    return (
      <div className="space-y-4">
        <div className="rounded-md border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error || "Weight entry not found"}
        </div>
        <Link href="/weights" className={buttonVariants({ variant: "outline" })}>
          Back to Weight Management
        </Link>
      </div>
    )
  }

  return <WeightForm mode="edit" initialData={entry} />
}
