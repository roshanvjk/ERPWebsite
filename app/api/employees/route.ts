import { requireAuth } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

import { createServiceClient } from "@/db/supabase"
import { employeeInputSchema } from "@/lib/employees/schema"

export async function GET(request: NextRequest) {
  const authCheck = await requireAuth({ requireAdmin: true, moduleName: "employees" })
  if (!authCheck.ok) return authCheck.response
  try {
    const supabase = createServiceClient()
    const query = request.nextUrl.searchParams.get("q")?.trim()
    const status = request.nextUrl.searchParams.get("status")?.trim()

    let dbQuery = supabase
      .from("employees")
      .select("*")
      .order("employee_name", { ascending: true })

    if (status === "active") dbQuery = dbQuery.eq("is_active", true)
    else if (status === "inactive") dbQuery = dbQuery.eq("is_active", false)

    if (query) {
      const escaped = query.replace(/[%_]/g, "\\$&")
      dbQuery = dbQuery.or(
        `employee_no.ilike.%${escaped}%,employee_name.ilike.%${escaped}%,phone_number.ilike.%${escaped}%,job_type.ilike.%${escaped}%`
      )
    }

    const { data, error } = await dbQuery

    if (error) {
      return NextResponse.json(
        { error: error.message || "Failed to load employees" },
        { status: 500 }
      )
    }

    return NextResponse.json({ employees: data ?? [] })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const authCheck = await requireAuth({ requireAdmin: true, moduleName: "employees" })
  if (!authCheck.ok) return authCheck.response
  try {
    const body = await request.json()
    const parsed = employeeInputSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid employee data",
          issues: parsed.error.issues,
        },
        { status: 400 }
      )
    }

    const supabase = createServiceClient()
    const { data: existingRows } = await supabase
      .from("employees")
      .select("employee_no")

    let maxNum = 0
    for (const row of existingRows ?? []) {
      const match = row.employee_no?.match(/(\d+)$/)
      if (match) {
        const num = Number(match[1])
        if (num > maxNum) maxNum = num
      }
    }
    const employeeNo = `EMP${String(maxNum + 1).padStart(3, "0")}`

    const { data, error } = await supabase
      .from("employees")
      .insert({
        ...parsed.data,
        employee_no: employeeNo,
      })
      .select("*")
      .single()

    if (error) {
      return NextResponse.json(
        { error: error.message || "Failed to save employee" },
        { status: 500 }
      )
    }

    return NextResponse.json({ employee: data }, { status: 201 })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
