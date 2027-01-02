import { requireAuth } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

import { createServiceClient } from "@/db/supabase"
import { calculateBill } from "@/lib/billing/calculations"
import { billInputSchema } from "@/lib/billing/schema"

type RouteContext = {
  params: Promise<{ id: string }>
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const authCheck = await requireAuth({ moduleName: "bills" })
  if (!authCheck.ok) return authCheck.response
  try {
    const { id } = await context.params
    const supabase = createServiceClient()

    const { data, error } = await supabase
      .from("bills")
      .select("*, parties(id, party_name, company_name)")
      .eq("id", id)
      .single()

    if (error) {
      const status = error.code === "PGRST116" ? 404 : 500
      return NextResponse.json(
        { error: status === 404 ? "Bill not found" : error.message },
        { status }
      )
    }

    return NextResponse.json({ bill: data })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const authCheck = await requireAuth({ moduleName: "bills" })
  if (!authCheck.ok) return authCheck.response
  try {
    const { id } = await context.params
    const body = await request.json()
    const parsed = billInputSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid bill data",
          issues: parsed.error.issues,
        },
        { status: 400 }
      )
    }

    const input = parsed.data
    const pointsArray =
      input.points && input.points.length > 0
        ? input.points
        : [input.point1 ?? null, input.point2 ?? null, input.point3 ?? null]

    const calc =
      input.items && input.items.length > 1
        ? (() => {
            const itemCalcs = input.items.map((item) =>
              calculateBill({
                firstWeight: item.net_weight,
                lastWeight: 0,
                pointRate: item.point_rate,
                points: item.points,
              })
            )
            return {
              averagePoint: itemCalcs[0].averagePoint,
              grossWeight: Number(
                (Number(input.first_weight) - Number(input.last_weight)).toFixed(2)
              ),
              sandDeduction: Number(
                itemCalcs.reduce((s, c) => s + c.sandDeduction, 0).toFixed(2)
              ),
              sandReducedWeight: Number(
                itemCalcs.reduce((s, c) => s + c.sandReducedWeight, 0).toFixed(2)
              ),
              pointValue: Number(
                itemCalcs.reduce((s, c) => s + c.pointValue, 0).toFixed(2)
              ),
              pushWagesDeduction: Number(
                itemCalcs.reduce((s, c) => s + c.pushWagesDeduction, 0).toFixed(2)
              ),
              afterPushWages: Number(
                itemCalcs.reduce((s, c) => s + c.afterPushWages, 0).toFixed(2)
              ),
              weightWagesDeduction: Number(
                itemCalcs.reduce((s, c) => s + c.weightWagesDeduction, 0).toFixed(2)
              ),
              afterWeightWages: Number(
                itemCalcs.reduce((s, c) => s + c.afterWeightWages, 0).toFixed(2)
              ),
              commission: Number(
                itemCalcs.reduce((s, c) => s + c.commission, 0).toFixed(2)
              ),
              totalAmount: Number(
                itemCalcs.reduce((s, c) => s + c.totalAmount, 0).toFixed(2)
              ),
              bags: Number(itemCalcs.reduce((s, c) => s + c.bags, 0).toFixed(2)),
            }
          })()
        : calculateBill({
            firstWeight: input.first_weight,
            lastWeight: input.last_weight,
            pointRate: input.point_rate,
            points: pointsArray,
          })

    const supabase = createServiceClient()
    const basePayload = {
      party_id: input.party_id,
      lorry_number: input.lorry_number,
      material: input.material,
      first_weight: input.first_weight,
      last_weight: input.last_weight,
      gross_weight: calc.grossWeight,
      sand_deduction: calc.sandDeduction,
      sand_reduced_weight: calc.sandReducedWeight,
      point_rate: input.point_rate,
      point1: pointsArray[0] ?? null,
      point2: pointsArray[1] ?? null,
      point3: pointsArray[2] ?? null,
      average_point: calc.averagePoint,
      point_value: calc.pointValue,
      push_wages_deduction: calc.pushWagesDeduction,
      after_push_wages: calc.afterPushWages,
      weight_wages_deduction: calc.weightWagesDeduction,
      after_weight_wages: calc.afterWeightWages,
      commission: calc.commission,
      total_amount: calc.totalAmount,
      bags: calc.bags,
      updated_at: new Date().toISOString(),
    }

    let { data, error } = await supabase
      .from("bills")
      .update({ ...basePayload, points: pointsArray, items: input.items ?? null })
      .eq("id", id)
      .select("*, parties(id, party_name, company_name)")
      .single()

    if (error && (error.message?.includes("points") || error.message?.includes("items"))) {
      const retry = await supabase
        .from("bills")
        .update(basePayload)
        .eq("id", id)
        .select("*, parties(id, party_name, company_name)")
        .single()
      data = retry.data
      error = retry.error
    }

    if (error) {
      const status = error.code === "PGRST116" ? 404 : 500
      return NextResponse.json(
        { error: status === 404 ? "Bill not found" : error.message },
        { status }
      )
    }

    return NextResponse.json({ bill: data })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const authCheck = await requireAuth({ moduleName: "bills" })
  if (!authCheck.ok) return authCheck.response
  try {
    const { id } = await context.params
    const supabase = createServiceClient()

    const { error } = await supabase.from("bills").delete().eq("id", id)

    if (error) {
      return NextResponse.json(
        { error: error.message || "Failed to delete bill" },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
