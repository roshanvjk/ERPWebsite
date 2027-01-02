import { requireAuth } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

import { createServiceClient } from "@/db/supabase"
import { expenseInputSchema } from "@/lib/expenses/schema"

type RouteContext = {
  params: Promise<{ id: string }>
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const authCheck = await requireAuth({ moduleName: "expenses" })
  if (!authCheck.ok) return authCheck.response
  try {
    const { id } = await context.params
    const supabase = createServiceClient()

    const { data, error } = await supabase
      .from("expenses")
      .select("*")
      .eq("id", id)
      .single()

    if (error) {
      const status = error.code === "PGRST116" ? 404 : 500
      return NextResponse.json(
        { error: status === 404 ? "Expense not found" : error.message },
        { status }
      )
    }

    return NextResponse.json({ expense: data })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const authCheck = await requireAuth({ moduleName: "expenses" })
  if (!authCheck.ok) return authCheck.response
  try {
    const { id } = await context.params
    const body = await request.json()
    const parsed = expenseInputSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid expense data",
          issues: parsed.error.issues,
        },
        { status: 400 }
      )
    }

    const supabase = createServiceClient()
    const { data, error } = await supabase
      .from("expenses")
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
        { error: status === 404 ? "Expense not found" : error.message },
        { status }
      )
    }

    return NextResponse.json({ expense: data })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
