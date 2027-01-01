import { createSsrClient } from "@/lib/supabase/context"

export async function POST() {
  const supabase = await createSsrClient()
  await supabase.auth.signOut()

  return Response.json({ ok: true })
}
