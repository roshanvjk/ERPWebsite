"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Loader2, Save } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { DatePicker } from "@/components/ui/date-picker"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "@/components/ui/toast"
import type { RoastingDryingEntry } from "@/lib/roasting-drying/schema"

type RoastingFormProps = {
  mode: "create" | "edit"
  initialData?: RoastingDryingEntry
}

export function RoastingForm({ mode, initialData }: RoastingFormProps) {
  const router = useRouter()
  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const [processingDate, setProcessingDate] = React.useState(
    initialData?.processing_date ?? new Date().toISOString().slice(0, 10)
  )
  const [processedQuantity, setProcessedQuantity] = React.useState(
    initialData ? String(initialData.processed_quantity) : ""
  )
  const [notes, setNotes] = React.useState(initialData?.notes ?? "")

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      const payload = {
        processing_date: processingDate,
        processed_quantity: Number(processedQuantity),
        notes: notes.trim(),
      }

      const url =
        mode === "create"
          ? "/api/roasting-drying"
          : `/api/roasting-drying/${initialData?.id}`

      const res = await fetch(url, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const data = await res.json()
      if (!res.ok) {
        const msg = data.error || "Failed to save entry"
        setError(msg)
        toast.add({ title: "Save failed", description: msg, type: "error" })
        setSubmitting(false)
        return
      }

      toast.add({
        title: mode === "create" ? "Entry added" : "Entry updated",
        description: `${payload.processed_quantity} bags (45 kg) recorded for ${payload.processing_date}.`,
        type: "success",
      })
      setSubmitting(false)
      router.push("/roasting-drying")
      router.refresh()
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save entry"
      setError(msg)
      toast.add({ title: "Error", description: msg, type: "error" })
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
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
            {mode === "create" ? "Add Roasting & Drying Entry" : "Edit Roasting & Drying Entry"}
          </h1>
          <p className="text-sm text-muted-foreground">
            Record daily processed bags (45 kg per bag).
          </p>
        </div>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Processing Details</CardTitle>
          <CardDescription>Enter the processing date, bags (45 kg), and optional notes.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="rounded-md border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {error}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="processing_date">Processing Date *</Label>
                <DatePicker
                  id="processing_date"
                  value={processingDate}
                  onChange={setProcessingDate}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="processed_quantity">Processed Bags (45 kg) *</Label>
                <Input
                  id="processed_quantity"
                  type="number"
                  step="1"
                  min="1"
                  value={processedQuantity}
                  onChange={(e) => setProcessedQuantity(e.target.value)}
                  placeholder="e.g. 25"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes (optional)</Label>
              <Input
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional batch or drying notes"
              />
            </div>

            <div className="flex items-center justify-end gap-3">
              <Link href="/roasting-drying" className={buttonVariants({ variant: "outline" })}>
                Cancel
              </Link>
              <Button type="submit" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    {mode === "create" ? "Save Entry" : "Update Entry"}
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
