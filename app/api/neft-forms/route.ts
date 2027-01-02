import { requireAuth } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

import { createServiceClient } from "@/db/supabase"
import { neftFormInputSchema } from "@/lib/neft/schema"

export async function GET(request: NextRequest) {
  const authCheck = await requireAuth({ moduleName: "neft-forms" })
  if (!authCheck.ok) return authCheck.response
  try {
    const supabase = createServiceClient()
    const query = request.nextUrl.searchParams.get("q")?.trim()

    let dbQuery = supabase
      .from("neft_forms")
      .select("*")
      .order("created_at", { ascending: false })

    if (query) {
      const escaped = query.replace(/[%_]/g, "\\$&")
      dbQuery = dbQuery.or(
        `form_no.ilike.%${escaped}%,remitter_name.ilike.%${escaped}%,beneficiary_name.ilike.%${escaped}%,ifsc_code.ilike.%${escaped}%`
      )
    }

    const { data, error } = await dbQuery

    if (error) {
      return NextResponse.json(
        { error: error.message || "Failed to load NEFT forms" },
        { status: 500 }
      )
    }

    return NextResponse.json({ forms: data ?? [] })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const authCheck = await requireAuth({ moduleName: "neft-forms" })
  if (!authCheck.ok) return authCheck.response
  try {
    const body = await request.json()
    const parsed = neftFormInputSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid form data" },
        { status: 400 }
      )
    }

    const supabase = createServiceClient()
    const { data: existing } = await supabase.from("neft_forms").select("form_no")

    let maxNum = 0
    for (const row of existing ?? []) {
      const match = row.form_no?.match(/(\d+)$/)
      if (match) {
        const num = Number(match[1])
        if (num > maxNum) maxNum = num
      }
    }
    const formNo = `NEFT${String(maxNum + 1).padStart(3, "0")}`

    const { data, error } = await supabase
      .from("neft_forms")
      .insert({
        ...parsed.data,
        form_no: formNo,
      })
      .select("*")
      .single()

    if (error) {
      return NextResponse.json(
        { error: error.message || "Failed to save NEFT form" },
        { status: 500 }
      )
    }

    return NextResponse.json({ form: data }, { status: 201 })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
