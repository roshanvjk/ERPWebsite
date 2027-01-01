import { z } from "zod"

const optionalPointSchema = z.preprocess(
  (val) => (val === "" || val === null || val === undefined ? null : Number(val)),
  z.number().min(0, "Point must be 0 or greater").nullable()
)

export const billItemInputSchema = z.object({
  material: z.string().trim().min(1, "Material is required"),
  net_weight: z.coerce.number().min(0, "Net weight must be 0 or greater"),
  point_rate: z.coerce.number().min(0, "Point rate must be 0 or greater"),
  points: z.array(optionalPointSchema).min(1).max(6),
})

export type BillItemInput = z.infer<typeof billItemInputSchema>

export const billInputSchema = z.object({
  weight_entry_id: z.string().uuid().nullable().optional(),
  party_id: z.string().uuid("Please select a valid party"),
  lorry_number: z.string().trim().min(1, "Lorry number is required"),
  material: z.string().trim().min(1, "Material is required"),
  first_weight: z.coerce.number().min(0, "First weight must be 0 or greater"),
  last_weight: z.coerce.number().min(0, "Last weight must be 0 or greater"),
  point_rate: z.coerce.number().min(0, "Point rate must be 0 or greater"),
  points: z.array(optionalPointSchema).min(1).max(6).optional(),
  items: z.array(billItemInputSchema).min(1).max(2).optional(),
  point1: optionalPointSchema.optional(),
  point2: optionalPointSchema.optional(),
  point3: optionalPointSchema.optional(),
})

export type BillInput = z.infer<typeof billInputSchema>

export type BillRecord = {
  id: string
  bill_no: string
  weight_entry_id: string | null
  party_id: string
  bill_date: string
  lorry_number: string
  material: string
  first_weight: number
  last_weight: number
  gross_weight: number
  sand_deduction: number
  sand_reduced_weight: number
  point_rate: number
  points?: Array<number | null> | null
  items?: BillItemInput[] | null
  point1: number | null
  point2: number | null
  point3: number | null
  average_point: number
  point_value: number
  push_wages_deduction: number
  after_push_wages: number
  weight_wages_deduction: number
  after_weight_wages: number
  commission: number
  total_amount: number
  bags: number
  created_at: string
  updated_at: string
  parties?: {
    id: string
    party_name: string
    company_name: string
  } | null
}
