import Link from "next/link"
import {
  Boxes,
  ChartNoAxesCombined,
  ClipboardList,
  Users,
} from "lucide-react"

const modules = [
  { label: "Sales orders", value: "128 open", icon: ClipboardList },
  { label: "Inventory", value: "1,942 SKUs", icon: Boxes },
  { label: "Finance", value: "On track", icon: ChartNoAxesCombined },
  { label: "People", value: "64 staff", icon: Users },
]

export function AuthPanel({
  title,
  actionHref,
  actionLabel,
  children,
}: {
  title: string
  actionHref: string
  actionLabel: string
  children: React.ReactNode
}) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#0b1220] p-4">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[28px] bg-[#111827] shadow-[0_24px_70px_rgba(0,0,0,0.45)] ring-1 ring-white/10 md:grid-cols-2">
        <section className="relative hidden min-h-[640px] flex-col justify-between bg-[#0f2744] p-8 text-white md:flex">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-sky-200 uppercase">
              Sago ERP
            </p>
            <h1 className="mt-6 max-w-sm text-4xl leading-tight font-semibold tracking-tight">
              Run the business from one workspace
            </h1>
            <p className="mt-3 max-w-sm text-sm leading-6 text-slate-300">
              Sales, inventory, finance, and people stay connected for every team.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {modules.map((module) => {
              const Icon = module.icon

              return (
                <div
                  key={module.label}
                  className="rounded-2xl border border-white/10 bg-white/5 p-4"
                >
                  <Icon className="size-4 text-sky-200" />
                  <p className="mt-3 text-sm font-medium">{module.label}</p>
                  <p className="mt-1 text-xs text-slate-300">{module.value}</p>
                </div>
              )
            })}
          </div>
        </section>

        <section className="flex min-h-[640px] flex-col bg-[#111827] px-8 py-6 text-zinc-100 sm:px-12">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-lg font-semibold tracking-tight text-zinc-50">
                Sago ERP
              </p>
              <p className="text-xs text-zinc-400">Business workspace</p>
            </div>
            <Link
              href={actionHref}
              className="text-sm font-medium text-zinc-300 hover:text-white"
            >
              {actionLabel}
            </Link>
          </div>

          <div className="flex flex-1 flex-col justify-center py-10">
            <h2 className="mb-2 text-4xl font-semibold tracking-tight text-zinc-50">
              {title}
            </h2>
            <p className="mb-8 text-sm text-zinc-400">
              Use your company account to continue.
            </p>
            {children}
          </div>

          <div className="flex items-center justify-between text-xs text-zinc-500">
            <p>© 2026 Sago ERP</p>
            <p>Support</p>
          </div>
        </section>
      </div>
    </main>
  )
}
