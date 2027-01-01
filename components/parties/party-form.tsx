"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Loader2, Save } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "@/components/ui/toast"
import type { Party } from "@/lib/parties/schema"

type PartyFormProps = {
  mode: "create" | "edit"
  initialData?: Party
}

export function PartyForm({ mode, initialData }: PartyFormProps) {
  const router = useRouter()
  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const [partyName, setPartyName] = React.useState(initialData?.party_name ?? "")
  const [companyName, setCompanyName] = React.useState(initialData?.company_name ?? "")
  const [contactPerson, setContactPerson] = React.useState(initialData?.contact_person ?? "")
  const [mobileNumber, setMobileNumber] = React.useState(initialData?.mobile_number ?? "")
  const [alternatePhone, setAlternatePhone] = React.useState(initialData?.alternate_phone ?? "")
  const [whatsappNumber, setWhatsappNumber] = React.useState(initialData?.whatsapp_number ?? "")
  const [email, setEmail] = React.useState(initialData?.email ?? "")

  const [fullAddress, setFullAddress] = React.useState(initialData?.full_address ?? "")
  const [street, setStreet] = React.useState(initialData?.street ?? "")
  const [areaVillage, setAreaVillage] = React.useState(initialData?.area_village ?? "")
  const [city, setCity] = React.useState(initialData?.city ?? "")
  const [district, setDistrict] = React.useState(initialData?.district ?? "")
  const [state, setState] = React.useState(initialData?.state ?? "")
  const [country, setCountry] = React.useState(initialData?.country ?? "India")
  const [pinCode, setPinCode] = React.useState(initialData?.pin_code ?? "")

  const [gstNumber, setGstNumber] = React.useState(initialData?.gst_number ?? "")
  const [panNumber, setPanNumber] = React.useState(initialData?.pan_number ?? "")

  const [bankAccountHolder, setBankAccountHolder] = React.useState(
    initialData?.bank_account_holder ?? ""
  )
  const [bankAccountNumber, setBankAccountNumber] = React.useState(
    initialData?.bank_account_number ?? ""
  )
  const [bankName, setBankName] = React.useState(initialData?.bank_name ?? "")
  const [branchName, setBranchName] = React.useState(initialData?.branch_name ?? "")
  const [ifscCode, setIfscCode] = React.useState(initialData?.ifsc_code ?? "")
  const [upiId, setUpiId] = React.useState(initialData?.upi_id ?? "")
  const [isActive, setIsActive] = React.useState(initialData?.is_active ?? true)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      const payload = {
        party_name: partyName.trim(),
        company_name: companyName.trim(),
        contact_person: contactPerson.trim(),
        mobile_number: mobileNumber.trim(),
        alternate_phone: alternatePhone.trim(),
        whatsapp_number: whatsappNumber.trim(),
        email: email.trim(),
        full_address: fullAddress.trim(),
        street: street.trim(),
        area_village: areaVillage.trim(),
        city: city.trim(),
        district: district.trim(),
        state: state.trim(),
        country: country.trim() || "India",
        pin_code: pinCode.trim(),
        gst_number: gstNumber.trim().toUpperCase(),
        pan_number: panNumber.trim().toUpperCase(),
        bank_account_holder: bankAccountHolder.trim(),
        bank_account_number: bankAccountNumber.trim(),
        bank_name: bankName.trim(),
        branch_name: branchName.trim(),
        ifsc_code: ifscCode.trim().toUpperCase(),
        upi_id: upiId.trim(),
        is_active: isActive,
      }

      const url =
        mode === "create"
          ? "/api/parties"
          : `/api/parties/${initialData?.id}`

      const response = await fetch(url, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const data = await response.json()

      if (!response.ok) {
        const msg = data.error || "Failed to save party"
        setError(msg)
        toast.add({ title: "Failed to save party", description: msg, type: "error" })
        setSubmitting(false)
        return
      }

      toast.add({
        title: mode === "create" ? "Party added" : "Party updated",
        description: `${data.party?.party_name ?? partyName} saved.`,
        type: "success",
      })
      router.push("/parties")
      router.refresh()
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save party"
      setError(msg)
      toast.add({ title: "Error", description: msg, type: "error" })
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6 pb-8">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/parties"
            aria-label="Back to party listing"
            className={buttonVariants({ variant: "outline", size: "icon" })}
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              {mode === "create" ? "Add Party" : "Edit Party"}
            </h1>
            <p className="text-sm text-muted-foreground">
              {mode === "create"
                ? "Add a unified Vendor / Broker party record."
                : `Update details for ${initialData?.party_name ?? "party"}.`}
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="rounded-md border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Basic &amp; Contact Details</CardTitle>
            <CardDescription>Primary identification and contact numbers.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="party_name">Party Name *</Label>
              <Input
                id="party_name"
                value={partyName}
                onChange={(e) => setPartyName(e.target.value)}
                placeholder="Enter party name"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="company_name">Company / Business Name</Label>
              <Input
                id="company_name"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Company or business name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="contact_person">Contact Person Name</Label>
              <Input
                id="contact_person"
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                placeholder="Contact person"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="mobile_number">Mobile Number</Label>
              <Input
                id="mobile_number"
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                placeholder="Primary mobile number"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="alternate_phone">Alternate Phone Number</Label>
              <Input
                id="alternate_phone"
                value={alternatePhone}
                onChange={(e) => setAlternatePhone(e.target.value)}
                placeholder="Alternate phone"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="whatsapp_number">WhatsApp Number</Label>
              <Input
                id="whatsapp_number"
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                placeholder="WhatsApp number"
              />
            </div>

            <div className="space-y-2 sm:col-span-2 lg:col-span-1">
              <Label htmlFor="email">Email ID</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@example.com"
              />
            </div>

            <div className="flex items-center gap-3 pt-6">
              <Checkbox
                id="is_active"
                checked={isActive}
                onCheckedChange={(checked) => setIsActive(Boolean(checked))}
              />
              <Label htmlFor="is_active" className="cursor-pointer">
                Active Party Record
              </Label>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Address Details</CardTitle>
            <CardDescription>Location and postal information.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2 sm:col-span-2 lg:col-span-4">
              <Label htmlFor="full_address">Full Address</Label>
              <Input
                id="full_address"
                value={fullAddress}
                onChange={(e) => setFullAddress(e.target.value)}
                placeholder="Door no, building, landmark, full address"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="street">Street</Label>
              <Input
                id="street"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                placeholder="Street"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="area_village">Area / Village</Label>
              <Input
                id="area_village"
                value={areaVillage}
                onChange={(e) => setAreaVillage(e.target.value)}
                placeholder="Area or village"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="city">City</Label>
              <Input
                id="city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="district">District</Label>
              <Input
                id="district"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="District"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="state">State</Label>
              <Input
                id="state"
                value={state}
                onChange={(e) => setState(e.target.value)}
                placeholder="State"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="country">Country</Label>
              <Input
                id="country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="Country"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="pin_code">PIN / Postal Code</Label>
              <Input
                id="pin_code"
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value)}
                placeholder="PIN / Postal code"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Tax &amp; Bank Details</CardTitle>
            <CardDescription>GST, PAN, bank account, and UPI details.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="gst_number">GST Number</Label>
              <Input
                id="gst_number"
                value={gstNumber}
                onChange={(e) => setGstNumber(e.target.value)}
                placeholder="e.g. 33AAAAA0000A1Z5"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="pan_number">PAN Number</Label>
              <Input
                id="pan_number"
                value={panNumber}
                onChange={(e) => setPanNumber(e.target.value)}
                placeholder="e.g. AAAAA0000A"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="bank_account_holder">Bank Account Holder Name</Label>
              <Input
                id="bank_account_holder"
                value={bankAccountHolder}
                onChange={(e) => setBankAccountHolder(e.target.value)}
                placeholder="Account holder name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="bank_account_number">Bank Account Number</Label>
              <Input
                id="bank_account_number"
                value={bankAccountNumber}
                onChange={(e) => setBankAccountNumber(e.target.value)}
                placeholder="Account number"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="bank_name">Bank Name</Label>
              <Input
                id="bank_name"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                placeholder="Bank name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="branch_name">Branch Name</Label>
              <Input
                id="branch_name"
                value={branchName}
                onChange={(e) => setBranchName(e.target.value)}
                placeholder="Branch name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="ifsc_code">IFSC Code</Label>
              <Input
                id="ifsc_code"
                value={ifscCode}
                onChange={(e) => setIfscCode(e.target.value)}
                placeholder="e.g. SBIN0001234"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="upi_id">UPI ID</Label>
              <Input
                id="upi_id"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="name@upi"
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center justify-end gap-3">
          <Link href="/parties" className={buttonVariants({ variant: "outline" })}>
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
                {mode === "create" ? "Save Party" : "Update Party"}
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}
