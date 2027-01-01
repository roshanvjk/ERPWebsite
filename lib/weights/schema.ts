import { z } from "zod"

export const weightEntryInputSchema = z.object({
  lorry_no: z.string().trim().min(1, "Lorry no is required"),
  rst_no: z.string().trim().min(1, "RST no is required").optional(),
  material: z.string().trim().min(1, "Material is required"),
  first_weight: z.coerce.number().min(0, "First weight must be 0 or greater"),
  second_weight: z.coerce.number().min(0, "Second weight must be 0 or greater"),
  net_weight: z.coerce.number().min(0, "Net weight must be 0 or greater").optional(),
  broker: z.string().trim().default(""),
  entry_time: z.string().trim().optional(),
  weight_charges: z.coerce.number().min(0, "Weight charges must be 0 or greater"),
})

export type WeightEntryInput = z.infer<typeof weightEntryInputSchema>

export type WeightEntry = {
  id: string
  lorry_no: string
  rst_no: string
  material: string
  first_weight: number
  second_weight: number
  net_weight: number
  broker: string
  entry_time: string
  weight_charges: number
  created_at: string
  updated_at: string
  has_bill?: boolean
}

export function computeNetWeight(firstWeight: number, secondWeight: number): number {
  return Math.abs(Number((firstWeight - secondWeight).toFixed(3)))
}
