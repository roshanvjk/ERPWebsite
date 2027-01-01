"use client"

import * as React from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { Loader2 } from "lucide-react"

import { PartyForm } from "@/components/parties/party-form"
import { buttonVariants } from "@/components/ui/button"
import type { Party } from "@/lib/parties/schema"

export default function EditPartyPage() {
  const params = useParams<{ id: string }>()
  const id = params?.id

  const [party, setParty] = React.useState<Party | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!id) return
    let active = true

    async function loadParty() {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch(`/api/parties/${id}`, { cache: "no-store" })
        const data = await res.json()
        if (!active) return
        if (!res.ok) {
          setError(data.error || "Failed to load party")
        } else {
          setParty(data.party)
        }
      } catch (err) {
        if (!active) return
        setError(err instanceof Error ? err.message : "Failed to load party")
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadParty()
    return () => {
      active = false
    }
  }, [id])

  if (loading) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-muted-foreground">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Loading party details...
      </div>
    )
  }

  if (error || !party) {
    return (
      <div className="space-y-4">
        <div className="rounded-md border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error || "Party not found"}
        </div>
        <Link href="/parties" className={buttonVariants({ variant: "outline" })}>
          Back to Party Management
        </Link>
      </div>
    )
  }

  return <PartyForm mode="edit" initialData={party} />
}
