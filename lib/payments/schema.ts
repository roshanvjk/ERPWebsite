import { z } from "zod"

export const PAYMENT_TYPES = ["Received", "Paid"] as const
export const PAYMENT_METHODS = ["Cash", "Bank Transfer", "UPI", "Cheque"] as const
export const REFERENCE_TYPES = ["Bill", "Dispatch", "Purchase", "Other"] as const

export const paymentInputSchema = z.object({
  payment_date: z.string().trim().min(1, "Payment date is required"),
  party_id: z.string().uuid("Please select a valid Party"),
  payment_type: z.enum(PAYMENT_TYPES),
  amount: z.coerce.number().positive("Payment amount must be greater than 0"),
  payment_method: z.enum(PAYMENT_METHODS),
  transaction_ref: z.string().trim().default(""),
  reference_type: z.enum(REFERENCE_TYPES).default("Other"),
  reference_no: z.string().trim().default(""),
  notes: z.string().trim().default(""),
})

export type PaymentInput = z.infer<typeof paymentInputSchema>

export type PaymentRecord = {
  id: string
  payment_no: string
  payment_date: string
  party_id: string
  payment_type: "Received" | "Paid"
  amount: number
  payment_method: "Cash" | "Bank Transfer" | "UPI" | "Cheque"
  transaction_ref: string
  reference_type: "Bill" | "Dispatch" | "Purchase" | "Other"
  reference_no: string
  notes: string
  created_at: string
  updated_at: string
  parties?: {
    id: string
    party_name: string
    company_name: string
  } | null
}
