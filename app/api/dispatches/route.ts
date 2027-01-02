import { requireAuth } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

import { createServiceClient } from "@/db/supabase"
import { dispatchInputSchema } from "@/lib/dispatches/schema"

export async function GET(request: NextRequest) {
  const authCheck = await requireAuth({ moduleName: "dispatches" })
  if (!authCheck.ok) return authCheck.response
  try {
    const supabase = createServiceClient()
    const query = request.nextUrl.searchParams.get("q")?.trim()
    const from = request.nextUrl.searchParams.get("from")?.trim()
    const to = request.nextUrl.searchParams.get("to")?.trim()
    const partyId = request.nextUrl.searchParams.get("party_id")?.trim()

    let dbQuery = supabase
      .from("dispatches")
      .select("*, parties(id, party_name, company_name)")
      .order("dispatch_date", { ascending: false })
      .order("created_at", { ascending: false })

    if (from) {
      dbQuery = dbQuery.gte("dispatch_date", from)
    }
    if (to) {
      dbQuery = dbQuery.lte("dispatch_date", to)
    }
    if (partyId) {
      dbQuery = dbQuery.eq("party_id", partyId)
    }
    if (query) {
      const escaped = query.replace(/[%_]/g, "\\$&")
      dbQuery = dbQuery.or(
        `product_name.ilike.%${escaped}%,lorry_number.ilike.%${escaped}%,destination.ilike.%${escaped}%,driver_name.ilike.%${escaped}%`
      )
    }

    const { data, error } = await dbQuery

    if (error) {
      return NextResponse.json(
        { error: error.message || "Failed to load dispatches" },
        { status: 500 }
      )
    }

    return NextResponse.json({ dispatches: data ?? [] })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const authCheck = await requireAuth({ moduleName: "dispatches" })
  if (!authCheck.ok) return authCheck.response
  try {
    const body = await request.json()
    const parsed = dispatchInputSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid dispatch data",
          issues: parsed.error.issues,
        },
        { status: 400 }
      )
    }

    const input = parsed.data
    const totalQuantity = Number((input.number_of_bags * input.bag_weight).toFixed(2))

    const supabase = createServiceClient()
    const { data, error } = await supabase
      .from("dispatches")
      .insert({
        ...input,
        total_quantity: totalQuantity,
      })
      .select("*, parties(id, party_name, company_name)")
      .single()

    if (error) {
      return NextResponse.json(
        { error: error.message || "Failed to save dispatch" },
        { status: 500 }
      )
    }

    return NextResponse.json({ dispatch: data }, { status: 201 })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
