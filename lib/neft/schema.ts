import { z } from "zod"

export const neftFormInputSchema = z.object({
  form_date: z.string().trim().default(""),
  branch_name: z.string().trim().default(""),
  pan_no: z.string().trim().default(""),
  amount_numeric: z.string().trim().default(""),
  amount_words: z.string().trim().default(""),
  payment_mode: z.enum(["", "Cash", "Cheque", "Debit"]).default(""),
  applicant_account_no: z.string().trim().default(""),
  cheque_no: z.string().trim().default(""),
  cheque_date: z.string().trim().default(""),
  remitter_name: z.string().trim().default(""),
  applicant_address: z.string().trim().default(""),
  applicant_mobile: z.string().trim().default(""),
  beneficiary_name: z.string().trim().default(""),
  beneficiary_account_no: z.string().trim().default(""),
  beneficiary_bank_name: z.string().trim().default(""),
  ifsc_code: z.string().trim().default(""),
  beneficiary_branch_address: z.string().trim().default(""),
  sender_to_receiver: z.string().trim().default(""),
  primary_applicant_name: z.string().trim().default(""),
  joint_applicant_1_name: z.string().trim().default(""),
  joint_applicant_2_name: z.string().trim().default(""),
})

export type NeftFormInput = z.infer<typeof neftFormInputSchema>

export type NeftFormRecord = NeftFormInput & {
  id: string
  form_no: string
  created_at: string
  updated_at: string
}
