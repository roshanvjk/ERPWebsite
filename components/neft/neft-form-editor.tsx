"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Eye, ImagePlus, Loader2, Printer, Save } from "lucide-react"

import { NeftPrintSheet } from "@/components/neft/neft-print-sheet"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ComboboxSelect } from "@/components/ui/combobox-select"
import { DatePicker } from "@/components/ui/date-picker"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "@/components/ui/toast"
import { numberToIndianWords } from "@/lib/neft/number-to-words"
import type { NeftFormInput, NeftFormRecord } from "@/lib/neft/schema"

type NeftFormEditorProps = {
  mode: "create" | "edit"
  initialData?: NeftFormRecord
}

const EMPTY_FORM: NeftFormInput = {
  form_date: "",
  branch_name: "",
  pan_no: "",
  amount_numeric: "",
  amount_words: "",
  payment_mode: "",
  applicant_account_no: "",
  cheque_no: "",
  cheque_date: "",
  remitter_name: "",
  applicant_address: "",
  applicant_mobile: "",
  beneficiary_name: "",
  beneficiary_account_no: "",
  beneficiary_bank_name: "",
  ifsc_code: "",
  beneficiary_branch_address: "",
  sender_to_receiver: "",
  primary_applicant_name: "",
  joint_applicant_1_name: "",
  joint_applicant_2_name: "",
}

