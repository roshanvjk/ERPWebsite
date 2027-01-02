import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"

import { requireAuth } from "@/lib/auth/guard"

const extractRequestSchema = z.object({
  images: z
    .array(
      z.object({
        name: z.string(),
        mimeType: z.string(),
        base64: z.string().min(1),
      })
    )
    .min(1, "At least one image is required")
    .max(20, "Maximum 20 images per batch"),
})

export type ExtractedBankDetails = {
  fileName: string
  beneficiary_name: string
  beneficiary_account_no: string
  ifsc_code: string
  beneficiary_bank_name: string
  error?: string
}

export async function POST(request: NextRequest) {
  const authCheck = await requireAuth({ moduleName: "neft-forms" })
  if (!authCheck.ok) return authCheck.response

  try {
    const body = await request.json()
    const parsed = extractRequestSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid image payload" },
        { status: 400 }
      )
    }

    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "GEMINI_API_KEY is not loaded. Add GEMINI_API_KEY to .env.local and restart `npm run dev`.",
        },
        { status: 400 }
      )
    }

    const results: ExtractedBankDetails[] = []

    for (const img of parsed.data.images) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `Extract bank details from this image and return ONLY valid JSON with these exact keys:
{
  "beneficiary_name": "",
  "beneficiary_account_no": "",
  "ifsc_code": "",
  "beneficiary_bank_name": ""
}
Use empty string "" if any field is not visible. No markdown, no extra text.`,
                    },
                    {
                      inlineData: {
                        mimeType: img.mimeType,
                        data: img.base64,
                      },
                    },
                  ],
                },
              ],
            }),
          }
        )

        const json = await res.json()
        if (!res.ok) {
          results.push({
            fileName: img.name,
            beneficiary_name: "",
            beneficiary_account_no: "",
            ifsc_code: "",
            beneficiary_bank_name: "",
            error: json?.error?.message || `Gemini API error (${res.status})`,
          })
          continue
        }

        const rawText: string =
          json?.candidates?.[0]?.content?.parts?.[0]?.text ?? "{}"
        const cleaned = rawText.replace(/```json|```/g, "").trim()
        const data = JSON.parse(cleaned)

        results.push({
          fileName: img.name,
          beneficiary_name: String(data.beneficiary_name ?? "").trim(),
          beneficiary_account_no: String(data.beneficiary_account_no ?? "").trim(),
          ifsc_code: String(data.ifsc_code ?? "").trim().toUpperCase(),
          beneficiary_bank_name: String(data.beneficiary_bank_name ?? "").trim(),
        })
      } catch {
        results.push({
          fileName: img.name,
          beneficiary_name: "",
          beneficiary_account_no: "",
          ifsc_code: "",
          beneficiary_bank_name: "",
          error: "Could not extract details from this image",
        })
      }
    }

    return NextResponse.json({ results })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Extraction failed"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
