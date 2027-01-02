import { requireAuth } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"

import { createServiceClient } from "@/db/supabase"

const configUpsertSchema = z.object({
  screen_name: z.string().trim().min(1, "screen_name is required"),
  value: z.unknown(),
})

export async function GET(request: NextRequest) {
  const authCheck = await requireAuth({ requireAdmin: true, moduleName: "configs" })
  if (!authCheck.ok) return authCheck.response
  try {
    const supabase = createServiceClient()
    const screenName = request.nextUrl.searchParams.get("screen_name")?.trim()

    if (screenName) {
      const { data, error } = await supabase
        .from("app_configs")
        .select("*")
        .eq("screen_name", screenName)
        .maybeSingle()

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
      }
      return NextResponse.json({ config: data })
    }

    const { data, error } = await supabase
      .from("app_configs")
      .select("*")
      .order("screen_name", { ascending: true })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ configs: data ?? [] })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  const authCheck = await requireAuth({ requireAdmin: true, moduleName: "configs" })
  if (!authCheck.ok) return authCheck.response
  try {
    const body = await request.json()
    const parsed = configUpsertSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid config data" },
        { status: 400 }
      )
    }

    const supabase = createServiceClient()
    const { data, error } = await supabase
      .from("app_configs")
      .upsert(
        {
          screen_name: parsed.data.screen_name,
          value: parsed.data.value,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "screen_name" }
      )
      .select("*")
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ config: data })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
