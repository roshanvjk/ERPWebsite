"use client"

import * as React from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { Loader2 } from "lucide-react"

import { DispatchForm } from "@/components/thippi-dispatch/dispatch-form"
import { buttonVariants } from "@/components/ui/button"
import type { ThippiDispatch } from "@/lib/thippi-dispatch/schema"

export default function EditThippiDispatchPage() {
  const params = useParams<{ id: string }>()
  const id = params?.id

  const [dispatch, setDispatch] = React.useState<ThippiDispatch | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!id) return
    let active = true

    async function loadDispatch() {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch(`/api/thippi-dispatch/${id}`, { cache: "no-store" })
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
        <Link href="/thippi-dispatch" className={buttonVariants({ variant: "outline" })}>
          Back to Thippi Dispatch
        </Link>
      </div>
    )
  }

  return <DispatchForm mode="edit" initialData={dispatch} />
}
