"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { ChevronLeft, ChevronRight, LogOut } from "lucide-react"
import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { notifyError, notifySuccess } from "@/components/ui/toast"
import { useAuthStore } from "@/hooks"
import { cn } from "@/lib/utils"

import { sidebarNavGroups } from "./nav-config"

export function AppSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const user = useAuthStore((state) => state.user)
  const signOut = useAuthStore((state) => state.signOut)
  const [collapsed, setCollapsed] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  async function handleLogout() {
    setLoggingOut(true)
    const response = await fetch("/api/auth/logout", { method: "POST" })

    if (!response.ok) {
      setLoggingOut(false)
      notifyError("Log out failed", "Could not end the session. Try again.")
      return
    }

    signOut()
    notifySuccess("Logged out", "Sign in again to continue.")
    router.replace("/")
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target
      if (
        target instanceof HTMLElement &&
        target.closest("input, textarea, select, [contenteditable='true']")
      ) {
        return
      }

      if (event.key === "ArrowLeft") {
        setCollapsed(true)
      }

      if (event.key === "ArrowRight") {
        setCollapsed(false)
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  return (
    <aside
      className={cn(
        "sticky top-0 flex h-dvh shrink-0 flex-col p-3 transition-[width] duration-200 print:hidden",
        collapsed ? "w-[96px]" : "w-[320px]"
      )}
    >
      <div className="flex h-full flex-col rounded-[28px] border border-white/10 bg-[#111827] px-3 py-4 shadow-[0_8px_30px_rgba(0,0,0,0.35)]">
        <div
          className={cn(
            "flex items-center gap-3",
            collapsed ? "justify-center" : ""
          )}
        >
          <Image
            src="/avatar.svg"
            alt={user?.name || "Sago ERP"}
            width={52}
            height={52}
            className="rounded-2xl"
            priority
          />
          {!collapsed ? (
            <p className="text-[15px] font-semibold text-zinc-50">
              {user?.name || "Sago ERP"}
            </p>
          ) : null}
        </div>

        <Separator className="my-4 bg-white/10" />

        <nav className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto [scrollbar-width:none]">
          {sidebarNavGroups.map((group, groupIndex) => (
            <div key={group.title} className="flex flex-col gap-0.5">
              {!collapsed ? (
                <p className="px-3 pb-1 text-[12px] font-medium text-zinc-500">
                  {group.title}
                </p>
              ) : null}
              {group.items.map((item) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href)
                const Icon = item.icon

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "group relative flex items-center gap-3 rounded-2xl px-3 py-2 text-[14px] text-zinc-400 transition-colors",
                      collapsed && "justify-center px-0 py-2.5",
                      isActive
                        ? "bg-white/10 font-medium text-[#4ade80] ring-1 ring-white/10"
                        : "hover:bg-white/5 hover:text-zinc-100"
                    )}
                  >
                    <Icon
                      className={cn(
                        "size-[18px] shrink-0",
                        isActive ? "text-[#4ade80]" : "text-zinc-500"
                      )}
                    />
                    {!collapsed ? (
                      <span className="flex-1">{item.label}</span>
                    ) : (
                      <span className="pointer-events-none absolute left-[calc(100%+10px)] z-20 hidden rounded-md bg-zinc-800 px-2.5 py-1 text-xs font-medium whitespace-nowrap text-white group-hover:block">
                        {item.label}
                      </span>
                    )}
                  </Link>
                )
              })}
              {groupIndex < sidebarNavGroups.length - 1 ? (
                <Separator
                  className={cn(
                    "bg-white/10",
                    collapsed ? "mx-auto my-2 w-8" : "mt-2"
                  )}
                />
              ) : null}
            </div>
          ))}
        </nav>

        <div className="mt-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            aria-label="Log out"
            className={cn(
              "group relative flex items-center gap-3 rounded-2xl px-3 py-2 text-[14px] text-zinc-400 transition-colors hover:bg-white/5 hover:text-zinc-100 disabled:opacity-50",
              collapsed && "justify-center px-0 py-2.5"
            )}
          >
            <LogOut className="size-[18px] shrink-0 text-zinc-500" />
            {!collapsed ? (
              <span className="flex-1 text-left">
                {loggingOut ? "Logging out..." : "Log out"}
              </span>
            ) : (
              <span className="pointer-events-none absolute left-[calc(100%+10px)] z-20 hidden rounded-md bg-zinc-800 px-2.5 py-1 text-xs font-medium whitespace-nowrap text-white group-hover:block">
                Log out
              </span>
            )}
          </button>

          <div className="flex justify-center">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              onClick={() => setCollapsed((value) => !value)}
              className="size-9 rounded-full bg-[#0b1220] text-zinc-300 shadow-sm ring-1 ring-white/10 hover:bg-white/10"
            >
              {collapsed ? (
                <ChevronRight className="size-4" />
              ) : (
                <ChevronLeft className="size-4" />
              )}
            </Button>
          </div>
        </div>
      </div>
    </aside>
  )
}
