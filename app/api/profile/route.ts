import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"

import { createServiceClient } from "@/db/supabase"
import { createAdminSupabase, getVerifiedUser } from "@/lib/supabase/context"

const profileUpdateSchema = z.object({
  full_name: z.string().trim().min(1, "Full name is required"),
  phone_number: z.string().trim().default(""),
  email: z.string().trim().email("Invalid email").optional().or(z.literal("")),
  password: z.string().trim().optional().or(z.literal("")),
})

export async function GET() {
  const verified = await getVerifiedUser()
  const email = verified?.userClaims?.email
  if (!email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const db = createServiceClient()
  const { data: profile, error } = await db
    .from("profiles")
    .select("id, full_name, email, phone_number, role, approval_status, created_at")
    .eq("email", email)
    .maybeSingle()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ profile })
}

export async function PATCH(request: NextRequest) {
  const verified = await getVerifiedUser()
  const email = verified?.userClaims?.email
  if (!email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json()
  const parsed = profileUpdateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid profile data" },
      { status: 400 }
    )
  }

  const targetEmail = parsed.data.email || email
  const password = parsed.data.password

  if (password) {
    const admin = createAdminSupabase()
    const { data: usersData } = await admin.auth.admin.listUsers()
    const authUser = usersData?.users?.find((u) => u.email === targetEmail)
    if (authUser) {
      const { error: pwError } = await admin.auth.admin.updateUserById(authUser.id, {
        password,
      })
      if (pwError) {
        return NextResponse.json({ error: pwError.message }, { status: 400 })
      }
    }
  }

  const db = createServiceClient()
  const { data: existing } = await db
    .from("profiles")
    .select("id")
    .eq("email", targetEmail)
    .maybeSingle()

  if (!existing) {
    const { data: inserted, error } = await db
      .from("profiles")
      .insert({
        full_name: parsed.data.full_name,
        email: targetEmail,
        phone_number: parsed.data.phone_number,
        approval_status: "Approved",
        role: "user",
      })
      .select("id, full_name, email, phone_number, role, approval_status, created_at")
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
    return NextResponse.json({ profile: inserted })
  }

  const { data: updated, error } = await db
    .from("profiles")
    .update({
      full_name: parsed.data.full_name,
      phone_number: parsed.data.phone_number,
    })
    .eq("email", targetEmail)
    .select("id, full_name, email, phone_number, role, approval_status, created_at")
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ profile: updated })
}
