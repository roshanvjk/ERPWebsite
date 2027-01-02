"use client"

import { usePathname, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { ShieldAlert } from "lucide-react"

import { AppSidebar } from "@/components/sidebar/app-sidebar"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuthStore } from "@/hooks"

const authPaths = ["/login", "/signin", "/signup"]
const adminOnlyPrefixes = [
  "/configs",
  "/account-requests",
  "/reports",
  "/employees",
  "/payments",
  "/audit-logs",
]

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const user = useAuthStore((state) => state.user)
  const signIn = useAuthStore((state) => state.signIn)
  const signOut = useAuthStore((state) => state.signOut)
  const [ready, setReady] = useState(false)
  const isAuthPage = authPaths.includes(pathname)

  useEffect(() => {
    let cancelled = false

    async function loadSession() {
      try {
        const response = await fetch("/api/auth/me")
        if (!response.ok) {
          if (!cancelled) {
            signOut()
          }
          return
        }

        const payload = await response.json()
        if (!cancelled && payload.user) {
          signIn(payload.user)
        }
      } finally {
        if (!cancelled) {
          setReady(true)
        }
      }
    }

    loadSession()

    return () => {
      cancelled = true
    }
  }, [signIn, signOut])

  useEffect(() => {
    if (ready && !user && !isAuthPage) {
      router.replace("/login")
    }
  }, [isAuthPage, ready, router, user])

  if (isAuthPage) {
    return <>{children}</>
  }

  if (!ready || !user) {
    return null
  }

  const isAdminRoute = adminOnlyPrefixes.some((prefix) =>
    pathname.startsWith(prefix)
  )
  const isAdmin = (user as { role?: string } | null)?.role === "admin"

  return (
    <div className="flex min-h-full flex-1 bg-[#F8FAFC] text-[#172B4D] print:bg-white print:text-black">
      <AppSidebar />
      <div className="flex min-w-0 flex-1 flex-col p-6 print:p-0">
        {isAdminRoute && !isAdmin ? (
          <div className="mx-auto w-full max-w-lg py-12">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2 text-destructive">
                  <ShieldAlert className="h-5 w-5" />
                  <CardTitle>Administrator Access Required</CardTitle>
                </div>
                <CardDescription>
                  Only admin can access this page.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        ) : (
          children
        )}
      </div>
    </div>
  )
}