export function NeftFormEditor({ mode, initialData }: NeftFormEditorProps) {
  const router = useRouter()
  const [form, setForm] = React.useState<NeftFormInput>(() =>
    initialData
      ? {
          form_date: initialData.form_date,
          branch_name: initialData.branch_name,
          pan_no: initialData.pan_no,
          amount_numeric: initialData.amount_numeric,
          amount_words: initialData.amount_words,
          payment_mode: initialData.payment_mode,
          applicant_account_no: initialData.applicant_account_no,
          cheque_no: initialData.cheque_no,
          cheque_date: initialData.cheque_date,
          remitter_name: initialData.remitter_name,
          applicant_address: initialData.applicant_address,
          applicant_mobile: initialData.applicant_mobile,
          beneficiary_name: initialData.beneficiary_name,
          beneficiary_account_no: initialData.beneficiary_account_no,
          beneficiary_bank_name: initialData.beneficiary_bank_name,
          ifsc_code: initialData.ifsc_code,
          beneficiary_branch_address: initialData.beneficiary_branch_address,
          sender_to_receiver: initialData.sender_to_receiver,
          primary_applicant_name: initialData.primary_applicant_name,
          joint_applicant_1_name: initialData.joint_applicant_1_name,
          joint_applicant_2_name: initialData.joint_applicant_2_name,
        }
      : EMPTY_FORM
  )

  const [showPreview, setShowPreview] = React.useState(false)
  const [submitting, setSubmitting] = React.useState(false)
  const [applicantPresets, setApplicantPresets] = React.useState<
    Array<{ account_no: string; remitter_name: string; mobile: string }>
  >([])
  const [selectedPresetIdx, setSelectedPresetIdx] = React.useState("")
  const [extracting, setExtracting] = React.useState(false)
  const [extractedList, setExtractedList] = React.useState<
    Array<{
      fileName: string
      beneficiary_name: string
      beneficiary_account_no: string
      ifsc_code: string
      beneficiary_bank_name: string
      error?: string
    }>
  >([])
  const [savingAll, setSavingAll] = React.useState(false)

  async function handleBulkImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? [])
    if (files.length === 0) return
    setExtracting(true)
    try {
      const images = await Promise.all(
        files.slice(0, 20).map(
          (file) =>
            new Promise<{ name: string; mimeType: string; base64: string }>((resolve, reject) => {
              const reader = new FileReader()
              reader.onload = () => {
                const result = String(reader.result ?? "")
                const base64 = result.includes(",") ? result.split(",")[1] : result
                resolve({
                  name: file.name,
                  mimeType: file.type || "image/jpeg",
                  base64,
                })
              }
              reader.onerror = () => reject(new Error(`Failed to read ${file.name}`))
              reader.readAsDataURL(file)
            })
        )
      )

      const res = await fetch("/api/neft-forms/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ images }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.add({
          title: "Extraction failed",
          description: data.error || "Could not extract bank details.",
          type: "error",
        })
      } else {
        setExtractedList(data.results ?? [])
        toast.add({
          title: "Extraction complete",
          description: `Processed ${data.results?.length ?? 0} image(s).`,
          type: "success",
        })
      }
    } catch (err) {
      toast.add({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to process images",
        type: "error",
      })
    } finally {
      setExtracting(false)
      e.target.value = ""
    }
  }

  async function handleSaveAllExtracted() {
    if (extractedList.length === 0) return
    setSavingAll(true)
    let savedCount = 0
    try {
      for (const item of extractedList) {
        const res = await fetch("/api/neft-forms", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...form,
            beneficiary_name: item.beneficiary_name || form.beneficiary_name,
            beneficiary_account_no: item.beneficiary_account_no || form.beneficiary_account_no,
            ifsc_code: item.ifsc_code || form.ifsc_code,
            beneficiary_bank_name: item.beneficiary_bank_name || form.beneficiary_bank_name,
          }),
        })
        if (res.ok) savedCount++
      }
      toast.add({
        title: "Bulk NEFT forms saved",
        description: `Saved ${savedCount} of ${extractedList.length} form(s).`,
        type: "success",
      })
      router.push("/neft-forms")
      router.refresh()
    } finally {
      setSavingAll(false)
    }
  }

  React.useEffect(() => {
    let active = true
    async function loadPresets() {
      try {
        const res = await fetch("/api/configs?screen_name=neft_applicants", {
          cache: "no-store",
        })
        const data = await res.json()
        if (active && res.ok && Array.isArray(data.config?.value)) {
          setApplicantPresets(data.config.value)
        }
      } catch {
        // Ignore
      }
    }
    void loadPresets()
    return () => {
      active = false
    }
  }, [])

  function updateField<K extends keyof NeftFormInput>(key: K, value: NeftFormInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    try {
      const url =
        mode === "create" ? "/api/neft-forms" : `/api/neft-forms/${initialData?.id}`
      const res = await fetch(url, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.add({
          title: "Save failed",
          description: data.error || "Could not save NEFT form.",
          type: "error",
        })
      } else {
        toast.add({
          title: mode === "create" ? "NEFT form saved" : "NEFT form updated",
          description: `${data.form?.form_no ?? ""} saved.`,
          type: "success",
        })
        setSubmitting(false)
        router.push(`/neft-forms/${data.form?.id ?? initialData?.id}`)
        router.refresh()
        return
      }
    } catch (err) {
      toast.add({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to save form",
        type: "error",
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div className="flex items-center gap-3">
          <Link
            href="/neft-forms"
            aria-label="Back to NEFT Forms"
            className={buttonVariants({ variant: "outline", size: "icon" })}
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              {mode === "create"
                ? "New Bank NEFT / RTGS Form"
                : `Edit ${initialData?.form_no ?? "NEFT Form"}`}
            </h1>
            <p className="text-sm text-muted-foreground">
              Enter only the fields you need; other fields remain blank on the A4 sheet.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setShowPreview((p) => !p)}
          >
            <Eye className="mr-2 h-4 w-4" />
            {showPreview ? "Hide Preview" : "Print Preview"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setShowPreview(true)
              setTimeout(() => window.print(), 100)
            }}
          >
            <Printer className="mr-2 h-4 w-4" />
            Print A4
          </Button>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6 print:hidden">
        {mode === "create" && (
          <Card>
            <CardHeader>
              <CardTitle>Bulk Image Upload (Auto-Extract Bank Details)</CardTitle>
              <CardDescription>
                Upload one or more bank passbook / cheque / screenshot images to extract Account
                Number, IFSC Code, Account Holder Name, and Bank Name.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <Label
                  htmlFor="bulk_images"
                  className={buttonVariants({ variant: "outline", className: "cursor-pointer" })}
                >
                  {extracting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Extracting...
                    </>
                  ) : (
                    <>
                      <ImagePlus className="mr-2 h-4 w-4" />
                      Select Bulk Images
                    </>
                  )}
                </Label>
                <input
                  id="bulk_images"
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={extracting}
                  onChange={handleBulkImageUpload}
                  className="hidden"
                />
                {extractedList.length > 0 && (
                  <Button
                    type="button"
                    onClick={handleSaveAllExtracted}
                    disabled={savingAll}
                  >
                    {savingAll ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Saving All...
                      </>
                    ) : (
                      `Save All (${extractedList.length}) as NEFT Forms`
                    )}
                  </Button>
                )}
              </div>

              {extractedList.length > 0 && (
                <div className="divide-y rounded-md border">
                  {extractedList.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col gap-2 p-3 text-xs sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="space-y-0.5">
                        <p className="font-semibold">{item.fileName}</p>
                        {item.error ? (
                          <p className="text-destructive">{item.error}</p>
                        ) : (
                          <p className="text-muted-foreground">
                            Name: <span className="text-foreground">{item.beneficiary_name || "-"}</span>{" "}
                            • Acc: <span className="text-foreground">{item.beneficiary_account_no || "-"}</span>{" "}
                            • IFSC: <span className="text-foreground">{item.ifsc_code || "-"}</span>{" "}
                            • Bank: <span className="text-foreground">{item.beneficiary_bank_name || "-"}</span>
                          </p>
                        )}
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setForm((prev) => ({
                            ...prev,
                            beneficiary_name: item.beneficiary_name || prev.beneficiary_name,
                            beneficiary_account_no:
                              item.beneficiary_account_no || prev.beneficiary_account_no,
                            ifsc_code: item.ifsc_code || prev.ifsc_code,
                            beneficiary_bank_name:
                              item.beneficiary_bank_name || prev.beneficiary_bank_name,
                          }))
                          toast.add({
                            title: "Filled into form",
                            description: `Loaded details from ${item.fileName}.`,
                            type: "success",
                          })
                        }}
                      >
                        Fill into Form
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Header &amp; Transfer Details</CardTitle>
            <CardDescription>Branch, date, PAN, amount, and payment mode.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="branch_name">Branch Name</Label>
              <Input
                id="branch_name"
                value={form.branch_name}
                onChange={(e) => updateField("branch_name", e.target.value)}
                placeholder="Branch name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="form_date">Date</Label>
              <DatePicker
                id="form_date"
                value={form.form_date}
                onChange={(val) => updateField("form_date", val)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="pan_no">PAN No (10 chars)</Label>
              <Input
                id="pan_no"
                maxLength={10}
                value={form.pan_no}
                onChange={(e) => updateField("pan_no", e.target.value.toUpperCase())}
                placeholder="ABCDE1234F"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount_numeric">Amount (₹)</Label>
              <Input
                id="amount_numeric"
                value={form.amount_numeric}
                onChange={(e) => {
                  const val = e.target.value
                  setForm((prev) => ({
                    ...prev,
                    amount_numeric: val,
                    amount_words: numberToIndianWords(val),
                  }))
                }}
                placeholder="e.g. 50000"
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="amount_words">Amount in Words (Auto)</Label>
              <Input
                id="amount_words"
                value={form.amount_words}
                disabled
                className="bg-muted"
                placeholder="Automatically generated from amount"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="payment_mode">Payment Mode</Label>
              <ComboboxSelect
                id="payment_mode"
                value={form.payment_mode}
                onValueChange={(val) =>
                  updateField("payment_mode", val as NeftFormInput["payment_mode"])
                }
                placeholder="Select mode"
                options={[
                  { value: "Cash", label: "Cash" },
                  { value: "Cheque", label: "Cheque" },
                  { value: "Debit", label: "Debit my/our account" },
                ]}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Details of Applicant (Remitter)</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {applicantPresets.length > 0 && (
              <div className="space-y-2 sm:col-span-2 lg:col-span-3">
                <Label htmlFor="applicant_preset">Select Saved Applicant (from Configs)</Label>
                <ComboboxSelect
                  id="applicant_preset"
                  value={selectedPresetIdx}
                  onValueChange={(idx) => {
                    setSelectedPresetIdx(idx)
                    const preset = applicantPresets[Number(idx)]
                    if (preset) {
                      setForm((prev) => ({
                        ...prev,
                        applicant_account_no: preset.account_no || prev.applicant_account_no,
                        remitter_name: preset.remitter_name || prev.remitter_name,
                        applicant_mobile: preset.mobile || prev.applicant_mobile,
                      }))
                    }
                  }}
                  placeholder="Select saved applicant preset..."
                  options={applicantPresets.map((p, idx) => ({
                    value: String(idx),
                    label: `${p.remitter_name || "Remitter"} • ${p.account_no || "-"} • ${p.mobile || "-"}`,
                  }))}
                />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="applicant_account_no">Account Number (16 digits)</Label>
              <Input
                id="applicant_account_no"
                maxLength={16}
                value={form.applicant_account_no}
                onChange={(e) => updateField("applicant_account_no", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cheque_no">Cheque Number (8 digits)</Label>
              <Input
                id="cheque_no"
                maxLength={8}
                value={form.cheque_no}
                onChange={(e) => updateField("cheque_no", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cheque_date">Cheque Date</Label>
              <DatePicker
                id="cheque_date"
                value={form.cheque_date}
                onChange={(val) => updateField("cheque_date", val)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="remitter_name">Remitter&apos;s Name (22 chars)</Label>
              <Input
                id="remitter_name"
                maxLength={22}
                value={form.remitter_name}
                onChange={(e) => updateField("remitter_name", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="applicant_mobile">Mobile / Other Number (10 digits)</Label>
              <Input
                id="applicant_mobile"
                maxLength={10}
                value={form.applicant_mobile}
                onChange={(e) => updateField("applicant_mobile", e.target.value)}
              />
            </div>

            <div className="space-y-2 sm:col-span-2 lg:col-span-3">
              <Label htmlFor="applicant_address">Address (up to 44 chars)</Label>
              <Input
                id="applicant_address"
                maxLength={44}
                value={form.applicant_address}
                onChange={(e) => updateField("applicant_address", e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Details of Beneficiary</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="beneficiary_name">Beneficiary&apos;s Name (22 chars)</Label>
              <Input
                id="beneficiary_name"
                maxLength={22}
                value={form.beneficiary_name}
                onChange={(e) => updateField("beneficiary_name", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="beneficiary_account_no">Account Number (16 digits)</Label>
              <Input
                id="beneficiary_account_no"
                maxLength={16}
                value={form.beneficiary_account_no}
                onChange={(e) => updateField("beneficiary_account_no", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="ifsc_code">IFSC Code (11 chars)</Label>
              <Input
                id="ifsc_code"
                maxLength={11}
                value={form.ifsc_code}
                onChange={(e) => updateField("ifsc_code", e.target.value.toUpperCase())}
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="beneficiary_bank_name">Bank Name (up to 44 chars)</Label>
              <Input
                id="beneficiary_bank_name"
                maxLength={44}
                value={form.beneficiary_bank_name}
                onChange={(e) => updateField("beneficiary_bank_name", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="beneficiary_branch_address">Branch Address (22 chars)</Label>
              <Input
                id="beneficiary_branch_address"
                maxLength={22}
                value={form.beneficiary_branch_address}
                onChange={(e) => updateField("beneficiary_branch_address", e.target.value)}
              />
            </div>

            <div className="space-y-2 sm:col-span-2 lg:col-span-3">
              <Label htmlFor="sender_to_receiver">Sender to Receiver Information (if any)</Label>
              <Input
                id="sender_to_receiver"
                value={form.sender_to_receiver}
                onChange={(e) => updateField("sender_to_receiver", e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Customer Signature Names (Optional)</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="primary_applicant_name">Primary Applicant Name</Label>
              <Input
                id="primary_applicant_name"
                value={form.primary_applicant_name}
                onChange={(e) => updateField("primary_applicant_name", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="joint_applicant_1_name">Joint Applicant 1 Name</Label>
              <Input
                id="joint_applicant_1_name"
                value={form.joint_applicant_1_name}
                onChange={(e) => updateField("joint_applicant_1_name", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="joint_applicant_2_name">Joint Applicant 2 Name</Label>
              <Input
                id="joint_applicant_2_name"
                value={form.joint_applicant_2_name}
                onChange={(e) => updateField("joint_applicant_2_name", e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center justify-end gap-3">
          <Link href="/neft-forms" className={buttonVariants({ variant: "outline" })}>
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
                {mode === "create" ? "Save Form" : "Update Form"}
              </>
            )}
          </Button>
        </div>
      </form>

      {showPreview && (
        <div className="overflow-x-auto rounded-lg border bg-neutral-200 p-4 print:border-0 print:bg-white print:p-0">
          <NeftPrintSheet data={form} />
        </div>
      )}
    </div>
  )
}
