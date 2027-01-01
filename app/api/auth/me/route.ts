import { createAdminSupabase, getVerifiedUser } from "@/lib/supabase/context"

export async function GET() {
  const verified = await getVerifiedUser()

  if (!verified?.userClaims?.email) {
    return Response.json({ user: null }, { status: 401 })
  }

  const email = verified.userClaims.email
  const admin = createAdminSupabase()
  const { data: profile } = await admin
    .from("profiles")
    .select("full_name, email")
    .eq("email", email)
    .maybeSingle()

  return Response.json({
    user: {
      name: profile?.full_name || email,
      email,
    },
  })
}
