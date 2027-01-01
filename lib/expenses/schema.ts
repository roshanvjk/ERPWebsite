import { z } from "zod"

export const EXPENSE_PAYMENT_METHODS = [
  "Cash",
  "Bank Transfer",
  "UPI",
  "Cheque",
] as const

export const EXPENSE_CATEGORIES = [
  "Electricity & Power",
  "Fuel & Firewood",
  "Labor & Wages",
  "Transport & Freight",
  "Machinery Maintenance",
  "Packaging",
  "Office & Admin",
  "Other",
] as const

export const expenseInputSchema = z.object({
  expense_date: z.string().trim().min(1, "Expense date is required"),
  category: z.string().trim().min(1, "Expense category is required"),
  description: z.string().trim().min(1, "Expense description is required"),
  amount: z.coerce.number().positive("Amount must be greater than 0"),
  payment_method: z.enum(EXPENSE_PAYMENT_METHODS),
  paid_to: z.string().trim().min(1, "Paid To is required"),
  reference_no: z.string().trim().default(""),
  notes: z.string().trim().default(""),
})

export type ExpenseInput = z.infer<typeof expenseInputSchema>

export type ExpenseRecord = {
  id: string
  expense_no: string
  expense_date: string
  category: string
  description: string
  amount: number
  payment_method: "Cash" | "Bank Transfer" | "UPI" | "Cheque"
  paid_to: string
  reference_no: string
  notes: string
  created_at: string
  updated_at: string
}
