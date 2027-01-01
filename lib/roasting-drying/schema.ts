import { z } from "zod"

export const roastingDryingInputSchema = z.object({
  processing_date: z.string().trim().min(1, "Processing date is required"),
  processed_quantity: z.coerce
    .number()
    .positive("Processed quantity must be greater than 0"),
  notes: z.string().trim().default(""),
})

export type RoastingDryingInput = z.infer<typeof roastingDryingInputSchema>

export type RoastingDryingEntry = {
  id: string
  processing_date: string
  processed_quantity: number
  notes: string
  created_at: string
  updated_at: string
}
