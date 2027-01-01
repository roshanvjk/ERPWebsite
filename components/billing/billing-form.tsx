"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Loader2, Plus, Save, Trash2 } from "lucide-react"

import { BillReceipt } from "@/components/billing/bill-receipt"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ComboboxSelect } from "@/components/ui/combobox-select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "@/components/ui/toast"
import { calculateBill } from "@/lib/billing/calculations"
import type { BillRecord } from "@/lib/billing/schema"
import type { Party } from "@/lib/parties/schema"

const PRESET_MATERIALS = [
  "முள்ளுவாடி",
  "வெள்ளை தாய்லாந்து",
  "கருப்பு தாய்லாந்து",
  "வெள்ளைரோஸ்",
  "VK",
]

type BillingFormProps = {
  mode: "create" | "edit"
  weightEntryId?: string | null
  initialValues?: {
    billId?: string
    billNo?: string
    billDate?: string
    partyId?: string
    lorryNumber?: string
    material?: string
    firstWeight?: number
    lastWeight?: number
    pointRate?: number
    points?: Array<number | null> | null
    point1?: number | null
    point2?: number | null
    point3?: number | null
  }
}

export function BillingForm({ mode, weightEntryId, initialValues }: BillingFormProps) {
  const router = useRouter()
  const [parties, setParties] = React.useState<Party[]>([])
  const [materialOptions, setMaterialOptions] = React.useState<string[]>(PRESET_MATERIALS)
  const [loadingParties, setLoadingParties] = React.useState(true)
  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [savedBill, setSavedBill] = React.useState<BillRecord | null>(null)

  const initialMaterial = initialValues?.material ?? ""
  const isPresetMaterial = materialOptions.includes(initialMaterial)

  const [firstWeight, setFirstWeight] = React.useState(
    initialValues?.firstWeight !== undefined ? String(initialValues.firstWeight) : ""
  )
  const [lastWeight, setLastWeight] = React.useState(
    initialValues?.lastWeight !== undefined ? String(initialValues.lastWeight) : ""
  )
  const [lorryNumber, setLorryNumber] = React.useState(initialValues?.lorryNumber ?? "")
  const [partyId, setPartyId] = React.useState(initialValues?.partyId ?? "")
  const [materialSelect, setMaterialSelect] = React.useState(
    initialMaterial ? (isPresetMaterial ? initialMaterial : "Other") : ""
  )
  const [customMaterial, setCustomMaterial] = React.useState(
    initialMaterial && !isPresetMaterial ? initialMaterial : ""
  )
  const [pointRate, setPointRate] = React.useState(
    initialValues?.pointRate !== undefined ? String(initialValues.pointRate) : ""
  )
  const [points, setPoints] = React.useState<string[]>(() => {
    if (initialValues?.points && initialValues.points.length > 0) {
      return initialValues.points
        .slice(0, 6)
        .map((p) => (p !== null && p !== undefined ? String(p) : ""))
    }
    const legacy = [initialValues?.point1, initialValues?.point2, initialValues?.point3].filter(
      (p) => p !== null && p !== undefined
    )
    if (legacy.length > 0) {
      return legacy.map((p) => String(p))
    }
    return ["", "", ""]
  })

  const [hasSecondMaterial, setHasSecondMaterial] = React.useState(false)
  const [mat1NetWeight, setMat1NetWeight] = React.useState("")
  const [mat2Select, setMat2Select] = React.useState("")
  const [mat2Custom, setMat2Custom] = React.useState("")
  const [mat2NetWeight, setMat2NetWeight] = React.useState("")
  const [mat2PointRate, setMat2PointRate] = React.useState("")
  const [mat2Points, setMat2Points] = React.useState<string[]>(["", "", ""])

  React.useEffect(() => {
    let active = true
    async function loadInitialData() {
      setLoadingParties(true)
      try {
        const [partiesRes, configRes] = await Promise.all([
          fetch("/api/parties?status=active", { cache: "no-store" }),
          fetch("/api/configs?screen_name=material", { cache: "no-store" }),
        ])
        const partiesData = await partiesRes.json()
        const configData = await configRes.json()
        if (!active) return
        if (partiesRes.ok) {
          setParties(partiesData.parties ?? [])
        }
        if (configRes.ok && Array.isArray(configData.config?.value)) {
          const loadedMaterials = configData.config.value as string[]
          setMaterialOptions(loadedMaterials)
          if (initialMaterial) {
            if (loadedMaterials.includes(initialMaterial)) {
              setMaterialSelect(initialMaterial)
              setCustomMaterial("")
            } else {
              setMaterialSelect("Other")
              setCustomMaterial(initialMaterial)
            }
          }
        }
      } finally {
        if (active) setLoadingParties(false)
      }
    }
    void loadInitialData()
    return () => {
      active = false
    }
  }, [initialMaterial])

  const resolvedMaterial =
    materialSelect === "Other" ? customMaterial.trim() : materialSelect.trim()

  const parsedFirst = Number(firstWeight) || 0
  const parsedLast = Number(lastWeight) || 0
  const totalGross = Math.max(0, Number((parsedFirst - parsedLast).toFixed(2)))
  const parsedRate = Number(pointRate) || 0
  const parsedPoints = points.map((p) => (p.trim() === "" ? null : Number(p)))

  const resolvedMat2 = mat2Select === "Other" ? mat2Custom.trim() : mat2Select.trim()
  const parsedMat1Net = Number(mat1NetWeight) || 0
  const parsedMat2Net =
    mat2NetWeight.trim() !== ""
      ? Number(mat2NetWeight) || 0
      : Math.max(0, Number((totalGross - parsedMat1Net).toFixed(2)))
  const parsedMat2Rate = Number(mat2PointRate) || 0
  const parsedMat2Points = mat2Points.map((p) => (p.trim() === "" ? null : Number(p)))

  const liveCalc = hasSecondMaterial
    ? (() => {
        const c1 = calculateBill({
          firstWeight: parsedMat1Net,
          lastWeight: 0,
          pointRate: parsedRate,
          points: parsedPoints,
        })
        const c2 = calculateBill({
          firstWeight: parsedMat2Net,
          lastWeight: 0,
          pointRate: parsedMat2Rate,
          points: parsedMat2Points,
        })
        return {
          averagePoint: c1.averagePoint,
          grossWeight: totalGross,
          sandDeduction: Number((c1.sandDeduction + c2.sandDeduction).toFixed(2)),
          sandReducedWeight: Number((c1.sandReducedWeight + c2.sandReducedWeight).toFixed(2)),
          pointValue: Number((c1.pointValue + c2.pointValue).toFixed(2)),
          pushWagesDeduction: Number((c1.pushWagesDeduction + c2.pushWagesDeduction).toFixed(2)),
          afterPushWages: Number((c1.afterPushWages + c2.afterPushWages).toFixed(2)),
          weightWagesDeduction: Number((c1.weightWagesDeduction + c2.weightWagesDeduction).toFixed(2)),
          afterWeightWages: Number((c1.afterWeightWages + c2.afterWeightWages).toFixed(2)),
          commission: Number((c1.commission + c2.commission).toFixed(2)),
          totalAmount: Number((c1.totalAmount + c2.totalAmount).toFixed(2)),
          bags: Number((c1.bags + c2.bags).toFixed(2)),
        }
      })()
    : calculateBill({
        firstWeight: parsedFirst,
        lastWeight: parsedLast,
        pointRate: parsedRate,
        points: parsedPoints,
      })

  const selectedParty = parties.find((p) => p.id === partyId)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)

    if (!partyId) {
      setError("Please select a Party.")
      toast.add({ title: "Please select a Party", type: "error" })
      return
    }
    if (!resolvedMaterial) {
      setError("Please select or enter a Material.")
      toast.add({ title: "Please select or enter a Material", type: "error" })
      return
    }
    if (hasSecondMaterial && !resolvedMat2) {
      setError("Please select or enter the 2nd Material.")
      toast.add({ title: "Please select or enter the 2nd Material", type: "error" })
      return
    }

    setSubmitting(true)
    try {
      const payload = {
        weight_entry_id: weightEntryId ?? null,
        party_id: partyId,
        lorry_number: lorryNumber.trim(),
        material: hasSecondMaterial
          ? `${resolvedMaterial} + ${resolvedMat2}`
          : resolvedMaterial,
        first_weight: parsedFirst,
        last_weight: parsedLast,
        point_rate: parsedRate,
        points: parsedPoints,
        ...(hasSecondMaterial
          ? {
              items: [
                {
                  material: resolvedMaterial,
                  net_weight: parsedMat1Net,
                  point_rate: parsedRate,
                  points: parsedPoints,
                },
                {
                  material: resolvedMat2,
                  net_weight: parsedMat2Net,
                  point_rate: parsedMat2Rate,
                  points: parsedMat2Points,
                },
              ],
            }
          : {}),
      }

      const url =
        mode === "create"
          ? "/api/bills"
          : `/api/bills/${initialValues?.billId}`

      const res = await fetch(url, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const data = await res.json()
      if (!res.ok) {
        const msg = data.error || "Failed to save bill"
        setError(msg)
        toast.add({ title: "Failed to save bill", description: msg, type: "error" })
        setSubmitting(false)
        return
      }

      setSavedBill(data.bill)
      setSubmitting(false)

      if (mode === "create") {
        const notif = data.notification
        let notifDesc = `Bill ${data.bill?.bill_no ?? ""} saved.`
        if (notif?.enabled && notif.recipients?.length > 0) {
          notifDesc += notif.providerConfigured
            ? ` Notification sent to ${notif.recipients.length} recipient(s).`
            : ` Notification configured for ${notif.recipients.join(", ")} (set Twilio env vars to dispatch).`
        }
        toast.add({
          title: "Bill created",
          description: notifDesc,
          type: "success",
        })
        router.push("/weights")
        router.refresh()
        return
      }

      toast.add({
        title: "Bill updated",
        description: `Bill ${data.bill?.bill_no ?? ""} updated successfully.`,
        type: "success",
      })
      router.refresh()
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save bill"
      setError(msg)
      toast.add({ title: "Error", description: msg, type: "error" })
      setSubmitting(false)
    }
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
            <h1 className="text-2xl font-semibold tracking-tight">
              {mode === "create" ? "Create Purchase Bill" : `Edit Bill ${initialValues?.billNo ?? ""}`}
            </h1>
            <p className="text-sm text-muted-foreground">
              Weight-based raw material purchase entry linked to Party Management.
            </p>
          </div>
        </div>
      </div>

      <Card className="print:hidden">
        <CardHeader>
          <CardTitle>Billing Inputs</CardTitle>
          <CardDescription>
            Enter weights, party, material, point rate, and points to calculate and save the bill.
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
                <Label htmlFor="first_weight">First Weight *</Label>
                <Input
                  id="first_weight"
                  type="number"
                  step="0.01"
                  value={firstWeight}
                  onChange={(e) => setFirstWeight(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="last_weight">Last Weight *</Label>
                <Input
                  id="last_weight"
                  type="number"
                  step="0.01"
                  value={lastWeight}
                  onChange={(e) => setLastWeight(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="lorry_number">Lorry Number *</Label>
                <Input
                  id="lorry_number"
                  value={lorryNumber}
                  onChange={(e) => setLorryNumber(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="party_id">Party (Vendor / Broker) *</Label>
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
                <Label htmlFor="material">Material *</Label>
                <ComboboxSelect
                  id="material"
                  value={materialSelect}
                  onValueChange={(val) => {
                    setMaterialSelect(val)
                    if (val !== "Other") setCustomMaterial("")
                  }}
                  placeholder="Select Material"
                  options={[
                    ...materialOptions.map((mat) => ({ value: mat, label: mat })),
                    { value: "Other", label: "Other" },
                  ]}
                />
                {materialSelect === "Other" && (
                  <Input
                    value={customMaterial}
                    onChange={(e) => setCustomMaterial(e.target.value)}
                    placeholder="Enter custom material"
                    required
                  />
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="point_rate">Point Rate *</Label>
                <Input
                  id="point_rate"
                  type="number"
                  step="0.01"
                  value={pointRate}
                  onChange={(e) => setPointRate(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2 sm:col-span-2 lg:col-span-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Label>
                    {hasSecondMaterial
                      ? `Material 1 Net Weight & Points (Total Gross: ${totalGross})`
                      : "Points (Min 1, Max 6)"}
                  </Label>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        if (!hasSecondMaterial) {
                          setHasSecondMaterial(true)
                          const half = Number((totalGross / 2).toFixed(2))
                          setMat1NetWeight(String(half))
                          setMat2NetWeight(String(Number((totalGross - half).toFixed(2))))
                        } else {
                          setHasSecondMaterial(false)
                        }
                      }}
                    >
                      {hasSecondMaterial ? "Remove 2nd Material" : "+ Add 2nd Material"}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        if (points.length < 6) setPoints((prev) => [...prev, ""])
                      }}
                      disabled={points.length >= 6}
                    >
                      <Plus className="mr-1.5 h-3.5 w-3.5" />
                      Add Point
                    </Button>
                  </div>
                </div>

                {hasSecondMaterial && (
                  <div className="grid gap-3 pb-2 sm:grid-cols-2 lg:grid-cols-3">
                    <div className="space-y-1">
                      <Label htmlFor="mat1_net_weight" className="text-xs text-muted-foreground">
                        Material 1 Net Weight *
                      </Label>
                      <Input
                        id="mat1_net_weight"
                        type="number"
                        step="0.01"
                        value={mat1NetWeight}
                        onChange={(e) => {
                          const val = e.target.value
                          setMat1NetWeight(val)
                          const rem = Math.max(0, Number((totalGross - (Number(val) || 0)).toFixed(2)))
                          setMat2NetWeight(String(rem))
                        }}
                        required
                      />
                    </div>
                  </div>
                )}
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {points.map((pt, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div className="flex-1 space-y-1">
                        <Label htmlFor={`point_${index + 1}`} className="text-xs text-muted-foreground">
                          Point {index + 1}
                        </Label>
                        <Input
                          id={`point_${index + 1}`}
                          type="number"
                          step="0.01"
                          value={pt}
                          onChange={(e) => {
                            const val = e.target.value
                            setPoints((prev) => prev.map((item, i) => (i === index ? val : item)))
                          }}
                        />
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="mt-5 shrink-0"
                        disabled={points.length <= 1}
                        onClick={() => {
                          if (points.length > 1) {
                            setPoints((prev) => prev.filter((_, i) => i !== index))
                          }
                        }}
                        aria-label={`Remove Point ${index + 1}`}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              {hasSecondMaterial && (
                <div className="space-y-4 rounded-lg border p-4 sm:col-span-2 lg:col-span-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-base font-medium">2nd Material Details</Label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        if (mat2Points.length < 6) setMat2Points((prev) => [...prev, ""])
                      }}
                      disabled={mat2Points.length >= 6}
                    >
                      <Plus className="mr-1.5 h-3.5 w-3.5" />
                      Add Point
                    </Button>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="space-y-2">
                      <Label htmlFor="mat2_select">2nd Material *</Label>
                      <ComboboxSelect
                        id="mat2_select"
                        value={mat2Select}
                        onValueChange={(val) => {
                          setMat2Select(val)
                          if (val !== "Other") setMat2Custom("")
                        }}
                        placeholder="Select Material"
                        options={[
                          ...materialOptions.map((mat) => ({ value: mat, label: mat })),
                          { value: "Other", label: "Other" },
                        ]}
                      />
                      {mat2Select === "Other" && (
                        <Input
                          value={mat2Custom}
                          onChange={(e) => setMat2Custom(e.target.value)}
                          placeholder="Enter custom material"
                          required
                        />
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="mat2_net_weight">2nd Material Net Weight *</Label>
                      <Input
                        id="mat2_net_weight"
                        type="number"
                        step="0.01"
                        value={mat2NetWeight}
                        onChange={(e) => setMat2NetWeight(e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="mat2_point_rate">2nd Material Point Rate *</Label>
                      <Input
                        id="mat2_point_rate"
                        type="number"
                        step="0.01"
                        value={mat2PointRate}
                        onChange={(e) => setMat2PointRate(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {mat2Points.map((pt, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <div className="flex-1 space-y-1">
                          <Label
                            htmlFor={`mat2_point_${index + 1}`}
                            className="text-xs text-muted-foreground"
                          >
                            Point {index + 1}
                          </Label>
                          <Input
                            id={`mat2_point_${index + 1}`}
                            type="number"
                            step="0.01"
                            value={pt}
                            onChange={(e) => {
                              const val = e.target.value
                              setMat2Points((prev) =>
                                prev.map((item, i) => (i === index ? val : item))
                              )
                            }}
                          />
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="mt-5 shrink-0"
                          disabled={mat2Points.length <= 1}
                          onClick={() => {
                            if (mat2Points.length > 1) {
                              setMat2Points((prev) => prev.filter((_, i) => i !== index))
                            }
                          }}
                          aria-label={`Remove 2nd Material Point ${index + 1}`}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-3">
              <Link href="/billing" className={buttonVariants({ variant: "outline" })}>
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
                    {mode === "create" ? "Calculate & Save Bill" : "Update Bill"}
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {(firstWeight !== "" || lastWeight !== "") && (
        <BillReceipt
          data={{
            billNo: savedBill?.bill_no ?? initialValues?.billNo,
            billDate: savedBill?.bill_date ?? initialValues?.billDate ?? new Date().toISOString(),
            partyName: selectedParty?.party_name ?? savedBill?.parties?.party_name ?? "-",
            lorryNumber: lorryNumber || "-",
            material: resolvedMaterial || "-",
            firstWeight: parsedFirst,
            lastWeight: parsedLast,
            pointRate: parsedRate,
            points: parsedPoints,
            items: hasSecondMaterial
              ? [
                  {
                    material: resolvedMaterial || "Material 1",
                    net_weight: parsedMat1Net,
                    point_rate: parsedRate,
                    points: parsedPoints,
                  },
                  {
                    material: resolvedMat2 || "Material 2",
                    net_weight: parsedMat2Net,
                    point_rate: parsedMat2Rate,
                    points: parsedMat2Points,
                  },
                ]
              : null,
            calc: liveCalc,
          }}
        />
      )}
    </div>
  )
}
