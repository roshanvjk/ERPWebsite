"use client"

import * as React from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { Loader2 } from "lucide-react"

import { SalaryForm } from "@/components/employees/salary-form"
import { buttonVariants } from "@/components/ui/button"
import type { SalaryEntryRecord } from "@/lib/employees/schema"

export default function EditSalaryPage() {
  const params = useParams<{ id: string }>()
  const id = params?.id

  const [salary, setSalary] = React.useState<SalaryEntryRecord | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!id) return
    let active = true

    async function loadSalary() {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch(`/api/salaries/${id}`, { cache: "no-store" })
        const data = await res.json()
        if (!active) return
        if (!res.ok) {
          setError(data.error || "Failed to load salary entry")
        } else {
          setSalary(data.salary)
        }
      } catch (err) {
        if (!active) return
        setError(err instanceof Error ? err.message : "Failed to load salary entry")
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadSalary()
    return () => {
      active = false
    }
  }, [id])

  if (loading) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-muted-foreground">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Loading salary entry...
      </div>
    )
  }

  if (error || !salary) {
    return (
      <div className="space-y-4">
        <div className="rounded-md border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error || "Salary entry not found"}
        </div>
        <Link href="/employees" className={buttonVariants({ variant: "outline" })}>
          Back to Employees &amp; Salary
        </Link>
      </div>
    )
  }

  return <SalaryForm mode="edit" initialData={salary} />
}
