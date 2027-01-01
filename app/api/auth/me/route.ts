import { createServiceClient } from "@/db/supabase"
import { getVerifiedUser } from "@/lib/supabase/context"

export async function GET() {
  const verified = await getVerifiedUser()

  if (!verified?.userClaims?.email) {
    return Response.json({ user: null }, { status: 401 })
  }

  const email = verified.userClaims.email
  const admin = createServiceClient()
  const { data: profile } = await admin
    .from("profiles")
    .select("full_name, email, approval_status, role")
    .eq("email", email)
    .maybeSingle()

  if (profile?.approval_status === "Pending" || profile?.approval_status === "Rejected") {
    return Response.json({ user: null }, { status: 403 })
  }

  return Response.json({
    user: {
      name: profile?.full_name || email,
      email,
      role: profile?.role ?? "user",
    },
  })
}
