import { NextResponse } from "next/server"

import { createServiceClient } from "@/db/supabase"
import { logAuditEvent } from "@/lib/audit/logger"
import { getVerifiedUser } from "@/lib/supabase/context"

const ONE_HOUR_SECONDS = 3600

// In-memory sliding window rate limiter
const rateLimitStore = new Map<string, number[]>()

export function checkRateLimit(
  key: string,
  maxRequests = 10,
  windowMs = 60_000
): boolean {
  const now = Date.now()
  const timestamps = (rateLimitStore.get(key) ?? []).filter(
    (ts) => now - ts < windowMs
  )
  if (timestamps.length >= maxRequests) {
    rateLimitStore.set(key, timestamps)
    return false
  }
  timestamps.push(now)
  rateLimitStore.set(key, timestamps)
  return true
}

export type AuthContext = {
  email: string
  role: "admin" | "user"
  fullName: string
}

export async function requireAuth(options?: {
  requireAdmin?: boolean
  moduleName?: string
}): Promise<
  | { ok: true; auth: AuthContext }
  | { ok: false; response: NextResponse }
> {
  const verified = await getVerifiedUser()
  const claims = verified?.userClaims

  if (!claims?.email) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    }
  }

  // Enforce 1-hour JWT validity from creation (iat)
  const iat = (claims as { iat?: unknown }).iat
  if (typeof iat === "number") {
    const ageSeconds = Math.floor(Date.now() / 1000) - iat
    if (ageSeconds > ONE_HOUR_SECONDS) {
      return {
        ok: false,
        response: NextResponse.json(
          { error: "Session expired. Please sign in again." },
          { status: 401 }
        ),
      }
    }
  }

  const db = createServiceClient()
  const { data: profile } = await db
    .from("profiles")
    .select("full_name, email, approval_status, role")
    .eq("email", claims.email)
    .maybeSingle()

  if (!profile) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    }
  }

  if (profile.approval_status !== "Approved") {
    await logAuditEvent({
      moduleName: options?.moduleName ?? "Auth",
      recordId: claims.email,
      actionType: "Record Updated",
      description: `Blocked ${profile.approval_status} account ${claims.email} from accessing ${options?.moduleName ?? "API"}`,
    })
    return {
      ok: false,
      response: NextResponse.json(
        { error: `Account is ${profile.approval_status}. Access denied.` },
        { status: 403 }
      ),
    }
  }

  const role = (profile.role === "admin" ? "admin" : "user") as "admin" | "user"
  if (options?.requireAdmin && role !== "admin") {
    await logAuditEvent({
      moduleName: options?.moduleName ?? "Auth",
      recordId: claims.email,
      actionType: "Record Updated",
      description: `Unauthorized admin access attempt by ${claims.email} on ${options?.moduleName ?? "API"}`,
    })
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Forbidden: Administrator access required" },
        { status: 403 }
      ),
    }
  }

  return {
    ok: true,
    auth: {
      email: claims.email,
      role,
      fullName: profile.full_name || claims.email,
    },
  }
}
