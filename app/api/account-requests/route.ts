import { NextRequest, NextResponse } from "next/server"

import { createServiceClient } from "@/db/supabase"
import { getVerifiedUser } from "@/lib/supabase/context"

async function requireAdmin() {
  const verified = await getVerifiedUser()
  const email = verified?.userClaims?.email
  if (!email) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) }
  }

  const admin = createServiceClient()
  const { data: profile } = await admin
    .from("profiles")
    .select("role")
    .eq("email", email)
    .maybeSingle()

  if (profile?.role !== "admin") {
    return {
      error: NextResponse.json(
        { error: "Forbidden: Administrator access required" },
        { status: 403 }
      ),
    }
  }

  return { admin, adminEmail: email }
}

export async function GET(request: NextRequest) {
  const auth = await requireAdmin()
  if ("error" in auth && auth.error) return auth.error

  const status = request.nextUrl.searchParams.get("status")?.trim()
  const admin = auth.admin!

  let query = admin
    .from("profiles")
    .select("id, full_name, email, phone_number, approval_status, role, created_at")
    .order("created_at", { ascending: false })

  if (status === "Pending" || status === "Approved" || status === "Rejected") {
    query = query.eq("approval_status", status)
  }

  const [{ data, error }, { count: pendingCount }] = await Promise.all([
    query,
    admin
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("approval_status", "Pending"),
  ])

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({
    requests: data ?? [],
    pendingCount: pendingCount ?? 0,
  })
}
