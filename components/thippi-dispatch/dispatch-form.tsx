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
import type { ThippiDispatch } from "@/lib/thippi-dispatch/schema"

type DispatchFormProps = {
  mode: "create" | "edit"
  initialData?: ThippiDispatch
}

export function DispatchForm({ mode, initialData }: DispatchFormProps) {
  const router = useRouter()
  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const [dispatchDate, setDispatchDate] = React.useState(
    initialData?.dispatch_date ?? new Date().toISOString().slice(0, 10)
  )
  const [andar, setAndar] = React.useState(initialData?.andar ?? "")
  const [lorryNumber, setLorryNumber] = React.useState(initialData?.lorry_number ?? "")

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      const payload = {
        dispatch_date: dispatchDate,
        andar: andar.trim(),
        lorry_number: lorryNumber.trim(),
      }

      const url =
        mode === "create"
          ? "/api/thippi-dispatch"
          : `/api/thippi-dispatch/${initialData?.id}`

      const res = await fetch(url, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const data = await res.json()
      if (!res.ok) {
        const msg = data.error || "Failed to save dispatch"
        setError(msg)
        toast.add({ title: "Save failed", description: msg, type: "error" })
        setSubmitting(false)
        return
      }

      toast.add({
        title: mode === "create" ? "Dispatch added" : "Dispatch updated",
        description: `${payload.lorry_number} → ${payload.andar} saved.`,
        type: "success",
      })
      setSubmitting(false)
      router.push("/thippi-dispatch")
      router.refresh()
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save dispatch"
      setError(msg)
      toast.add({ title: "Error", description: msg, type: "error" })
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/thippi-dispatch"
          aria-label="Back to Thippi Dispatch"
          className={buttonVariants({ variant: "outline", size: "icon" })}
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {mode === "create" ? "Add Thippi Dispatch" : "Edit Thippi Dispatch"}
          </h1>
          <p className="text-sm text-muted-foreground">
            Record dispatch date, Andar (receiver / destination), and lorry number.
          </p>
        </div>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Dispatch Details</CardTitle>
          <CardDescription>Enter the dispatch date, Andar, and lorry number.</CardDescription>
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
                <Label htmlFor="dispatch_date">Dispatch Date *</Label>
                <DatePicker
                  id="dispatch_date"
                  value={dispatchDate}
                  onChange={setDispatchDate}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="lorry_number">Lorry Number *</Label>
                <Input
                  id="lorry_number"
                  value={lorryNumber}
                  onChange={(e) => setLorryNumber(e.target.value)}
                  placeholder="e.g. TN-34-AB-1234"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="andar">Andar (Receiver / Destination) *</Label>
              <Input
                id="andar"
                value={andar}
                onChange={(e) => setAndar(e.target.value)}
                placeholder="Enter receiver or destination"
                required
              />
            </div>

            <div className="flex items-center justify-end gap-3">
              <Link href="/thippi-dispatch" className={buttonVariants({ variant: "outline" })}>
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
                    {mode === "create" ? "Save Dispatch" : "Update Dispatch"}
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
