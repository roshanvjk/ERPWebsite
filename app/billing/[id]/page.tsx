"use client"

import * as React from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { ArrowLeft, Loader2, Pencil } from "lucide-react"

import { BillReceipt } from "@/components/billing/bill-receipt"
import { buttonVariants } from "@/components/ui/button"
import type { BillRecord } from "@/lib/billing/schema"

export default function ViewBillPage() {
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
    <div className="space-y-6 pb-8">
      <div className="flex items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-3">
          <Link
            href="/billing"
            aria-label="Back to billing history"
            className={buttonVariants({ variant: "outline", size: "icon" })}
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{bill.bill_no}</h1>
            <p className="text-sm text-muted-foreground">
              {bill.parties?.party_name ?? "Party"} • {bill.lorry_number}
            </p>
          </div>
        </div>
        <Link href={`/billing/${bill.id}/edit`} className={buttonVariants({ variant: "outline" })}>
          <Pencil className="mr-2 h-4 w-4" />
          Edit Bill
        </Link>
      </div>

      <BillReceipt
        data={{
          billId: bill.id,
          billNo: bill.bill_no,
          billDate: bill.bill_date,
          partyName: bill.parties?.party_name ?? "-",
          lorryNumber: bill.lorry_number,
          material: bill.material,
          firstWeight: Number(bill.first_weight),
          lastWeight: Number(bill.last_weight),
          pointRate: Number(bill.point_rate),
          points: bill.points,
          items: bill.items,
          point1: bill.point1,
          point2: bill.point2,
          point3: bill.point3,
          calc: {
            averagePoint: Number(bill.average_point),
            grossWeight: Number(bill.gross_weight),
            sandDeduction: Number(bill.sand_deduction),
            sandReducedWeight: Number(bill.sand_reduced_weight),
            pointValue: Number(bill.point_value),
            pushWagesDeduction: Number(bill.push_wages_deduction),
            afterPushWages: Number(bill.after_push_wages),
            weightWagesDeduction: Number(bill.weight_wages_deduction),
            afterWeightWages: Number(bill.after_weight_wages),
            commission: Number(bill.commission),
            totalAmount: Number(bill.total_amount),
            bags: Number(bill.bags),
          },
        }}
      />
    </div>
  )
}
