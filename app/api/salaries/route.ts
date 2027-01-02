import { requireAuth } from "@/lib/auth/guard"
import { NextRequest, NextResponse } from "next/server"

import { createServiceClient } from "@/db/supabase"
import { salaryEntryInputSchema } from "@/lib/employees/schema"

export async function GET(request: NextRequest) {
  const authCheck = await requireAuth({ requireAdmin: true, moduleName: "salaries" })
  if (!authCheck.ok) return authCheck.response
  try {
    const supabase = createServiceClient()
    const query = request.nextUrl.searchParams.get("q")?.trim()
    const from = request.nextUrl.searchParams.get("from")?.trim()
    const to = request.nextUrl.searchParams.get("to")?.trim()
    const employeeId = request.nextUrl.searchParams.get("employee_id")?.trim()
    const paymentStatus = request.nextUrl.searchParams.get("payment_status")?.trim()

    let dbQuery = supabase
      .from("salary_entries")
      .select("*, employees(id, employee_no, employee_name, salary_type)")
      .order("payment_date", { ascending: false })
      .order("created_at", { ascending: false })

    if (from) dbQuery = dbQuery.gte("payment_date", from)
    if (to) dbQuery = dbQuery.lte("payment_date", to)
    if (employeeId) dbQuery = dbQuery.eq("employee_id", employeeId)
    if (paymentStatus === "Paid" || paymentStatus === "Pending") {
      dbQuery = dbQuery.eq("payment_status", paymentStatus)
    }
    if (query) {
      const escaped = query.replace(/[%_]/g, "\\$&")
      dbQuery = dbQuery.or(`salary_period.ilike.%${escaped}%`)
    }

    const { data, error } = await dbQuery

    if (error) {
      return NextResponse.json(
        { error: error.message || "Failed to load salary entries" },
        { status: 500 }
      )
    }

    const salaries = data ?? []
    let totalSalaryExpense = 0
    let pendingAmount = 0

    const empMap = new Map<
      string,
      {
        employeeId: string
        employeeNo: string
        employeeName: string
        totalPaid: number
        totalPending: number
        entries: number
      }
    >()

    const dateMap = new Map<
      string,
      { date: string; paid: number; pending: number; count: number }
    >()

    for (const s of salaries) {
      const net = Number(s.net_salary || 0)
      if (s.payment_status === "Paid") totalSalaryExpense += net
      else pendingAmount += net

      const empObj = Array.isArray(s.employees) ? s.employees[0] : s.employees
      const eRow = empMap.get(s.employee_id) ?? {
        employeeId: s.employee_id,
        employeeNo: empObj?.employee_no ?? "-",
        employeeName: empObj?.employee_name ?? "Unknown",
        totalPaid: 0,
        totalPending: 0,
        entries: 0,
      }
      if (s.payment_status === "Paid") {
        eRow.totalPaid = Number((eRow.totalPaid + net).toFixed(2))
      } else {
        eRow.totalPending = Number((eRow.totalPending + net).toFixed(2))
      }
      eRow.entries += 1
      empMap.set(s.employee_id, eRow)

      const dRow = dateMap.get(s.payment_date) ?? {
        date: s.payment_date,
        paid: 0,
        pending: 0,
        count: 0,
      }
      if (s.payment_status === "Paid") {
        dRow.paid = Number((dRow.paid + net).toFixed(2))
      } else {
        dRow.pending = Number((dRow.pending + net).toFixed(2))
      }
      dRow.count += 1
      dateMap.set(s.payment_date, dRow)
    }

    return NextResponse.json({
      salaries,
      totalSalaryExpense: Number(totalSalaryExpense.toFixed(2)),
      pendingAmount: Number(pendingAmount.toFixed(2)),
      employeeReport: Array.from(empMap.values()),
      dateReport: Array.from(dateMap.values()),
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const authCheck = await requireAuth({ requireAdmin: true, moduleName: "salaries" })
  if (!authCheck.ok) return authCheck.response
  try {
    const body = await request.json()
    const parsed = salaryEntryInputSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid salary entry data",
          issues: parsed.error.issues,
        },
        { status: 400 }
      )
    }

    const input = parsed.data
    const netSalary = Math.max(
      0,
      Number(
        (input.amount_payable - input.advance_deduction - input.other_deductions).toFixed(2)
      )
    )

    const supabase = createServiceClient()
    const { data, error } = await supabase
      .from("salary_entries")
      .insert({
        ...input,
        net_salary: netSalary,
      })
      .select("*, employees(id, employee_no, employee_name, salary_type)")
      .single()

    if (error) {
      return NextResponse.json(
        { error: error.message || "Failed to save salary entry" },
        { status: 500 }
      )
    }

    return NextResponse.json({ salary: data }, { status: 201 })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
