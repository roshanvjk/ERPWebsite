"use client"

import * as React from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { AlertCircle, Loader2, Scale } from "lucide-react"

import { BillingForm } from "@/components/billing/billing-form"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { WeightEntry } from "@/lib/weights/schema"

export default function NewBillPage() {
  const searchParams = useSearchParams()
  const weightId = searchParams.get("weightId")

  const [weightEntry, setWeightEntry] = React.useState<WeightEntry | null>(null)
  const [loading, setLoading] = React.useState(Boolean(weightId))
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!weightId) {
      setLoading(false)
      return
    }

    let active = true
    async function loadWeight() {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch(`/api/weights/${weightId}`, { cache: "no-store" })
        const data = await res.json()
        if (!active) return
        if (!res.ok || !data.entry) {
          setError(data.error || "Weight entry not found")
        } else {
          setWeightEntry(data.entry)
        }
      } catch (err) {
        if (!active) return
        setError(err instanceof Error ? err.message : "Failed to load weight entry")
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadWeight()
    return () => {
      active = false
    }
  }, [weightId])

  if (loading) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-muted-foreground">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Loading weight entry...
      </div>
    )
  }

  if (!weightId || error || !weightEntry) {
    return (
      <div className="mx-auto max-w-lg py-12">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2 text-destructive">
              <AlertCircle className="h-5 w-5" />
              <CardTitle>Weight Entry Required</CardTitle>
            </div>
            <CardDescription>
              {error ||
                "Direct bill creation is not allowed. Please select a weight entry from Weight Management to create a bill."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/weights" className={buttonVariants()}>
              <Scale className="mr-2 h-4 w-4" />
              Go to Weight Management
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <BillingForm
      mode="create"
      weightEntryId={weightEntry.id}
      initialValues={{
        lorryNumber: weightEntry.lorry_no,
        material: weightEntry.material,
        firstWeight: Number(weightEntry.first_weight),
        lastWeight: Number(weightEntry.second_weight),
      }}
    />
  )
}
