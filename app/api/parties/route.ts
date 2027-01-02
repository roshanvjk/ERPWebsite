import { requireAuth } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

import { createServiceClient } from "@/db/supabase"
import { partyInputSchema } from "@/lib/parties/schema"

export async function GET(request: NextRequest) {
  const authCheck = await requireAuth({ moduleName: "parties" })
  if (!authCheck.ok) return authCheck.response
  try {
    const supabase = createServiceClient()
    const query = request.nextUrl.searchParams.get("q")?.trim()
    const status = request.nextUrl.searchParams.get("status")?.trim()

    let dbQuery = supabase
      .from("parties")
      .select("*")
      .order("party_name", { ascending: true })

    if (status === "active") {
      dbQuery = dbQuery.eq("is_active", true)
    } else if (status === "inactive") {
      dbQuery = dbQuery.eq("is_active", false)
    }

    if (query) {
      const escaped = query.replace(/[%_]/g, "\\$&")
      dbQuery = dbQuery.or(
        `party_name.ilike.%${escaped}%,company_name.ilike.%${escaped}%,contact_person.ilike.%${escaped}%,mobile_number.ilike.%${escaped}%,city.ilike.%${escaped}%,gst_number.ilike.%${escaped}%`
      )
    }

    const { data, error } = await dbQuery

    if (error) {
      return NextResponse.json(
        { error: error.message || "Failed to load parties" },
        { status: 500 }
      )
    }

    return NextResponse.json({ parties: data ?? [] })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const authCheck = await requireAuth({ moduleName: "parties" })
  if (!authCheck.ok) return authCheck.response
  try {
    const body = await request.json()
    const parsed = partyInputSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid party data",
          issues: parsed.error.issues,
        },
        { status: 400 }
      )
    }

    const supabase = createServiceClient()
    const { data, error } = await supabase
      .from("parties")
      .insert(parsed.data)
      .select("*")
      .single()

    if (error) {
      return NextResponse.json(
        { error: error.message || "Failed to create party" },
        { status: 500 }
      )
    }

    return NextResponse.json({ party: data }, { status: 201 })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
