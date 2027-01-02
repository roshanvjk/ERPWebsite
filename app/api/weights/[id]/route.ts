import { requireAuth } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

import { createServiceClient } from "@/db/supabase"
import { computeNetWeight, weightEntryInputSchema } from "@/lib/weights/schema"

type RouteContext = {
  params: Promise<{ id: string }>
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const authCheck = await requireAuth({ moduleName: "weights" })
  if (!authCheck.ok) return authCheck.response
  try {
    const { id } = await context.params
    const supabase = createServiceClient()

    const { data, error } = await supabase
      .from("weight_entries")
      .select("*")
      .eq("id", id)
      .single()

    if (error) {
      const status = error.code === "PGRST116" ? 404 : 500
      return NextResponse.json(
        { error: status === 404 ? "Weight entry not found" : error.message },
        { status }
      )
    }

    return NextResponse.json({ entry: data })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const authCheck = await requireAuth({ moduleName: "weights" })
  if (!authCheck.ok) return authCheck.response
  try {
    const { id } = await context.params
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
    const { data, error } = await supabase
      .from("weight_entries")
      .update({
        lorry_no: input.lorry_no,
        rst_no: input.rst_no,
        material: input.material,
        first_weight: input.first_weight,
        second_weight: input.second_weight,
        net_weight: netWeight,
        broker: input.broker,
        entry_time: entryTimeIso,
        weight_charges: input.weight_charges,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select("*")
      .single()

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json(
          { error: `RST No "${input.rst_no}" already exists. RST No must be unique.` },
          { status: 409 }
        )
      }
      const status = error.code === "PGRST116" ? 404 : 500
      return NextResponse.json(
        { error: status === 404 ? "Weight entry not found" : error.message },
        { status }
      )
    }

    return NextResponse.json({ entry: data })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const authCheck = await requireAuth({ moduleName: "weights" })
  if (!authCheck.ok) return authCheck.response
  try {
    const { id } = await context.params
    const supabase = createServiceClient()

    const { error } = await supabase.from("weight_entries").delete().eq("id", id)

    if (error) {
      return NextResponse.json(
        { error: error.message || "Failed to delete weight entry" },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
