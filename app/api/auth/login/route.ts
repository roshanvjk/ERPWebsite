import { createServiceClient } from "@/db/supabase"
import { loginSchema } from "@/lib/auth-schema"
import { createSsrClient } from "@/lib/supabase/context"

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

  const admin = createServiceClient()
  const { data: profile } = await admin
    .from("profiles")
    .select("full_name, email, approval_status, role")
    .eq("email", email)
    .maybeSingle()

  if (!profile) {
    await supabase.auth.signOut()
    return Response.json(
      { message: "Invalid email or password" },
      { status: 401 }
    )
  }

  if (profile.approval_status === "Pending") {
    await supabase.auth.signOut()
    return Response.json(
      { message: "Your account is pending administrator approval." },
      { status: 403 }
    )
  }

  if (profile.approval_status === "Rejected") {
    await supabase.auth.signOut()
    return Response.json(
      { message: "Your account registration was rejected." },
      { status: 403 }
    )
  }

  return Response.json({
    user: {
      name: profile.full_name,
      email: profile.email,
      role: profile.role ?? "user",
    },
  })
}
