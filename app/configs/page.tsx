"use client"

import * as React from "react"
import { Loader2, Plus, Save, Trash2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"

const DEFAULT_MATERIALS = [
  "முள்ளுவாடி",
  "வெள்ளை தாய்லாந்து",
  "கருப்பு தாய்லாந்து",
  "வெள்ளைரோஸ்",
  "VK",
]

type NeftApplicantPreset = {
  account_no: string
  remitter_name: string
  mobile: string
}

export default function ConfigsPage() {
  const [materials, setMaterials] = React.useState<string[]>(DEFAULT_MATERIALS)
  const [newMaterial, setNewMaterial] = React.useState("")
  const [neftApplicants, setNeftApplicants] = React.useState<NeftApplicantPreset[]>([])
  const [newAccNo, setNewAccNo] = React.useState("")
  const [newRemitter, setNewRemitter] = React.useState("")
  const [newMobile, setNewMobile] = React.useState("")
  const [loading, setLoading] = React.useState(true)
  const [saving, setSaving] = React.useState(false)

  React.useEffect(() => {
    let active = true
    async function loadConfigs() {
      setLoading(true)
      try {
        const res = await fetch("/api/configs", { cache: "no-store" })
        const data = await res.json()
        if (!active) return
        if (res.ok && Array.isArray(data.configs)) {
          const mat = data.configs.find((c: { screen_name: string }) => c.screen_name === "material")
          if (mat && Array.isArray(mat.value)) {
            setMaterials(mat.value)
          }
          const neft = data.configs.find(
            (c: { screen_name: string }) => c.screen_name === "neft_applicants"
          )
          if (neft && Array.isArray(neft.value)) {
            setNeftApplicants(neft.value)
          }
        } else if (!res.ok) {
          toast.add({
            title: "Failed to load configs",
            description: data.error || "Could not load configurations.",
            type: "error",
          })
        }
      } catch (err) {
        if (!active) return
        toast.add({
          title: "Failed to load configs",
          description: err instanceof Error ? err.message : "Unexpected error",
          type: "error",
        })
      } finally {
        if (active) setLoading(false)
      }
    }
    void loadConfigs()
    return () => {
      active = false
    }
  }, [])

  function handleAddMaterial(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = newMaterial.trim()
    if (!trimmed) return
    if (materials.includes(trimmed)) {
      toast.add({ title: `"${trimmed}" already exists`, type: "error" })
      return
    }
    setMaterials((prev) => [...prev, trimmed])
    setNewMaterial("")
  }

  function handleRemoveMaterial(item: string) {
    setMaterials((prev) => prev.filter((m) => m !== item))
  }

  function handleAddApplicant(e: React.FormEvent) {
    e.preventDefault()
    if (!newAccNo.trim() && !newRemitter.trim()) return
    setNeftApplicants((prev) => [
      ...prev,
      {
        account_no: newAccNo.trim(),
        remitter_name: newRemitter.trim(),
        mobile: newMobile.trim(),
      },
    ])
    setNewAccNo("")
    setNewRemitter("")
    setNewMobile("")
  }

  function handleRemoveApplicant(index: number) {
    setNeftApplicants((prev) => prev.filter((_, i) => i !== index))
  }

  async function handleSave() {
    setSaving(true)
    try {
      const [matRes, neftRes] = await Promise.all([
        fetch("/api/configs", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ screen_name: "material", value: materials }),
        }),
        fetch("/api/configs", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ screen_name: "neft_applicants", value: neftApplicants }),
        }),
      ])
      if (!matRes.ok || !neftRes.ok) {
        const errData = !matRes.ok ? await matRes.json() : await neftRes.json()
        toast.add({
          title: "Save failed",
          description: errData.error || "Failed to save configuration.",
          type: "error",
        })
      } else {
        toast.add({
          title: "Configurations saved",
          description: "Material dropdown and NEFT applicant presets updated.",
          type: "success",
        })
      }
    } catch (err) {
      toast.add({
        title: "Save failed",
        description: err instanceof Error ? err.message : "Failed to save configuration.",
        type: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Configurations</h1>
          <p className="text-sm text-muted-foreground">
            Manage dropdown values stored in the database.
          </p>
        </div>
        <Button onClick={handleSave} disabled={saving || loading}>
          {saving ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              Save Changes
            </>
          )}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Material Dropdown</CardTitle>
              <CardDescription>
                Screen Name: <code className="text-xs">material</code> • Loaded in Billing &amp;
                dropdowns.
              </CardDescription>
            </div>
            <Badge variant="secondary">{materials.length} items</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleAddMaterial} className="flex gap-2">
            <Input
              value={newMaterial}
              onChange={(e) => setNewMaterial(e.target.value)}
              placeholder="Add new material option..."
              disabled={loading}
            />
            <Button type="submit" variant="outline" disabled={loading || !newMaterial.trim()}>
              <Plus className="mr-2 h-4 w-4" />
              Add
            </Button>
          </form>

          {loading ? (
            <div className="flex h-24 items-center justify-center text-sm text-muted-foreground">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Loading materials...
            </div>
          ) : materials.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No materials configured. Add one above.
            </p>
          ) : (
            <div className="divide-y rounded-md border">
              {materials.map((item) => (
                <div
                  key={item}
                  className="flex items-center justify-between px-4 py-2.5 text-sm"
                >
                  <span>{item}</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRemoveMaterial(item)}
                    aria-label={`Remove ${item}`}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>NEFT / RTGS Applicant Presets</CardTitle>
              <CardDescription>
                Screen Name: <code className="text-xs">neft_applicants</code> • Loaded as a
                dropdown in NEFT / RTGS Forms.
              </CardDescription>
            </div>
            <Badge variant="secondary">{neftApplicants.length} presets</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleAddApplicant} className="grid gap-2 sm:grid-cols-4">
            <Input
              value={newAccNo}
              onChange={(e) => setNewAccNo(e.target.value)}
              placeholder="Account Number (16 digits)"
              maxLength={16}
              disabled={loading}
            />
            <Input
              value={newRemitter}
              onChange={(e) => setNewRemitter(e.target.value)}
              placeholder="Remitter's Name"
              maxLength={22}
              disabled={loading}
            />
            <Input
              value={newMobile}
              onChange={(e) => setNewMobile(e.target.value)}
              placeholder="Mobile Number"
              maxLength={10}
              disabled={loading}
            />
            <Button
              type="submit"
              variant="outline"
              disabled={loading || (!newAccNo.trim() && !newRemitter.trim())}
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Preset
            </Button>
          </form>

          {neftApplicants.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted-foreground">
              No NEFT applicant presets added.
            </p>
          ) : (
            <div className="divide-y rounded-md border">
              {neftApplicants.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between px-4 py-2.5 text-sm"
                >
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="font-medium">{item.remitter_name || "-"}</span>
                    <span className="font-mono text-xs text-muted-foreground">
                      {item.account_no || "-"}
                    </span>
                    <span className="text-xs text-muted-foreground">{item.mobile || "-"}</span>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRemoveApplicant(idx)}
                    aria-label="Remove preset"
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
