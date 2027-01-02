"use client"

import * as React from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { ArrowLeft, Loader2, Pencil, Printer } from "lucide-react"

import { NeftPrintSheet } from "@/components/neft/neft-print-sheet"
import { Button, buttonVariants } from "@/components/ui/button"
import type { NeftFormRecord } from "@/lib/neft/schema"

export default function ViewNeftFormPage() {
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

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div className="flex items-center gap-3">
          <Link
            href="/neft-forms"
            aria-label="Back to NEFT Forms"
            className={buttonVariants({ variant: "outline", size: "icon" })}
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{form.form_no}</h1>
            <p className="text-sm text-muted-foreground">
              {form.remitter_name || "Remitter"} → {form.beneficiary_name || "Beneficiary"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={`/neft-forms/${form.id}/edit`}
            className={buttonVariants({ variant: "outline" })}
          >
            <Pencil className="mr-2 h-4 w-4" />
            Edit Form
          </Link>
          <Button type="button" onClick={() => window.print()}>
            <Printer className="mr-2 h-4 w-4" />
            Print A4
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border bg-neutral-200 p-4 print:border-0 print:bg-white print:p-0">
        <NeftPrintSheet data={form} />
      </div>
    </div>
  )
}
