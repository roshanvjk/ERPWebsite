import { requireAuth } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

import { createServiceClient } from "@/db/supabase"
import { paymentInputSchema } from "@/lib/payments/schema"

export async function GET(request: NextRequest) {
  const authCheck = await requireAuth({ requireAdmin: true, moduleName: "payments" })
  if (!authCheck.ok) return authCheck.response
  try {
    const supabase = createServiceClient()
    const query = request.nextUrl.searchParams.get("q")?.trim()
    const from = request.nextUrl.searchParams.get("from")?.trim()
    const to = request.nextUrl.searchParams.get("to")?.trim()
    const partyId = request.nextUrl.searchParams.get("party_id")?.trim()
    const paymentType = request.nextUrl.searchParams.get("payment_type")?.trim()

    let dbQuery = supabase
      .from("payments")
      .select("*, parties(id, party_name, company_name)")
      .order("payment_date", { ascending: false })
      .order("created_at", { ascending: false })

    if (from) dbQuery = dbQuery.gte("payment_date", from)
    if (to) dbQuery = dbQuery.lte("payment_date", to)
    if (partyId) dbQuery = dbQuery.eq("party_id", partyId)
    if (paymentType === "Received" || paymentType === "Paid") {
      dbQuery = dbQuery.eq("payment_type", paymentType)
    }
    if (query) {
      const escaped = query.replace(/[%_]/g, "\\$&")
      dbQuery = dbQuery.or(
        `payment_no.ilike.%${escaped}%,transaction_ref.ilike.%${escaped}%,reference_no.ilike.%${escaped}%,notes.ilike.%${escaped}%`
      )
    }

    const [{ data, error }, { data: billRows }] = await Promise.all([
      dbQuery,
      supabase.from("bills").select("party_id, total_amount, parties(id, party_name)"),
    ])

    if (error) {
      return NextResponse.json(
        { error: error.message || "Failed to load payments" },
        { status: 500 }
      )
    }

    const payments = data ?? []

    let totalReceived = 0
    let totalPaid = 0

    const dateMap = new Map<
      string,
      { date: string; received: number; paid: number; count: number }
    >()

    const partyMap = new Map<
      string,
      {
        partyId: string
        partyName: string
        totalBilled: number
        totalPaid: number
        totalReceived: number
        outstanding: number
      }
    >()

    for (const bill of billRows ?? []) {
      const pId = bill.party_id
      if (!pId) continue
      const partyObj = Array.isArray(bill.parties) ? bill.parties[0] : bill.parties
      const existing = partyMap.get(pId) ?? {
        partyId: pId,
        partyName: partyObj?.party_name ?? "Unknown Party",
        totalBilled: 0,
        totalPaid: 0,
        totalReceived: 0,
        outstanding: 0,
      }
      existing.totalBilled = Number(
        (existing.totalBilled + Number(bill.total_amount || 0)).toFixed(2)
      )
      partyMap.set(pId, existing)
    }

    for (const p of payments) {
      const amt = Number(p.amount || 0)
      if (p.payment_type === "Received") totalReceived += amt
      else totalPaid += amt

      const dRow = dateMap.get(p.payment_date) ?? {
        date: p.payment_date,
        received: 0,
        paid: 0,
        count: 0,
      }
      if (p.payment_type === "Received") {
        dRow.received = Number((dRow.received + amt).toFixed(2))
      } else {
        dRow.paid = Number((dRow.paid + amt).toFixed(2))
      }
      dRow.count += 1
      dateMap.set(p.payment_date, dRow)

      const pRow = partyMap.get(p.party_id) ?? {
        partyId: p.party_id,
        partyName: p.parties?.party_name ?? "Unknown Party",
        totalBilled: 0,
        totalPaid: 0,
        totalReceived: 0,
        outstanding: 0,
      }
      if (p.payment_type === "Received") {
        pRow.totalReceived = Number((pRow.totalReceived + amt).toFixed(2))
      } else {
        pRow.totalPaid = Number((pRow.totalPaid + amt).toFixed(2))
      }
      partyMap.set(p.party_id, pRow)
    }

    const partyBalances = Array.from(partyMap.values()).map((row) => ({
      ...row,
      outstanding: Number((row.totalBilled - row.totalPaid).toFixed(2)),
    }))

    return NextResponse.json({
      payments,
      totalReceived: Number(totalReceived.toFixed(2)),
      totalPaid: Number(totalPaid.toFixed(2)),
      partyBalances,
      dateReport: Array.from(dateMap.values()),
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const authCheck = await requireAuth({ requireAdmin: true, moduleName: "payments" })
  if (!authCheck.ok) return authCheck.response
  try {
    const body = await request.json()
    const parsed = paymentInputSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid payment data",
          issues: parsed.error.issues,
        },
        { status: 400 }
      )
    }

    const input = parsed.data
    const supabase = createServiceClient()

    const { data: existingPayments } = await supabase
      .from("payments")
      .select("payment_no")

    let maxNum = 0
    for (const row of existingPayments ?? []) {
      const match = row.payment_no?.match(/(\d+)$/)
      if (match) {
        const num = Number(match[1])
        if (num > maxNum) maxNum = num
      }
    }
    const paymentNo = `PAY${String(maxNum + 1).padStart(3, "0")}`

    const { data, error } = await supabase
      .from("payments")
      .insert({
        ...input,
        payment_no: paymentNo,
      })
      .select("*, parties(id, party_name, company_name)")
      .single()

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json(
          {
            error:
              "Duplicate payment detected: this Transaction Reference Number already exists for this party.",
          },
          { status: 409 }
        )
      }
      return NextResponse.json(
        { error: error.message || "Failed to save payment" },
        { status: 500 }
      )
    }

    return NextResponse.json({ payment: data }, { status: 201 })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
