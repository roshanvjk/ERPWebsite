import { z } from "zod"

export const dispatchInputSchema = z.object({
  dispatch_date: z.string().trim().min(1, "Dispatch date is required"),
  party_id: z.string().uuid("Please select a valid Customer / Party"),
  product_name: z.string().trim().min(1, "Product name is required"),
  number_of_bags: z.coerce.number().positive("Number of bags must be greater than 0"),
  bag_weight: z.coerce.number().positive("Bag weight must be greater than 0"),
  lorry_number: z.string().trim().min(1, "Lorry number is required"),
  driver_name: z.string().trim().default(""),
  destination: z.string().trim().min(1, "Destination is required"),
  notes: z.string().trim().default(""),
})

export type DispatchInput = z.infer<typeof dispatchInputSchema>

export type DispatchRecord = {
  id: string
  dispatch_date: string
  party_id: string
  product_name: string
  number_of_bags: number
  bag_weight: number
  total_quantity: number
  lorry_number: string
  driver_name: string
  destination: string
  notes: string
  created_at: string
  updated_at: string
  parties?: {
    id: string
    party_name: string
    company_name: string
  } | null
}
