"use client"

import { Boxes, ClipboardList, Landmark, Users } from "lucide-react"

import { useAuthStore } from "@/hooks"

const stats = [
  { label: "Open orders", value: "128", note: "14 need approval", icon: ClipboardList },
  { label: "Low stock", value: "19", note: "Reorder this week", icon: Boxes },
  { label: "Receivables", value: "$84,200", note: "6 invoices overdue", icon: Landmark },
  { label: "Staff on shift", value: "42", note: "3 teams active", icon: Users },
]

const activity = [
  { item: "PO-1842", detail: "Steel fittings received", status: "Inventory" },
  { item: "SO-3091", detail: "Northwind order packed", status: "Sales" },
  { item: "INV-772", detail: "Payment posted", status: "Finance" },
  { item: "HR-118", detail: "Leave request approved", status: "People" },
]

export function ErpDashboard() {
  const user = useAuthStore((state) => state.user)

  return (
    <main className="flex flex-1 flex-col gap-6 p-6">
      <div>
        <p className="text-sm text-zinc-400">Sago ERP</p>
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-50">
          Welcome back{user?.name ? `, ${user.name}` : ""}
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Today’s operations across sales, stock, finance, and people.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon

          return (
            <div
              key={stat.label}
              className="rounded-3xl bg-[#111827] p-5 shadow-sm ring-1 ring-white/10"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-zinc-400">{stat.label}</p>
                <Icon className="size-4 text-sky-300" />
              </div>
              <p className="mt-3 text-3xl font-semibold tracking-tight text-zinc-50">
                {stat.value}
              </p>
              <p className="mt-1 text-xs text-zinc-500">{stat.note}</p>
            </div>
          )
        })}
      </div>

      <section className="rounded-3xl bg-[#111827] p-5 shadow-sm ring-1 ring-white/10">
        <h2 className="text-lg font-semibold text-zinc-50">Recent activity</h2>
        <div className="mt-4 divide-y divide-white/10">
          {activity.map((row) => (
            <div
              key={row.item}
              className="flex items-center justify-between gap-4 py-3 text-sm"
            >
              <div>
                <p className="font-medium text-zinc-50">{row.item}</p>
                <p className="text-zinc-400">{row.detail}</p>
              </div>
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-zinc-300">
                {row.status}
              </span>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}
