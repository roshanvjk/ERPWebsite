import { createServiceClient } from "@/db/supabase"
import { checkRateLimit } from "@/lib/auth/guard"
import { signupSchema } from "@/lib/auth-schema"
import { createAdminSupabase } from "@/lib/supabase/context"

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for") || "unknown"
  if (!checkRateLimit(`signup:${ip}`, 5, 60_000)) {
    return Response.json(
      { message: "Too many registration attempts. Please try again later." },
      { status: 429 }
    )
  }

  const body = await request.json()
  const result = signupSchema.safeParse(body)

  if (!result.success) {
    return Response.json(
      { message: result.error.issues[0]?.message ?? "Invalid signup data" },
      { status: 400 }
    )
  }

  const { name, email, password } = result.data
  const admin = createAdminSupabase()

  const { error: tableError } = await admin.from("profiles").select("id").limit(1)
  if (tableError) {
    return Response.json(
      { message: "Create the profiles table in Supabase first, then try again." },
      { status: 400 }
    )
  }

  const { data: existingProfile } = await admin
    .from("profiles")
    .select("email")
    .eq("email", email)
    .maybeSingle()

  if (existingProfile) {
    return Response.json(
      { message: "This email is already registered. Sign in instead." },
      { status: 400 }
    )
  }

  const { error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: name },
  })

  if (error) {
    const alreadyRegistered = error.message.toLowerCase().includes("already")
    return Response.json(
      {
        message: alreadyRegistered
          ? "This email is already registered. Sign in instead."
          : error.message,
      },
      { status: 400 }
    )
  }

  const db = createServiceClient()
  const { error: profileError } = await db.from("profiles").insert({
    full_name: name,
    email,
    phone_number: typeof body.phone_number === "string" ? body.phone_number.trim() : "",
    approval_status: "Pending",
    role: "user",
  })

  if (profileError) {
    return Response.json({ message: profileError.message }, { status: 400 })
  }

  return Response.json({
    message: "Account created and is pending administrator approval.",
  })
}
