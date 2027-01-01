"use client"

import * as React from "react"
import { format } from "date-fns"
import { Printer } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { calculateBill, type BillCalculationResult } from "@/lib/billing/calculations"
import type { BillItemInput } from "@/lib/billing/schema"

export type BillReceiptData = {
  billId?: string
  billNo?: string
  billDate: string
  partyName: string
  lorryNumber: string
  material: string
  firstWeight: number
  lastWeight: number
  pointRate: number
  points?: Array<number | null> | null
  items?: BillItemInput[] | null
  point1?: number | null
  point2?: number | null
  point3?: number | null
  calc: BillCalculationResult
}

export function BillReceipt({ data }: { data: BillReceiptData }) {
  const rawPoints =
    data.points && data.points.length > 0
      ? data.points
      : [data.point1, data.point2, data.point3]
  const validPoints = rawPoints.filter(
    (p): p is number => p !== null && p !== undefined && !Number.isNaN(Number(p))
  )

  return (
    <Card className="print:border-0 print:shadow-none">
      <CardHeader className="flex flex-row items-center justify-between print:hidden">
        <CardTitle>Calculated Bill {data.billNo ? `(${data.billNo})` : ""}</CardTitle>
        <Button type="button" variant="outline" onClick={() => window.print()}>
          <Printer className="mr-2 h-4 w-4" />
          Print / Download PDF
        </Button>
      </CardHeader>
      <CardContent>
        <div
          id="converted"
          className="mx-auto max-w-2xl rounded-lg border bg-card p-6 text-sm print:border-0 print:p-0 print:text-black"
        >
          <div className="mb-4 grid grid-cols-2 gap-2 border-b pb-4">
            <p>
              <span className="text-muted-foreground print:text-gray-600">தேதி: </span>
              <span className="font-medium">
                {format(new Date(data.billDate), "dd/MM/yyyy")}
              </span>
            </p>
            <p className="text-right">
              <span className="text-muted-foreground print:text-gray-600">பெயர்: </span>
              <span className="font-medium">{data.partyName}</span>
            </p>
            <p>
              <span className="text-muted-foreground print:text-gray-600">பொருள்: </span>
              <span className="font-medium">{data.material}</span>
            </p>
            <p className="text-right">
              <span className="text-muted-foreground print:text-gray-600">லாரி எண்: </span>
              <span className="font-medium">{data.lorryNumber}</span>
            </p>
          </div>

          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b pb-3">
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground print:text-gray-600">Points:</span>
              <span className="font-medium">
                {validPoints.length > 0 ? validPoints.join(" , ") : "0"} ={" "}
                {data.calc.averagePoint}
              </span>
            </div>
            <div>
              <span className="text-muted-foreground print:text-gray-600">Point Rate: </span>
              <span className="font-medium">{Number(data.pointRate).toFixed(2)}</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <span>மொத்த எடை:</span>
              <span className="tabular-nums">{data.firstWeight}</span>
            </div>
            <div className="flex justify-between">
              <span>வாகன எடை:</span>
              <span className="tabular-nums">{data.lastWeight}</span>
            </div>
            <div className="flex justify-between border-t pt-2 font-medium">
              <span>நிகர எடை (Gross Weight):</span>
              <span className="tabular-nums">{data.calc.grossWeight.toFixed(2)}</span>
            </div>

            {data.items && data.items.length > 1 ? (
              <div className="space-y-4 pt-2">
                {data.items.map((item, idx) => {
                  const itemCalc = calculateBill({
                    firstWeight: item.net_weight,
                    lastWeight: 0,
                    pointRate: item.point_rate,
                    points: item.points,
                  })
                  const itemValidPts = (item.points ?? []).filter(
                    (p): p is number =>
                      p !== null && p !== undefined && !Number.isNaN(Number(p))
                  )
                  return (
                    <div key={idx} className="space-y-1.5 rounded-md border p-3">
                      <div className="flex items-center justify-between border-b pb-1.5 font-medium">
                        <span>
                          Material {idx + 1}: {item.material}
                        </span>
                        <span className="tabular-nums">
                          Net Wt: {Number(item.net_weight).toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between text-xs text-muted-foreground print:text-gray-700">
                        <span>
                          Points: {itemValidPts.length > 0 ? itemValidPts.join(" , ") : "0"} ={" "}
                          {itemCalc.averagePoint}
                        </span>
                        <span>Rate: {Number(item.point_rate).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-muted-foreground print:text-gray-700">
                        <span>மண் கழிவு (5%):</span>
                        <span className="tabular-nums">- {itemCalc.sandDeduction.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between font-medium">
                        <span></span>
                        <span className="tabular-nums">{itemCalc.sandReducedWeight.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Point Value:</span>
                        <span className="tabular-nums">
                          {(itemCalc.sandReducedWeight / 1000).toFixed(1)} * {itemCalc.averagePoint}{" "}
                          * {Number(item.point_rate).toFixed(2)} = {itemCalc.pointValue.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between text-muted-foreground print:text-gray-700">
                        <span>தள்ளு கூலி (3%):</span>
                        <span className="tabular-nums">
                          - {itemCalc.pushWagesDeduction.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span></span>
                        <span className="tabular-nums">{itemCalc.afterPushWages.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-muted-foreground print:text-gray-700">
                        <span>எடை மாமூல்:</span>
                        <span className="tabular-nums">- {itemCalc.weightWagesDeduction}</span>
                      </div>
                      <div className="flex justify-between">
                        <span></span>
                        <span className="tabular-nums">{itemCalc.afterWeightWages.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>கமிஷன் (13%):</span>
                        <span className="tabular-nums">+ {itemCalc.commission.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between border-t pt-1.5 font-semibold">
                        <span>Material {idx + 1} Total:</span>
                        <span className="tabular-nums">{itemCalc.totalAmount.toFixed(2)}</span>
                      </div>
                    </div>
                  )
                })}

                <div className="flex justify-between border-t pt-3 text-base font-bold">
                  <span>மொத்தம் (Final Grand Total):</span>
                  <span className="tabular-nums">{data.calc.totalAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between border-t pt-2 text-xs text-muted-foreground print:text-gray-700">
                  <span>Total Bags (75 kg / bag):</span>
                  <span className="tabular-nums font-medium">{data.calc.bags.toFixed(2)}</span>
                </div>
              </div>
            ) : (
              <>
                <div className="flex justify-between text-muted-foreground print:text-gray-700">
                  <span>மண் கழிவு (5%):</span>
                  <span className="tabular-nums">- {data.calc.sandDeduction.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-medium">
                  <span></span>
                  <span className="tabular-nums">{data.calc.sandReducedWeight.toFixed(2)}</span>
                </div>
                <div className="flex justify-between border-t pt-2">
                  <span>Point Value:</span>
                  <span className="tabular-nums">
                    {(data.calc.sandReducedWeight / 1000).toFixed(1)} * {data.calc.averagePoint} *{" "}
                    {Number(data.pointRate).toFixed(2)} = {data.calc.pointValue.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-muted-foreground print:text-gray-700">
                  <span>தள்ளு கூலி (3%):</span>
                  <span className="tabular-nums">- {data.calc.pushWagesDeduction.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span></span>
                  <span className="tabular-nums">{data.calc.afterPushWages.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground print:text-gray-700">
                  <span>எடை மாமூல்:</span>
                  <span className="tabular-nums">- {data.calc.weightWagesDeduction}</span>
                </div>
                <div className="flex justify-between">
                  <span></span>
                  <span className="tabular-nums">{data.calc.afterWeightWages.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>கமிஷன் (13%):</span>
                  <span className="tabular-nums">+ {data.calc.commission.toFixed(2)}</span>
                </div>
                <div className="flex justify-between border-t pt-3 text-base font-bold">
                  <span>மொத்தம் (Total Amount):</span>
                  <span className="tabular-nums">{data.calc.totalAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between border-t pt-2 text-xs text-muted-foreground print:text-gray-700">
                  <span>Bags (75 kg / bag):</span>
                  <span className="tabular-nums font-medium">{data.calc.bags.toFixed(2)}</span>
                </div>
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
