import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import {
  createAdminClient,
  createContextClient,
  verifyCredentials,
} from "@supabase/server/core"
import type { SupabaseEnv } from "@supabase/server"

import type { Database } from "./database.types"

function resolveNextEnv(): Partial<SupabaseEnv> {
  const url =
    process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const publishableKey =
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  const secretKey = process.env.SUPABASE_SECRET_KEY

  return {
    url: url ?? undefined,
    publishableKeys: publishableKey ? { default: publishableKey } : {},
    secretKeys: secretKey ? { default: secretKey } : {},
  }
}

export async function createSsrClient() {
  const cookieStore = await cookies()
  const env = resolveNextEnv()

  if (!env.url || !env.publishableKeys?.default) {
    throw new Error("Missing SUPABASE_URL or SUPABASE_PUBLISHABLE_KEY")
  }

  return createServerClient(env.url, env.publishableKeys.default, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options)
          })
        } catch {
          // Server Components cannot always write cookies.
        }
      },
    },
  })
}

export function createAdminSupabase() {
  return createAdminClient<Database>({ env: resolveNextEnv() })
}

export async function getVerifiedUser() {
  const ssrClient = await createSsrClient()
  const {
    data: { session },
  } = await ssrClient.auth.getSession()

  if (!session?.access_token) {
    return null
  }

  const { data, error } = await verifyCredentials(
    { token: session.access_token, apikey: null },
    { auth: "user", env: resolveNextEnv() }
  )

  if (error || !data) {
    return null
  }

  return {
    supabase: createContextClient<Database>({
      auth: { token: data.token },
      env: resolveNextEnv(),
    }),
    userClaims: data.userClaims,
  }
}
