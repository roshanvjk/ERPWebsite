import { requireAuth } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

import { createServiceClient } from "@/db/supabase"
import { expenseInputSchema } from "@/lib/expenses/schema"

export async function GET(request: NextRequest) {
  const authCheck = await requireAuth({ moduleName: "expenses" })
  if (!authCheck.ok) return authCheck.response
  try {
    const supabase = createServiceClient()
    const query = request.nextUrl.searchParams.get("q")?.trim()
    const from = request.nextUrl.searchParams.get("from")?.trim()
    const to = request.nextUrl.searchParams.get("to")?.trim()
    const category = request.nextUrl.searchParams.get("category")?.trim()

    let dbQuery = supabase
      .from("expenses")
      .select("*")
      .order("expense_date", { ascending: false })
      .order("created_at", { ascending: false })

    if (from) dbQuery = dbQuery.gte("expense_date", from)
    if (to) dbQuery = dbQuery.lte("expense_date", to)
    if (category) dbQuery = dbQuery.eq("category", category)
    if (query) {
      const escaped = query.replace(/[%_]/g, "\\$&")
      dbQuery = dbQuery.or(
        `expense_no.ilike.%${escaped}%,category.ilike.%${escaped}%,description.ilike.%${escaped}%,paid_to.ilike.%${escaped}%,reference_no.ilike.%${escaped}%`
      )
    }

    const { data, error } = await dbQuery

    if (error) {
      return NextResponse.json(
        { error: error.message || "Failed to load expenses" },
        { status: 500 }
      )
    }

    const expenses = data ?? []
    let totalExpense = 0

    const categoryMap = new Map<string, { category: string; total: number; count: number }>()
    const dateMap = new Map<string, { date: string; total: number; count: number }>()
    const monthMap = new Map<string, { month: string; total: number; count: number }>()

    for (const exp of expenses) {
      const amt = Number(exp.amount || 0)
      totalExpense += amt

      const cRow = categoryMap.get(exp.category) ?? {
        category: exp.category,
        total: 0,
        count: 0,
      }
      cRow.total = Number((cRow.total + amt).toFixed(2))
      cRow.count += 1
      categoryMap.set(exp.category, cRow)

      const dRow = dateMap.get(exp.expense_date) ?? {
        date: exp.expense_date,
        total: 0,
        count: 0,
      }
      dRow.total = Number((dRow.total + amt).toFixed(2))
      dRow.count += 1
      dateMap.set(exp.expense_date, dRow)

      const monthKey = String(exp.expense_date).slice(0, 7)
      const mRow = monthMap.get(monthKey) ?? {
        month: monthKey,
        total: 0,
        count: 0,
      }
      mRow.total = Number((mRow.total + amt).toFixed(2))
      mRow.count += 1
      monthMap.set(monthKey, mRow)
    }

    return NextResponse.json({
      expenses,
      totalExpense: Number(totalExpense.toFixed(2)),
      categoryReport: Array.from(categoryMap.values()).sort((a, b) => b.total - a.total),
      dateReport: Array.from(dateMap.values()),
      monthlyReport: Array.from(monthMap.values()).sort((a, b) =>
        b.month.localeCompare(a.month)
      ),
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const authCheck = await requireAuth({ moduleName: "expenses" })
  if (!authCheck.ok) return authCheck.response
  try {
    const body = await request.json()
    const parsed = expenseInputSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid expense data",
          issues: parsed.error.issues,
        },
        { status: 400 }
      )
    }

    const supabase = createServiceClient()
    const { data: existingExpenses } = await supabase
      .from("expenses")
      .select("expense_no")

    let maxNum = 0
    for (const row of existingExpenses ?? []) {
      const match = row.expense_no?.match(/(\d+)$/)
      if (match) {
        const num = Number(match[1])
        if (num > maxNum) maxNum = num
      }
    }
    const expenseNo = `EXP${String(maxNum + 1).padStart(3, "0")}`

    const { data, error } = await supabase
      .from("expenses")
      .insert({
        ...parsed.data,
        expense_no: expenseNo,
      })
      .select("*")
      .single()

    if (error) {
      return NextResponse.json(
        { error: error.message || "Failed to save expense" },
        { status: 500 }
      )
    }

    return NextResponse.json({ expense: data }, { status: 201 })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
