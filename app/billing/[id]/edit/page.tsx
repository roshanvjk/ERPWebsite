"use client"

import * as React from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { Loader2 } from "lucide-react"

import { BillingForm } from "@/components/billing/billing-form"
import { buttonVariants } from "@/components/ui/button"
import type { BillRecord } from "@/lib/billing/schema"

export default function EditBillPage() {
  const params = useParams<{ id: string }>()
  const id = params?.id

  const [bill, setBill] = React.useState<BillRecord | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!id) return
    let active = true

    async function loadBill() {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch(`/api/bills/${id}`, { cache: "no-store" })
        const data = await res.json()
        if (!active) return
        if (!res.ok) {
          setError(data.error || "Failed to load bill")
        } else {
          setBill(data.bill)
        }
      } catch (err) {
        if (!active) return
        setError(err instanceof Error ? err.message : "Failed to load bill")
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadBill()
    return () => {
      active = false
    }
  }, [id])

  if (loading) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-muted-foreground">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Loading bill...
      </div>
    )
  }

  if (error || !bill) {
    return (
      <div className="space-y-4">
        <div className="rounded-md border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error || "Bill not found"}
        </div>
        <Link href="/billing" className={buttonVariants({ variant: "outline" })}>
          Back to Billing History
        </Link>
      </div>
    )
  }

  return (
    <BillingForm
      mode="edit"
      weightEntryId={bill.weight_entry_id}
      initialValues={{
        billId: bill.id,
        billNo: bill.bill_no,
        billDate: bill.bill_date,
        partyId: bill.party_id,
        lorryNumber: bill.lorry_number,
        material: bill.material,
        firstWeight: Number(bill.first_weight),
        lastWeight: Number(bill.last_weight),
        pointRate: Number(bill.point_rate),
        points: bill.points,
        point1: bill.point1,
        point2: bill.point2,
        point3: bill.point3,
      }}
    />
  )
}
