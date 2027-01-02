import { requireAuth } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

import { createServiceClient } from "@/db/supabase"
import { employeeInputSchema } from "@/lib/employees/schema"

type RouteContext = {
  params: Promise<{ id: string }>
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const authCheck = await requireAuth({ requireAdmin: true, moduleName: "employees" })
  if (!authCheck.ok) return authCheck.response
  try {
    const { id } = await context.params
    const supabase = createServiceClient()

    const { data, error } = await supabase
      .from("employees")
      .select("*")
      .eq("id", id)
      .single()

    if (error) {
      const status = error.code === "PGRST116" ? 404 : 500
      return NextResponse.json(
        { error: status === 404 ? "Employee not found" : error.message },
        { status }
      )
    }

    return NextResponse.json({ employee: data })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const authCheck = await requireAuth({ requireAdmin: true, moduleName: "employees" })
  if (!authCheck.ok) return authCheck.response
  try {
    const { id } = await context.params
    const body = await request.json()
    const parsed = employeeInputSchema.partial().safeParse(body)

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
    const { data, error } = await supabase
      .from("employees")
      .update({
        ...parsed.data,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select("*")
      .single()

    if (error) {
      const status = error.code === "PGRST116" ? 404 : 500
      return NextResponse.json(
        { error: status === 404 ? "Employee not found" : error.message },
        { status }
      )
    }

    return NextResponse.json({ employee: data })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
