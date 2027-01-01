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

export default function ConfigsPage() {
  const [materials, setMaterials] = React.useState<string[]>(DEFAULT_MATERIALS)
  const [newMaterial, setNewMaterial] = React.useState("")
  const [loading, setLoading] = React.useState(true)
  const [saving, setSaving] = React.useState(false)

  React.useEffect(() => {
    let active = true
    async function loadConfigs() {
      setLoading(true)
      try {
        const res = await fetch("/api/configs?screen_name=material", { cache: "no-store" })
        const data = await res.json()
        if (!active) return
        if (res.ok && Array.isArray(data.config?.value)) {
          setMaterials(data.config.value)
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

  async function handleSave() {
    setSaving(true)
    try {
      const res = await fetch("/api/configs", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ screen_name: "material", value: materials }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.add({
          title: "Save failed",
          description: data.error || "Failed to save configuration.",
          type: "error",
        })
      } else {
        toast.add({
          title: "Configurations saved",
          description: "Material dropdown updated.",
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
    </div>
  )
}
