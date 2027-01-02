import { requireAuth } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

import { createServiceClient } from "@/db/supabase"

export async function GET(request: NextRequest) {
  const authCheck = await requireAuth({ requireAdmin: true, moduleName: "audit-logs" })
  if (!authCheck.ok) return authCheck.response
  try {
    const supabase = createServiceClient()
    const query = request.nextUrl.searchParams.get("q")?.trim()
    const from = request.nextUrl.searchParams.get("from")?.trim()
    const to = request.nextUrl.searchParams.get("to")?.trim()
    const moduleName = request.nextUrl.searchParams.get("module")?.trim()

    let dbQuery = supabase
      .from("audit_logs")
      .select("*")
      .order("activity_time", { ascending: false })

    if (from) dbQuery = dbQuery.gte("activity_time", from)
    if (to) dbQuery = dbQuery.lte("activity_time", `${to}T23:59:59.999Z`)
    if (moduleName) dbQuery = dbQuery.eq("module_name", moduleName)
    if (query) {
      const escaped = query.replace(/[%_]/g, "\\$&")
      dbQuery = dbQuery.or(
        `module_name.ilike.%${escaped}%,record_id.ilike.%${escaped}%,action_type.ilike.%${escaped}%,description.ilike.%${escaped}%`
      )
    }

    const { data, error } = await dbQuery

    if (error) {
      return NextResponse.json(
        { error: error.message || "Failed to load audit logs" },
        { status: 500 }
      )
    }

    return NextResponse.json({ logs: data ?? [] })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
