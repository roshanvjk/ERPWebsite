import type { LucideIcon } from "lucide-react"
import { Banknote, ChartColumn, Flame, Gauge, History, Landmark, PackageCheck, Receipt, Scale, ShieldCheck, SlidersHorizontal, Truck, User, UserCheck, Users, Wallet } from "lucide-react"

export type SidebarNavItem = {
  href: string
  label: string
  icon: LucideIcon
  adminOnly?: boolean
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
      { href: "/neft-forms", label: "NEFT / RTGS Forms", icon: Landmark },
      { href: "/payments", label: "Payment Management", icon: Wallet, adminOnly: true },
      { href: "/expenses", label: "Expenses Management", icon: Banknote },
      { href: "/employees", label: "Employees & Salary", icon: UserCheck, adminOnly: true },
      { href: "/parties", label: "Party Management", icon: Users },
      { href: "/reports", label: "Reports & Analytics", icon: ChartColumn, adminOnly: true },
      { href: "/audit-logs", label: "Audit Logs", icon: History },
    ],
  },
  {
    title: "Configuration",
    items: [
      { href: "/profile", label: "Profile", icon: User },
      { href: "/account-requests", label: "Account Requests", icon: ShieldCheck, adminOnly: true },
      { href: "/configs", label: "Configs", icon: SlidersHorizontal, adminOnly: true },
    ],
  },
]
