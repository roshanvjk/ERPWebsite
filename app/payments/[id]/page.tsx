"use client"

import * as React from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { format } from "date-fns"
import { ArrowLeft, Loader2, Pencil } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { PaymentRecord } from "@/lib/payments/schema"

export default function ViewPaymentPage() {
  const params = useParams<{ id: string }>()
  const id = params?.id

  const [payment, setPayment] = React.useState<PaymentRecord | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!id) return
    let active = true

    async function loadPayment() {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch(`/api/payments/${id}`, { cache: "no-store" })
        const data = await res.json()
        if (!active) return
        if (!res.ok) {
          setError(data.error || "Failed to load payment")
        } else {
          setPayment(data.payment)
        }
      } catch (err) {
        if (!active) return
        setError(err instanceof Error ? err.message : "Failed to load payment")
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadPayment()
    return () => {
      active = false
    }
  }, [id])

  if (loading) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-muted-foreground">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Loading payment...
      </div>
    )
  }

  if (error || !payment) {
    return (
      <div className="space-y-4">
        <div className="rounded-md border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error || "Payment not found"}
        </div>
        <Link href="/payments" className={buttonVariants({ variant: "outline" })}>
          Back to Payment Management
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/payments"
            aria-label="Back to Payment Management"
            className={buttonVariants({ variant: "outline", size: "icon" })}
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-semibold tracking-tight">{payment.payment_no}</h1>
              <Badge variant={payment.payment_type === "Received" ? "default" : "secondary"}>
                {payment.payment_type}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              {payment.parties?.party_name ?? "Party"} •{" "}
              {format(new Date(payment.payment_date), "dd MMM yyyy")}
            </p>
          </div>
        </div>
        <Link
          href={`/payments/${payment.id}/edit`}
          className={buttonVariants({ variant: "outline" })}
        >
          <Pencil className="mr-2 h-4 w-4" />
          Edit Payment
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Payment Details</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Payment ID</p>
            <p className="text-sm font-medium">{payment.payment_no}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Payment Date</p>
            <p className="text-sm font-medium">
              {format(new Date(payment.payment_date), "dd MMM yyyy")}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Party</p>
            <p className="text-sm font-medium">{payment.parties?.party_name ?? "-"}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Payment Type</p>
            <p className="text-sm font-medium">{payment.payment_type}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Payment Amount</p>
            <p className="text-sm font-semibold tabular-nums">
              {Number(payment.amount).toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Payment Method</p>
            <p className="text-sm font-medium">{payment.payment_method}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">
              Transaction Reference Number
            </p>
            <p className="text-sm">{payment.transaction_ref || "-"}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Related Reference</p>
            <p className="text-sm">
              {payment.reference_no
                ? `${payment.reference_type}: ${payment.reference_no}`
                : "-"}
            </p>
          </div>
          <div className="space-y-1 sm:col-span-2 lg:col-span-3">
            <p className="text-xs font-medium text-muted-foreground">Notes</p>
            <p className="text-sm">{payment.notes || "-"}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
