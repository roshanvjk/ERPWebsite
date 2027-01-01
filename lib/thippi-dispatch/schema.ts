import { z } from "zod"

export const thippiDispatchInputSchema = z.object({
  dispatch_date: z.string().trim().min(1, "Dispatch date is required"),
  andar: z.string().trim().min(1, "Andar (Receiver / Destination) is required"),
  lorry_number: z.string().trim().min(1, "Lorry number is required"),
})

export type ThippiDispatchInput = z.infer<typeof thippiDispatchInputSchema>

export type ThippiDispatch = {
  id: string
  dispatch_date: string
  andar: string
  lorry_number: string
  created_at: string
  updated_at: string
}
