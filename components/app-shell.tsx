"use client"

import { usePathname, useRouter } from "next/navigation"
import { useEffect, useState } from "react"

import { AppSidebar } from "@/components/sidebar/app-sidebar"
import { useAuthStore } from "@/hooks"

const authPaths = ["/login", "/signin", "/signup"]

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const user = useAuthStore((state) => state.user)
  const signIn = useAuthStore((state) => state.signIn)
  const signOut = useAuthStore((state) => state.signOut)
  const [ready, setReady] = useState(false)
  const isAuthPage =
    authPaths.includes(pathname) || (pathname === "/" && !user)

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
      router.replace("/")
    }
  }, [isAuthPage, ready, router, user])

  if (!ready || isAuthPage) {
    return <>{children}</>
  }

  if (!user) {
    return null
  }

  return (
    <div className="flex min-h-full flex-1 bg-[#0b1220] text-zinc-100">
      <AppSidebar />
      <div className="flex min-w-0 flex-1 flex-col">{children}</div>
    </div>
  )
}
