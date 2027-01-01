"use client"

import * as React from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { ArrowLeft, Loader2, Pencil, Power } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { Party } from "@/lib/parties/schema"

function DetailItem({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="space-y-1">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="text-sm">{value || "-"}</p>
    </div>
  )
}

export default function ViewPartyPage() {
  const params = useParams<{ id: string }>()
  const id = params?.id

  const [party, setParty] = React.useState<Party | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [toggling, setToggling] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!id) return
    let active = true

    async function loadParty() {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch(`/api/parties/${id}`, { cache: "no-store" })
        const data = await res.json()
        if (!active) return
        if (!res.ok) {
          setError(data.error || "Failed to load party")
        } else {
          setParty(data.party)
        }
      } catch (err) {
        if (!active) return
        setError(err instanceof Error ? err.message : "Failed to load party")
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadParty()
    return () => {
      active = false
    }
  }, [id])

  async function handleToggleActive() {
    if (!party) return
    setToggling(true)
    setError(null)
    try {
      const res = await fetch(`/api/parties/${party.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !party.is_active }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Failed to update status")
      } else {
        setParty(data.party)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status")
    } finally {
      setToggling(false)
    }
  }

  if (loading) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-muted-foreground">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Loading party details...
      </div>
    )
  }

  if (error || !party) {
    return (
      <div className="space-y-4">
        <div className="rounded-md border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error || "Party not found"}
        </div>
        <Link href="/parties" className={buttonVariants({ variant: "outline" })}>
          Back to Party Management
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/parties"
            aria-label="Back to party listing"
            className={buttonVariants({ variant: "outline", size: "icon" })}
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-semibold tracking-tight">{party.party_name}</h1>
              <Badge variant={party.is_active ? "default" : "secondary"}>
                {party.is_active ? "Active" : "Inactive"}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              {party.company_name || "Unified Vendor / Broker Party Record"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleToggleActive} disabled={toggling}>
            {toggling ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Power className="mr-2 h-4 w-4" />
            )}
            {party.is_active ? "Deactivate" : "Activate"}
          </Button>
          <Link href={`/parties/${party.id}/edit`} className={buttonVariants()}>
            <Pencil className="mr-2 h-4 w-4" />
            Edit Party
          </Link>
        </div>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Basic &amp; Contact Details</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <DetailItem label="Party Name" value={party.party_name} />
            <DetailItem label="Company / Business Name" value={party.company_name} />
            <DetailItem label="Contact Person Name" value={party.contact_person} />
            <DetailItem label="Mobile Number" value={party.mobile_number} />
            <DetailItem label="Alternate Phone Number" value={party.alternate_phone} />
            <DetailItem label="WhatsApp Number" value={party.whatsapp_number} />
            <DetailItem label="Email ID" value={party.email} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Address Details</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2 lg:col-span-4">
              <DetailItem label="Full Address" value={party.full_address} />
            </div>
            <DetailItem label="Street" value={party.street} />
            <DetailItem label="Area / Village" value={party.area_village} />
            <DetailItem label="City" value={party.city} />
            <DetailItem label="District" value={party.district} />
            <DetailItem label="State" value={party.state} />
            <DetailItem label="Country" value={party.country} />
            <DetailItem label="PIN / Postal Code" value={party.pin_code} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Tax &amp; Bank Details</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <DetailItem label="GST Number" value={party.gst_number} />
            <DetailItem label="PAN Number" value={party.pan_number} />
            <DetailItem label="Bank Account Holder Name" value={party.bank_account_holder} />
            <DetailItem label="Bank Account Number" value={party.bank_account_number} />
            <DetailItem label="Bank Name" value={party.bank_name} />
            <DetailItem label="Branch Name" value={party.branch_name} />
            <DetailItem label="IFSC Code" value={party.ifsc_code} />
            <DetailItem label="UPI ID" value={party.upi_id} />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
