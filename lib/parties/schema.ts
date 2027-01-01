import { z } from "zod"

export const partyInputSchema = z.object({
  party_name: z.string().trim().min(1, "Party Name is required"),
  company_name: z.string().trim().default(""),
  contact_person: z.string().trim().default(""),
  mobile_number: z.string().trim().default(""),
  alternate_phone: z.string().trim().default(""),
  whatsapp_number: z.string().trim().default(""),
  email: z.string().trim().default(""),
  full_address: z.string().trim().default(""),
  street: z.string().trim().default(""),
  area_village: z.string().trim().default(""),
  city: z.string().trim().default(""),
  district: z.string().trim().default(""),
  state: z.string().trim().default(""),
  country: z.string().trim().default("India"),
  pin_code: z.string().trim().default(""),
  gst_number: z.string().trim().default(""),
  pan_number: z.string().trim().default(""),
  bank_account_holder: z.string().trim().default(""),
  bank_account_number: z.string().trim().default(""),
  bank_name: z.string().trim().default(""),
  branch_name: z.string().trim().default(""),
  ifsc_code: z.string().trim().default(""),
  upi_id: z.string().trim().default(""),
  is_active: z.boolean().default(true),
})

export type PartyInput = z.infer<typeof partyInputSchema>

export type Party = PartyInput & {
  id: string
  created_at: string
  updated_at: string
}
