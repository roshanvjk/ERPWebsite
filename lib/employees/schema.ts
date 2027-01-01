import { z } from "zod"

export const SALARY_TYPES = ["Weekly", "Monthly", "Daily"] as const
export const SALARY_ENTRY_KINDS = ["Salary", "Advance"] as const
export const SALARY_PAYMENT_METHODS = ["Cash", "Bank Transfer", "UPI", "Cheque"] as const
export const SALARY_PAYMENT_STATUSES = ["Paid", "Pending"] as const

export const employeeInputSchema = z.object({
  employee_name: z.string().trim().min(1, "Employee name is required"),
  phone_number: z.string().trim().default(""),
  address: z.string().trim().default(""),
  joining_date: z.string().trim().min(1, "Joining date is required"),
  job_type: z.string().trim().min(1, "Job / Work type is required"),
  salary_type: z.enum(SALARY_TYPES),
  salary_amount: z.coerce.number().min(0, "Salary amount must be 0 or greater"),
  is_active: z.boolean().default(true),
})

export type EmployeeInput = z.infer<typeof employeeInputSchema>

export type EmployeeRecord = EmployeeInput & {
  id: string
  employee_no: string
  created_at: string
  updated_at: string
}

export const salaryEntryInputSchema = z.object({
  payment_date: z.string().trim().min(1, "Salary payment date is required"),
  employee_id: z.string().uuid("Please select a valid Employee"),
  entry_kind: z.enum(SALARY_ENTRY_KINDS).default("Salary"),
  salary_period: z.string().trim().min(1, "Salary period is required"),
  amount_payable: z.coerce.number().min(0, "Amount payable must be 0 or greater"),
  advance_deduction: z.coerce.number().min(0, "Advance deduction must be 0 or greater").default(0),
  other_deductions: z.coerce.number().min(0, "Other deductions must be 0 or greater").default(0),
  payment_method: z.enum(SALARY_PAYMENT_METHODS),
  payment_status: z.enum(SALARY_PAYMENT_STATUSES),
})

export type SalaryEntryInput = z.infer<typeof salaryEntryInputSchema>

export type SalaryEntryRecord = SalaryEntryInput & {
  id: string
  net_salary: number
  created_at: string
  updated_at: string
  employees?: {
    id: string
    employee_no: string
    employee_name: string
    salary_type: string
  } | null
}
