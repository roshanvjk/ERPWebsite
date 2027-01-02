import { requireAuth } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

import { createServiceClient } from "@/db/supabase"
import { computeNetWeight, weightEntryInputSchema } from "@/lib/weights/schema"

export async function GET(request: NextRequest) {
  const authCheck = await requireAuth({ moduleName: "weights" })
  if (!authCheck.ok) return authCheck.response
  try {
    const supabase = createServiceClient()
    const query = request.nextUrl.searchParams.get("q")?.trim()

    let dbQuery = supabase
      .from("weight_entries")
      .select("*")
      .order("entry_time", { ascending: false })

    if (query) {
      const escaped = query.replace(/[%_]/g, "\\$&")
      dbQuery = dbQuery.or(
        `lorry_no.ilike.%${escaped}%,rst_no.ilike.%${escaped}%,material.ilike.%${escaped}%,broker.ilike.%${escaped}%`
      )
    }

    const { data, error } = await dbQuery

    if (error) {
      return NextResponse.json(
        { error: error.message || "Failed to load weight entries" },
        { status: 500 }
      )
    }

    const { data: billedRows } = await supabase
      .from("bills")
      .select("weight_entry_id")
      .not("weight_entry_id", "is", null)

    const billedIds = new Set(
      (billedRows ?? [])
        .map((row) => row.weight_entry_id)
        .filter((id): id is string => Boolean(id))
    )

    const entries = (data ?? []).map((entry) => ({
      ...entry,
      has_bill: billedIds.has(entry.id),
    }))

    return NextResponse.json({ entries })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const authCheck = await requireAuth({ moduleName: "weights" })
  if (!authCheck.ok) return authCheck.response
  try {
    const body = await request.json()
    const parsed = weightEntryInputSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid weight entry data",
          issues: parsed.error.issues,
        },
        { status: 400 }
      )
    }

    const input = parsed.data
    const netWeight =
      input.net_weight !== undefined
        ? input.net_weight
        : computeNetWeight(input.first_weight, input.second_weight)

    const entryTimeIso = input.entry_time
      ? new Date(input.entry_time).toISOString()
      : new Date().toISOString()

    const supabase = createServiceClient()

    let rstNo = input.rst_no?.trim()
    if (!rstNo) {
      const { data: existingRows } = await supabase
        .from("weight_entries")
        .select("rst_no")

      let maxNum = 0
      for (const row of existingRows ?? []) {
        const match = row.rst_no?.match(/(\d+)$/)
        if (match) {
          const num = Number(match[1])
          if (num > maxNum) maxNum = num
        }
      }
      rstNo = `RST${String(maxNum + 1).padStart(3, "0")}`
    }

    const { data, error } = await supabase
      .from("weight_entries")
      .insert({
        lorry_no: input.lorry_no,
        rst_no: rstNo,
        material: input.material,
        first_weight: input.first_weight,
        second_weight: input.second_weight,
        net_weight: netWeight,
        broker: input.broker,
        entry_time: entryTimeIso,
        weight_charges: input.weight_charges,
      })
      .select("*")
      .single()

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json(
          { error: `RST No "${rstNo}" already exists. RST No must be unique.` },
          { status: 409 }
        )
      }
      return NextResponse.json(
        { error: error.message || "Failed to save weight entry" },
        { status: 500 }
      )
    }

    return NextResponse.json({ entry: data }, { status: 201 })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
