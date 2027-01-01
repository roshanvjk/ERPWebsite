"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Loader2, Save } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ComboboxSelect } from "@/components/ui/combobox-select"
import { DatePicker } from "@/components/ui/date-picker"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "@/components/ui/toast"
import type { DispatchRecord } from "@/lib/dispatches/schema"
import type { Party } from "@/lib/parties/schema"

type DispatchFormProps = {
  mode: "create" | "edit"
  initialData?: DispatchRecord
}

export function DispatchForm({ mode, initialData }: DispatchFormProps) {
  const router = useRouter()
  const [parties, setParties] = React.useState<Party[]>([])
  const [loadingParties, setLoadingParties] = React.useState(true)
  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const [dispatchDate, setDispatchDate] = React.useState(
    initialData?.dispatch_date ?? new Date().toISOString().slice(0, 10)
  )
  const [partyId, setPartyId] = React.useState(initialData?.party_id ?? "")
  const [productName, setProductName] = React.useState(initialData?.product_name ?? "")
  const [numberOfBags, setNumberOfBags] = React.useState(
    initialData ? String(initialData.number_of_bags) : ""
  )
  const [bagWeight, setBagWeight] = React.useState(
    initialData ? String(initialData.bag_weight) : "45"
  )
  const [lorryNumber, setLorryNumber] = React.useState(initialData?.lorry_number ?? "")
  const [driverName, setDriverName] = React.useState(initialData?.driver_name ?? "")
  const [destination, setDestination] = React.useState(initialData?.destination ?? "")
  const [notes, setNotes] = React.useState(initialData?.notes ?? "")

  React.useEffect(() => {
    let active = true
    async function loadParties() {
      setLoadingParties(true)
      try {
        const res = await fetch("/api/parties?status=active", { cache: "no-store" })
        const data = await res.json()
        if (active && res.ok) {
          setParties(data.parties ?? [])
        }
      } finally {
        if (active) setLoadingParties(false)
      }
    }
    void loadParties()
    return () => {
      active = false
    }
  }, [])

  const parsedBags = Number(numberOfBags) || 0
  const parsedBagWeight = Number(bagWeight) || 0
  const totalQuantity = Number((parsedBags * parsedBagWeight).toFixed(2))

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      const payload = {
        dispatch_date: dispatchDate,
        party_id: partyId,
        product_name: productName.trim(),
        number_of_bags: parsedBags,
        bag_weight: parsedBagWeight,
        lorry_number: lorryNumber.trim(),
        driver_name: driverName.trim(),
        destination: destination.trim(),
        notes: notes.trim(),
      }

      const url =
        mode === "create"
          ? "/api/dispatches"
          : `/api/dispatches/${initialData?.id}`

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
        description: `${payload.product_name} (${totalQuantity} kg) saved.`,
        type: "success",
      })
      setSubmitting(false)
      router.push("/dispatches")
      router.refresh()
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save dispatch"
      setError(msg)
      toast.add({ title: "Error", description: msg, type: "error" })
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6 pb-8">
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
            {mode === "create" ? "Add Dispatch" : "Edit Dispatch"}
          </h1>
          <p className="text-sm text-muted-foreground">
            Record product dispatch details linked to Party Management.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Dispatch Details</CardTitle>
          <CardDescription>
            Total Dispatch Quantity is automatically calculated from Number of Bags × Bag Weight.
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
              <div className="space-y-2">
                <Label htmlFor="dispatch_date">Dispatch Date *</Label>
                <DatePicker
                  id="dispatch_date"
                  value={dispatchDate}
                  onChange={setDispatchDate}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="party_id">Customer / Party Name *</Label>
                <ComboboxSelect
                  id="party_id"
                  value={partyId}
                  onValueChange={setPartyId}
                  disabled={loadingParties}
                  placeholder={loadingParties ? "Loading parties..." : "Select Customer / Party"}
                  options={parties.map((party) => ({
                    value: party.id,
                    label: `${party.party_name}${party.company_name ? ` (${party.company_name})` : ""}`,
                  }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="product_name">Product Name *</Label>
                <Input
                  id="product_name"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  placeholder="e.g. Sabudana"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="number_of_bags">Number of Bags *</Label>
                <Input
                  id="number_of_bags"
                  type="number"
                  step="1"
                  min="1"
                  value={numberOfBags}
                  onChange={(e) => setNumberOfBags(e.target.value)}
                  placeholder="e.g. 100"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="bag_weight">Bag Weight (kg) *</Label>
                <Input
                  id="bag_weight"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={bagWeight}
                  onChange={(e) => setBagWeight(e.target.value)}
                  placeholder="e.g. 45"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="total_quantity">Total Dispatch Quantity (kg)</Label>
                <Input
                  id="total_quantity"
                  type="number"
                  value={totalQuantity}
                  readOnly
                  className="bg-muted font-medium"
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

              <div className="space-y-2">
                <Label htmlFor="driver_name">Driver Name (optional)</Label>
                <Input
                  id="driver_name"
                  value={driverName}
                  onChange={(e) => setDriverName(e.target.value)}
                  placeholder="Driver name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="destination">Destination *</Label>
                <Input
                  id="destination"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="Destination city / address"
                  required
                />
              </div>

              <div className="space-y-2 sm:col-span-2 lg:col-span-3">
                <Label htmlFor="notes">Notes (optional)</Label>
                <Input
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional dispatch notes"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3">
              <Link href="/dispatches" className={buttonVariants({ variant: "outline" })}>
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
