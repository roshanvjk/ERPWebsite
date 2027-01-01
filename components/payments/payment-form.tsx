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
import type { Party } from "@/lib/parties/schema"
import {
  PAYMENT_METHODS,
  PAYMENT_TYPES,
  REFERENCE_TYPES,
  type PaymentRecord,
} from "@/lib/payments/schema"

type PaymentFormProps = {
  mode: "create" | "edit"
  initialData?: PaymentRecord
}

export function PaymentForm({ mode, initialData }: PaymentFormProps) {
  const router = useRouter()
  const [parties, setParties] = React.useState<Party[]>([])
  const [loadingParties, setLoadingParties] = React.useState(true)
  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const [paymentDate, setPaymentDate] = React.useState(
    initialData?.payment_date ?? new Date().toISOString().slice(0, 10)
  )
  const [partyId, setPartyId] = React.useState(initialData?.party_id ?? "")
  const [paymentType, setPaymentType] = React.useState<PaymentRecord["payment_type"]>(
    initialData?.payment_type ?? "Paid"
  )
  const [amount, setAmount] = React.useState(
    initialData ? String(initialData.amount) : ""
  )
  const [paymentMethod, setPaymentMethod] = React.useState<PaymentRecord["payment_method"]>(
    initialData?.payment_method ?? "Cash"
  )
  const [transactionRef, setTransactionRef] = React.useState(
    initialData?.transaction_ref ?? ""
  )
  const [referenceType, setReferenceType] = React.useState<PaymentRecord["reference_type"]>(
    initialData?.reference_type ?? "Bill"
  )
  const [referenceNo, setReferenceNo] = React.useState(initialData?.reference_no ?? "")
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

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      const payload = {
        payment_date: paymentDate,
        party_id: partyId,
        payment_type: paymentType,
        amount: Number(amount),
        payment_method: paymentMethod,
        transaction_ref: transactionRef.trim(),
        reference_type: referenceType,
        reference_no: referenceNo.trim(),
        notes: notes.trim(),
      }

      const url =
        mode === "create"
          ? "/api/payments"
          : `/api/payments/${initialData?.id}`

      const res = await fetch(url, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const data = await res.json()
      if (!res.ok) {
        const msg = data.error || "Failed to save payment"
        setError(msg)
        toast.add({ title: "Save failed", description: msg, type: "error" })
        setSubmitting(false)
        return
      }

      toast.add({
        title: mode === "create" ? "Payment recorded" : "Payment updated",
        description: `${data.payment?.payment_no ?? ""} (${payload.payment_type} ₹${payload.amount.toLocaleString()}) saved.`,
        type: "success",
      })
      setSubmitting(false)
      router.push("/payments")
      router.refresh()
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save payment"
      setError(msg)
      toast.add({ title: "Error", description: msg, type: "error" })
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6 pb-8">
      <div className="flex items-center gap-3">
        <Link
          href="/payments"
          aria-label="Back to Payment Management"
          className={buttonVariants({ variant: "outline", size: "icon" })}
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {mode === "create" ? "Add Payment" : `Edit Payment ${initialData?.payment_no ?? ""}`}
          </h1>
          <p className="text-sm text-muted-foreground">
            Record full or partial payments linked to Party Management.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Payment Details</CardTitle>
          <CardDescription>
            Payment ID is auto-generated. Duplicate transaction references for the same party are prevented.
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
                <Label htmlFor="payment_date">Payment Date *</Label>
                <DatePicker
                  id="payment_date"
                  value={paymentDate}
                  onChange={setPaymentDate}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="party_id">Party *</Label>
                <ComboboxSelect
                  id="party_id"
                  value={partyId}
                  onValueChange={setPartyId}
                  disabled={loadingParties}
                  placeholder={loadingParties ? "Loading parties..." : "Select Party"}
                  options={parties.map((party) => ({
                    value: party.id,
                    label: `${party.party_name}${party.company_name ? ` (${party.company_name})` : ""}`,
                  }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="payment_type">Payment Type *</Label>
                <ComboboxSelect
                  id="payment_type"
                  value={paymentType}
                  onValueChange={(val) =>
                    setPaymentType((val || "Paid") as PaymentRecord["payment_type"])
                  }
                  options={PAYMENT_TYPES.map((t) => ({ value: t, label: t }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="amount">Payment Amount *</Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="payment_method">Payment Method *</Label>
                <ComboboxSelect
                  id="payment_method"
                  value={paymentMethod}
                  onValueChange={(val) =>
                    setPaymentMethod((val || "Cash") as PaymentRecord["payment_method"])
                  }
                  options={PAYMENT_METHODS.map((m) => ({ value: m, label: m }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="transaction_ref">Transaction Reference Number</Label>
                <Input
                  id="transaction_ref"
                  value={transactionRef}
                  onChange={(e) => setTransactionRef(e.target.value)}
                  placeholder="UTR / Cheque No / Ref"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="reference_type">Related Reference Type</Label>
                <ComboboxSelect
                  id="reference_type"
                  value={referenceType}
                  onValueChange={(val) =>
                    setReferenceType((val || "Other") as PaymentRecord["reference_type"])
                  }
                  options={REFERENCE_TYPES.map((rt) => ({ value: rt, label: rt }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="reference_no">Purchase / Dispatch / Bill Reference</Label>
                <Input
                  id="reference_no"
                  value={referenceNo}
                  onChange={(e) => setReferenceNo(e.target.value)}
                  placeholder="e.g. BILL001"
                />
              </div>

              <div className="space-y-2 sm:col-span-2 lg:col-span-3">
                <Label htmlFor="notes">Notes (optional)</Label>
                <Input
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Partial / full payment notes"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3">
              <Link href="/payments" className={buttonVariants({ variant: "outline" })}>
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
                    {mode === "create" ? "Save Payment" : "Update Payment"}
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
