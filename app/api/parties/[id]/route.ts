import { requireAuth } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

import { createServiceClient } from "@/db/supabase"
import { partyInputSchema } from "@/lib/parties/schema"

type RouteContext = {
  params: Promise<{ id: string }>
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const authCheck = await requireAuth({ moduleName: "parties" })
  if (!authCheck.ok) return authCheck.response
  try {
    const { id } = await context.params
    const supabase = createServiceClient()

    const { data, error } = await supabase
      .from("parties")
      .select("*")
      .eq("id", id)
      .single()

    if (error) {
      const status = error.code === "PGRST116" ? 404 : 500
      return NextResponse.json(
        { error: status === 404 ? "Party not found" : error.message },
        { status }
      )
    }

    return NextResponse.json({ party: data })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const authCheck = await requireAuth({ moduleName: "parties" })
  if (!authCheck.ok) return authCheck.response
  try {
    const { id } = await context.params
    const body = await request.json()

    // Support partial updates (e.g. toggling is_active) as well as full form updates
    const partialSchema = partyInputSchema.partial()
    const parsed = partialSchema.safeParse(body)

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
        { error: status === 404 ? "Party not found" : error.message },
        { status }
      )
    }

    return NextResponse.json({ party: data })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
