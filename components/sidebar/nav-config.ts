import type { LucideIcon } from "lucide-react"
import { Banknote, ChartColumn, Flame, Gauge, History, PackageCheck, Receipt, Scale, SlidersHorizontal, Truck, UserCheck, Users, Wallet } from "lucide-react"

export type SidebarNavItem = {
  href: string
  label: string
  icon: LucideIcon
}

export type SidebarNavGroup = {
  title: string
  items: SidebarNavItem[]
}

export const sidebarNavGroups: SidebarNavGroup[] = [
  {
    title: "Operations",
    items: [
      { href: "/", label: "Dashboard", icon: Gauge },
      { href: "/weights", label: "Weight Management", icon: Scale },
      { href: "/billing", label: "Billing", icon: Receipt },
      { href: "/roasting-drying", label: "Roasting & Drying", icon: Flame },
      { href: "/thippi-dispatch", label: "Thippi Dispatch", icon: Truck },
      { href: "/dispatches", label: "Dispatch Management", icon: PackageCheck },
      { href: "/payments", label: "Payment Management", icon: Wallet },
      { href: "/expenses", label: "Expenses Management", icon: Banknote },
      { href: "/employees", label: "Employees & Salary", icon: UserCheck },
      { href: "/parties", label: "Party Management", icon: Users },
      { href: "/reports", label: "Reports & Analytics", icon: ChartColumn },
      { href: "/audit-logs", label: "Audit Logs", icon: History },
    ],
  },
  {
    title: "Configuration",
    items: [{ href: "/configs", label: "Configs", icon: SlidersHorizontal }],
  },
]
