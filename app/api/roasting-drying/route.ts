import { requireAuth } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

import { createServiceClient } from "@/db/supabase"
import { roastingDryingInputSchema } from "@/lib/roasting-drying/schema"

export async function GET(request: NextRequest) {
  const authCheck = await requireAuth({ moduleName: "roasting-drying" })
  if (!authCheck.ok) return authCheck.response
  try {
    const supabase = createServiceClient()
    const from = request.nextUrl.searchParams.get("from")?.trim()
    const to = request.nextUrl.searchParams.get("to")?.trim()

    let dbQuery = supabase
      .from("roasting_drying_entries")
      .select("*")
      .order("processing_date", { ascending: false })
      .order("created_at", { ascending: false })

    if (from) {
      dbQuery = dbQuery.gte("processing_date", from)
    }
    if (to) {
      dbQuery = dbQuery.lte("processing_date", to)
    }

    const { data, error } = await dbQuery

    if (error) {
      return NextResponse.json(
        { error: error.message || "Failed to load roasting & drying entries" },
        { status: 500 }
      )
    }

    const entries = data ?? []
    const totalQuantity = Number(
      entries.reduce((sum, e) => sum + Number(e.processed_quantity || 0), 0).toFixed(2)
    )

    const byDate = new Map<string, { date: string; totalQuantity: number; count: number }>()
    for (const entry of entries) {
      const dateKey = entry.processing_date
      const existing = byDate.get(dateKey) ?? { date: dateKey, totalQuantity: 0, count: 0 }
      existing.totalQuantity = Number(
        (existing.totalQuantity + Number(entry.processed_quantity || 0)).toFixed(2)
      )
      existing.count += 1
      byDate.set(dateKey, existing)
    }

    return NextResponse.json({
      entries,
      totalQuantity,
      dailyReport: Array.from(byDate.values()),
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const authCheck = await requireAuth({ moduleName: "roasting-drying" })
  if (!authCheck.ok) return authCheck.response
  try {
    const body = await request.json()
    const parsed = roastingDryingInputSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid roasting & drying entry",
          issues: parsed.error.issues,
        },
        { status: 400 }
      )
    }

    const supabase = createServiceClient()
    const { data, error } = await supabase
      .from("roasting_drying_entries")
      .insert(parsed.data)
      .select("*")
      .single()

    if (error) {
      return NextResponse.json(
        { error: error.message || "Failed to save entry" },
        { status: 500 }
      )
    }

    return NextResponse.json({ entry: data }, { status: 201 })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
