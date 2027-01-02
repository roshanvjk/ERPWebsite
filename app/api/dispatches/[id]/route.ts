import { requireAuth } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

import { createServiceClient } from "@/db/supabase"
import { dispatchInputSchema } from "@/lib/dispatches/schema"

type RouteContext = {
  params: Promise<{ id: string }>
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const authCheck = await requireAuth({ moduleName: "dispatches" })
  if (!authCheck.ok) return authCheck.response
  try {
    const { id } = await context.params
    const supabase = createServiceClient()

    const { data, error } = await supabase
      .from("dispatches")
      .select("*, parties(id, party_name, company_name)")
      .eq("id", id)
      .single()

    if (error) {
      const status = error.code === "PGRST116" ? 404 : 500
      return NextResponse.json(
        { error: status === 404 ? "Dispatch not found" : error.message },
        { status }
      )
    }

    return NextResponse.json({ dispatch: data })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const authCheck = await requireAuth({ moduleName: "dispatches" })
  if (!authCheck.ok) return authCheck.response
  try {
    const { id } = await context.params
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
      .update({
        ...input,
        total_quantity: totalQuantity,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select("*, parties(id, party_name, company_name)")
      .single()

    if (error) {
      const status = error.code === "PGRST116" ? 404 : 500
      return NextResponse.json(
        { error: status === 404 ? "Dispatch not found" : error.message },
        { status }
      )
    }

    return NextResponse.json({ dispatch: data })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
