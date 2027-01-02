import { requireAuth } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

import { createServiceClient } from "@/db/supabase"
import { salaryEntryInputSchema } from "@/lib/employees/schema"

type RouteContext = {
  params: Promise<{ id: string }>
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const authCheck = await requireAuth({ requireAdmin: true, moduleName: "salaries" })
  if (!authCheck.ok) return authCheck.response
  try {
    const { id } = await context.params
    const supabase = createServiceClient()

    const { data, error } = await supabase
      .from("salary_entries")
      .select("*, employees(id, employee_no, employee_name, salary_type)")
      .eq("id", id)
      .single()

    if (error) {
      const status = error.code === "PGRST116" ? 404 : 500
      return NextResponse.json(
        { error: status === 404 ? "Salary entry not found" : error.message },
        { status }
      )
    }

    return NextResponse.json({ salary: data })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const authCheck = await requireAuth({ requireAdmin: true, moduleName: "salaries" })
  if (!authCheck.ok) return authCheck.response
  try {
    const { id } = await context.params
    const body = await request.json()
    const parsed = salaryEntryInputSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid salary entry data",
          issues: parsed.error.issues,
        },
        { status: 400 }
      )
    }

    const input = parsed.data
    const netSalary = Math.max(
      0,
      Number(
        (input.amount_payable - input.advance_deduction - input.other_deductions).toFixed(2)
      )
    )

    const supabase = createServiceClient()
    const { data, error } = await supabase
      .from("salary_entries")
      .update({
        ...input,
        net_salary: netSalary,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select("*, employees(id, employee_no, employee_name, salary_type)")
      .single()

    if (error) {
      const status = error.code === "PGRST116" ? 404 : 500
      return NextResponse.json(
        { error: status === 404 ? "Salary entry not found" : error.message },
        { status }
      )
    }

    return NextResponse.json({ salary: data })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
