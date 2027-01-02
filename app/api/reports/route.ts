import { requireAuth } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"
import { format, startOfWeek } from "date-fns"

import { createServiceClient } from "@/db/supabase"

export async function GET(request: NextRequest) {
  const authCheck = await requireAuth({ requireAdmin: true, moduleName: "reports" })
  if (!authCheck.ok) return authCheck.response
  try {
    const supabase = createServiceClient()
    const from = request.nextUrl.searchParams.get("from")?.trim()
    const to = request.nextUrl.searchParams.get("to")?.trim()
    const category = request.nextUrl.searchParams.get("category")?.trim()
    const partyId = request.nextUrl.searchParams.get("party_id")?.trim()

    let billsQ = supabase
      .from("bills")
      .select("*, parties(id, party_name)")
      .order("bill_date", { ascending: false })
    if (from) billsQ = billsQ.gte("bill_date", from)
    if (to) billsQ = billsQ.lte("bill_date", `${to}T23:59:59.999Z`)
    if (partyId) billsQ = billsQ.eq("party_id", partyId)

    let roastingQ = supabase
      .from("roasting_drying_entries")
      .select("*")
      .order("processing_date", { ascending: false })
    if (from) roastingQ = roastingQ.gte("processing_date", from)
    if (to) roastingQ = roastingQ.lte("processing_date", to)

    let thippiQ = supabase
      .from("thippi_dispatches")
      .select("*")
      .order("dispatch_date", { ascending: false })
    if (from) thippiQ = thippiQ.gte("dispatch_date", from)
    if (to) thippiQ = thippiQ.lte("dispatch_date", to)

    let dispatchesQ = supabase
      .from("dispatches")
      .select("*, parties(id, party_name)")
      .order("dispatch_date", { ascending: false })
    if (from) dispatchesQ = dispatchesQ.gte("dispatch_date", from)
    if (to) dispatchesQ = dispatchesQ.lte("dispatch_date", to)
    if (partyId) dispatchesQ = dispatchesQ.eq("party_id", partyId)

    let paymentsQ = supabase
      .from("payments")
      .select("*, parties(id, party_name)")
      .order("payment_date", { ascending: false })
    if (from) paymentsQ = paymentsQ.gte("payment_date", from)
    if (to) paymentsQ = paymentsQ.lte("payment_date", to)
    if (partyId) paymentsQ = paymentsQ.eq("party_id", partyId)

    let expensesQ = supabase
      .from("expenses")
      .select("*")
      .order("expense_date", { ascending: false })
    if (from) expensesQ = expensesQ.gte("expense_date", from)
    if (to) expensesQ = expensesQ.lte("expense_date", to)
    if (category) expensesQ = expensesQ.eq("category", category)

    let salariesQ = supabase
      .from("salary_entries")
      .select("*, employees(id, employee_no, employee_name)")
      .order("payment_date", { ascending: false })
    if (from) salariesQ = salariesQ.gte("payment_date", from)
    if (to) salariesQ = salariesQ.lte("payment_date", to)

    const [
      billsRes,
      roastingRes,
      thippiRes,
      dispatchesRes,
      paymentsRes,
      expensesRes,
      salariesRes,
    ] = await Promise.all([
      billsQ,
      roastingQ,
      thippiQ,
      dispatchesQ,
      paymentsQ,
      expensesQ,
      salariesQ,
    ])

    const bills = billsRes.data ?? []
    const roasting = roastingRes.data ?? []
    const thippi = thippiRes.data ?? []
    const dispatches = dispatchesRes.data ?? []
    const payments = paymentsRes.data ?? []
    const expenses = expensesRes.data ?? []
    const salaries = salariesRes.data ?? []

    const totalPurchases = Number(
      bills.reduce((s, b) => s + Number(b.total_amount || 0), 0).toFixed(2)
    )
    const totalPurchaseBags = Number(
      bills.reduce((s, b) => s + Number(b.bags || 0), 0).toFixed(2)
    )
    const totalDispatchesQty = Number(
      dispatches.reduce((s, d) => s + Number(d.total_quantity || 0), 0).toFixed(2)
    )
    const totalDispatchBags = Number(
      dispatches.reduce((s, d) => s + Number(d.number_of_bags || 0), 0).toFixed(2)
    )
    const totalRoastingBags = Number(
      roasting.reduce((s, r) => s + Number(r.processed_quantity || 0), 0).toFixed(2)
    )

    const totalPaymentsReceived = Number(
      payments
        .filter((p) => p.payment_type === "Received")
        .reduce((s, p) => s + Number(p.amount || 0), 0)
        .toFixed(2)
    )
    const totalPaymentsPaid = Number(
      payments
        .filter((p) => p.payment_type === "Paid")
        .reduce((s, p) => s + Number(p.amount || 0), 0)
        .toFixed(2)
    )
    const totalExpenses = Number(
      expenses.reduce((s, e) => s + Number(e.amount || 0), 0).toFixed(2)
    )
    const totalSalariesPaid = Number(
      salaries
        .filter((s) => s.payment_status === "Paid")
        .reduce((sum, s) => sum + Number(s.net_salary || 0), 0)
        .toFixed(2)
    )
    const pendingBalances = Number((totalPurchases - totalPaymentsPaid).toFixed(2))
    const netProfitLoss = Number(
      (
        totalPaymentsReceived -
        (totalPurchases + totalExpenses + totalSalariesPaid)
      ).toFixed(2)
    )

    // Daily, Weekly, Monthly Purchase Reports
    const dailyPurchaseMap = new Map<string, { period: string; amount: number; count: number }>()
    const weeklyPurchaseMap = new Map<string, { period: string; amount: number; count: number }>()
    const monthlyPurchaseMap = new Map<string, { period: string; amount: number; count: number }>()

    for (const b of bills) {
      const d = new Date(b.bill_date)
      const dayKey = format(d, "yyyy-MM-dd")
      const weekKey = format(startOfWeek(d, { weekStartsOn: 1 }), "yyyy-MM-dd")
      const monthKey = format(d, "yyyy-MM")
      const amt = Number(b.total_amount || 0)

      for (const [map, key] of [
        [dailyPurchaseMap, dayKey],
        [weeklyPurchaseMap, `Week of ${weekKey}`],
        [monthlyPurchaseMap, monthKey],
      ] as const) {
        const row = map.get(key) ?? { period: key, amount: 0, count: 0 }
        row.amount = Number((row.amount + amt).toFixed(2))
        row.count += 1
        map.set(key, row)
      }
    }

    // Party-wise Transaction Reports
    const partyMap = new Map<
      string,
      {
        partyId: string
        partyName: string
        billed: number
        paid: number
        received: number
        dispatchedQty: number
        outstanding: number
      }
    >()

    for (const b of bills) {
      const pObj = Array.isArray(b.parties) ? b.parties[0] : b.parties
      const row = partyMap.get(b.party_id) ?? {
        partyId: b.party_id,
        partyName: pObj?.party_name ?? "Unknown",
        billed: 0,
        paid: 0,
        received: 0,
        dispatchedQty: 0,
        outstanding: 0,
      }
      row.billed = Number((row.billed + Number(b.total_amount || 0)).toFixed(2))
      partyMap.set(b.party_id, row)
    }

    for (const p of payments) {
      const pObj = Array.isArray(p.parties) ? p.parties[0] : p.parties
      const row = partyMap.get(p.party_id) ?? {
        partyId: p.party_id,
        partyName: pObj?.party_name ?? "Unknown",
        billed: 0,
        paid: 0,
        received: 0,
        dispatchedQty: 0,
        outstanding: 0,
      }
      if (p.payment_type === "Received") {
        row.received = Number((row.received + Number(p.amount || 0)).toFixed(2))
      } else {
        row.paid = Number((row.paid + Number(p.amount || 0)).toFixed(2))
      }
      partyMap.set(p.party_id, row)
    }

    for (const d of dispatches) {
      const pObj = Array.isArray(d.parties) ? d.parties[0] : d.parties
      const row = partyMap.get(d.party_id) ?? {
        partyId: d.party_id,
        partyName: pObj?.party_name ?? "Unknown",
        billed: 0,
        paid: 0,
        received: 0,
        dispatchedQty: 0,
        outstanding: 0,
      }
      row.dispatchedQty = Number(
        (row.dispatchedQty + Number(d.total_quantity || 0)).toFixed(2)
      )
      partyMap.set(d.party_id, row)
    }

    const partyTransactions = Array.from(partyMap.values()).map((r) => ({
      ...r,
      outstanding: Number((r.billed - r.paid).toFixed(2)),
    }))

    return NextResponse.json({
      summary: {
        totalPurchases,
        totalPurchaseBags,
        totalDispatchesQty,
        totalDispatchBags,
        totalRoastingBags,
        totalPaymentsReceived,
        totalPaymentsPaid,
        pendingBalances,
        totalExpenses,
        totalSalariesPaid,
        netProfitLoss,
      },
      dailyPurchases: Array.from(dailyPurchaseMap.values()),
      weeklyPurchases: Array.from(weeklyPurchaseMap.values()),
      monthlyPurchases: Array.from(monthlyPurchaseMap.values()),
      bills,
      roasting,
      thippi,
      dispatches,
      payments,
      expenses,
      salaries,
      partyTransactions,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
