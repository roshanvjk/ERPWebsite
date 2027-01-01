"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Loader2, Save } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "@/components/ui/toast"
import { computeNetWeight, type WeightEntry } from "@/lib/weights/schema"

type WeightFormProps = {
  mode: "create" | "edit"
  initialData?: WeightEntry
}

function toLocalDateTimeInputValue(isoString?: string): string {
  const date = isoString ? new Date(isoString) : new Date()
  if (Number.isNaN(date.getTime())) {
    return ""
  }
  const offsetMs = date.getTimezoneOffset() * 60_000
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16)
}

export function WeightForm({ mode, initialData }: WeightFormProps) {
  const router = useRouter()
  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const [lorryNo, setLorryNo] = React.useState(initialData?.lorry_no ?? "")
  const [rstNo, setRstNo] = React.useState(initialData?.rst_no ?? "")
  const [material, setMaterial] = React.useState(initialData?.material ?? "")
  const [firstWeight, setFirstWeight] = React.useState(
    initialData ? String(initialData.first_weight) : ""
  )
  const [secondWeight, setSecondWeight] = React.useState(
    initialData ? String(initialData.second_weight) : "0"
  )
  const [broker, setBroker] = React.useState(initialData?.broker ?? "")
  const [entryTime, setEntryTime] = React.useState(() =>
    toLocalDateTimeInputValue(initialData?.entry_time)
  )
  const [weightCharges, setWeightCharges] = React.useState(
    initialData ? String(initialData.weight_charges) : "0"
  )

  const parsedFirst = Number(firstWeight) || 0
  const parsedSecond = Number(secondWeight) || 0
  const netWeight = computeNetWeight(parsedFirst, parsedSecond)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      const payload = {
        lorry_no: lorryNo.trim(),
        ...(mode === "edit" ? { rst_no: rstNo.trim() } : {}),
        material: material.trim(),
        first_weight: parsedFirst,
        second_weight: parsedSecond,
        net_weight: netWeight,
        broker: broker.trim(),
        entry_time: mode === "create" ? new Date().toISOString() : entryTime,
        weight_charges: Number(weightCharges) || 0,
      }

      const url =
        mode === "create"
          ? "/api/weights"
          : `/api/weights/${initialData?.id}`

      const response = await fetch(url, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const data = await response.json()

      if (!response.ok) {
        const msg = data.error || "Failed to save weight entry"
        setError(msg)
        toast.add({ title: "Failed to save weight", description: msg, type: "error" })
        setSubmitting(false)
        return
      }

      toast.add({
        title: mode === "create" ? "Weight entry added" : "Weight entry updated",
        description: `RST No ${data.entry?.rst_no ?? ""} saved.`,
        type: "success",
      })
      router.push("/weights")
      router.refresh()
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save weight entry"
      setError(msg)
      toast.add({ title: "Error", description: msg, type: "error" })
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/weights"
            aria-label="Back to weight listing"
            className={buttonVariants({ variant: "outline", size: "icon" })}
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              {mode === "create" ? "Add Weight Entry" : "Edit Weight Entry"}
            </h1>
            <p className="text-sm text-muted-foreground">
              {mode === "create"
                ? "Manually record a lorry weight entry in the database."
                : `Update weight record for RST No ${initialData?.rst_no ?? ""}.`}
            </p>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Weight Details</CardTitle>
          <CardDescription>
            RST No must be unique. Net weight is automatically calculated from first and second weight.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="rounded-md border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {error}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {mode === "edit" && (
                <div className="space-y-2">
                  <Label htmlFor="rst_no">RST No (Unique)</Label>
                  <Input
                    id="rst_no"
                    value={rstNo}
                    onChange={(e) => setRstNo(e.target.value)}
                    placeholder="e.g. RST001"
                    required
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="lorry_no">Lorry No *</Label>
                <Input
                  id="lorry_no"
                  value={lorryNo}
                  onChange={(e) => setLorryNo(e.target.value)}
                  placeholder="e.g. TN-34-AB-1234"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="material">Material *</Label>
                <Input
                  id="material"
                  value={material}
                  onChange={(e) => setMaterial(e.target.value)}
                  placeholder="e.g. Tapioca / Sago"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="first_weight">First Weight *</Label>
                <Input
                  id="first_weight"
                  type="number"
                  step="0.001"
                  min="0"
                  value={firstWeight}
                  onChange={(e) => setFirstWeight(e.target.value)}
                  placeholder="0"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="second_weight">Second Weight *</Label>
                <Input
                  id="second_weight"
                  type="number"
                  step="0.001"
                  min="0"
                  value={secondWeight}
                  onChange={(e) => setSecondWeight(e.target.value)}
                  placeholder="0"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="net_weight">Net Weight (Auto)</Label>
                <Input
                  id="net_weight"
                  type="number"
                  value={netWeight}
                  readOnly
                  className="bg-muted font-medium"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="broker">Broker</Label>
                <Input
                  id="broker"
                  value={broker}
                  onChange={(e) => setBroker(e.target.value)}
                  placeholder="Broker name"
                />
              </div>

              {mode === "edit" && (
                <div className="space-y-2">
                  <Label htmlFor="entry_time">Time with Date *</Label>
                  <Input
                    id="entry_time"
                    type="datetime-local"
                    value={entryTime}
                    onChange={(e) => setEntryTime(e.target.value)}
                    required
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="weight_charges">Weight Charges *</Label>
                <Input
                  id="weight_charges"
                  type="number"
                  step="0.01"
                  min="0"
                  value={weightCharges}
                  onChange={(e) => setWeightCharges(e.target.value)}
                  placeholder="0.00"
                  required
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3">
              <Link
                href="/weights"
                className={buttonVariants({ variant: "outline" })}
              >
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
                    {mode === "create" ? "Save Weight Entry" : "Update Weight Entry"}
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
