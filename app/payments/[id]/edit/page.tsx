"use client"

import * as React from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { Loader2 } from "lucide-react"

import { PaymentForm } from "@/components/payments/payment-form"
import { buttonVariants } from "@/components/ui/button"
import type { PaymentRecord } from "@/lib/payments/schema"

export default function EditPaymentPage() {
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

  return <PaymentForm mode="edit" initialData={payment} />
}
