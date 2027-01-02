"use client"

import * as React from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { Loader2 } from "lucide-react"

import { NeftFormEditor } from "@/components/neft/neft-form-editor"
import { buttonVariants } from "@/components/ui/button"
import type { NeftFormRecord } from "@/lib/neft/schema"

export default function EditNeftFormPage() {
  const params = useParams<{ id: string }>()
  const id = params?.id

  const [form, setForm] = React.useState<NeftFormRecord | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!id) return
    let active = true

    async function loadForm() {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch(`/api/neft-forms/${id}`, { cache: "no-store" })
        const data = await res.json()
        if (!active) return
        if (!res.ok) {
          setError(data.error || "Failed to load form")
        } else {
          setForm(data.form)
        }
      } catch (err) {
        if (!active) return
        setError(err instanceof Error ? err.message : "Failed to load form")
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadForm()
    return () => {
      active = false
    }
  }, [id])

  if (loading) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-muted-foreground">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Loading NEFT form...
      </div>
    )
  }

  if (error || !form) {
    return (
      <div className="space-y-4">
        <div className="rounded-md border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error || "Form not found"}
        </div>
        <Link href="/neft-forms" className={buttonVariants({ variant: "outline" })}>
          Back to NEFT / RTGS Forms
        </Link>
      </div>
    )
  }

  return <NeftFormEditor mode="edit" initialData={form} />
}
