import { loginSchema } from "@/lib/auth-schema"
import { createAdminSupabase, createSsrClient } from "@/lib/supabase/context"

export async function POST(request: Request) {
  const body = await request.json()
  const result = loginSchema.safeParse(body)

  if (!result.success) {
    return Response.json(
      { message: result.error.issues[0]?.message ?? "Invalid login data" },
      { status: 400 }
    )
  }

  const email = result.data.email
  const password = result.data.password
  const supabase = await createSsrClient()
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error || !data.user) {
    return Response.json(
      { message: "Invalid email or password" },
      { status: 401 }
    )
  }

  const admin = createAdminSupabase()
  const { data: profile } = await admin
    .from("profiles")
    .select("full_name, email")
    .eq("email", email)
    .maybeSingle()

  if (!profile) {
    await supabase.auth.signOut()
    return Response.json(
      { message: "Invalid email or password" },
      { status: 401 }
    )
  }

  return Response.json({
    user: {
      name: profile.full_name,
      email: profile.email,
    },
  })
}
