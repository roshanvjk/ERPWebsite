import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"

import { createServiceClient } from "@/db/supabase"
import { logAuditEvent } from "@/lib/audit/logger"
import { getVerifiedUser } from "@/lib/supabase/context"

type RouteContext = {
  params: Promise<{ id: string }>
}

const updateSchema = z.object({
  approval_status: z.enum(["Approved", "Rejected"]),
})

export async function PATCH(request: NextRequest, context: RouteContext) {
  const verified = await getVerifiedUser()
  const email = verified?.userClaims?.email
  if (!email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const admin = createServiceClient()
  const { data: adminProfile } = await admin
    .from("profiles")
    .select("role")
    .eq("email", email)
    .maybeSingle()

  if (adminProfile?.role !== "admin") {
    return NextResponse.json(
      { error: "Forbidden: Administrator access required" },
      { status: 403 }
    )
  }

  const { id } = await context.params
  const body = await request.json()
  const parsed = updateSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid status" },
      { status: 400 }
    )
  }

  const { data: previous } = await admin
    .from("profiles")
    .select("id, full_name, email, approval_status")
    .eq("id", id)
    .single()

  if (!previous) {
    return NextResponse.json({ error: "Account request not found" }, { status: 404 })
  }

  const { data: updated, error } = await admin
    .from("profiles")
    .update({ approval_status: parsed.data.approval_status })
    .eq("id", id)
    .select("id, full_name, email, phone_number, approval_status, role, created_at")
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  await logAuditEvent({
    moduleName: "Account Approval Management",
    recordId: id,
    actionType: "Record Updated",
    description: `Account ${previous.email} ${parsed.data.approval_status.toLowerCase()} by ${email}`,
    previousValue: { approval_status: previous.approval_status },
    updatedValue: { approval_status: parsed.data.approval_status },
  })

  return NextResponse.json({ request: updated })
}
