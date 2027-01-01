export type BillCalculationInput = {
  firstWeight: number
  lastWeight: number
  pointRate: number
  points?: Array<number | null | undefined>
  point1?: number | null
  point2?: number | null
  point3?: number | null
}

export type BillCalculationResult = {
  averagePoint: number
  grossWeight: number
  sandDeduction: number
  sandReducedWeight: number
  pointValue: number
  pushWagesDeduction: number
  afterPushWages: number
  weightWagesDeduction: number
  afterWeightWages: number
  commission: number
  totalAmount: number
  bags: number
}

export function calculateAveragePoint(
  pointsOrPoint1?: Array<number | null | undefined> | number | null,
  point2?: number | null,
  point3?: number | null
): number {
  const points = Array.isArray(pointsOrPoint1)
    ? pointsOrPoint1
    : [pointsOrPoint1, point2, point3]
  const validPoints = points.filter(
    (point): point is number =>
      point !== undefined && point !== null && !Number.isNaN(Number(point))
  )

  if (validPoints.length === 0) return 0

  const sum = validPoints.reduce((acc, point) => acc + Number(point), 0)
  const average = sum / validPoints.length

  const fractionalPart = average % 1
  const wholePart = Math.floor(average)

  const roundedAverage =
    wholePart +
    (fractionalPart < 0.25
      ? 0
      : fractionalPart < 0.5
        ? 0.25
        : fractionalPart < 0.75
          ? 0.5
          : 0.75)

  return roundedAverage
}

export function calculateBill(input: BillCalculationInput): BillCalculationResult {
  const pointRate = Number(input.pointRate) || 0
  const averagePoint = input.points
    ? calculateAveragePoint(input.points)
    : calculateAveragePoint(input.point1, input.point2, input.point3)

  const gross = Number(input.firstWeight) - Number(input.lastWeight)
  const grossWeight = Number(gross.toFixed(2))

  const sandReduced = gross * 0.95
  const sandReducedWeight = Number(sandReduced.toFixed(2))
  const sandDeduction = Number((grossWeight - sandReducedWeight).toFixed(2))

  const pointVal = (sandReduced * averagePoint * pointRate) / 1000
  const pointValue = Number(pointVal.toFixed(2))

  const grossMinus3Percent = gross * 0.03
  const pushWagesDeduction = Number(grossMinus3Percent.toFixed(2))
  const afterPushWages = Number((pointVal - grossMinus3Percent).toFixed(2))

  const weightWagesDeduction =
    gross < 15000 ? 420 : gross >= 15000 && gross <= 20000 ? 520 : 620
  const weightWage = pointVal - grossMinus3Percent - weightWagesDeduction
  const afterWeightWages = Number(weightWage.toFixed(2))

  const commission = Number((sandReduced * 0.13).toFixed(2))
  const totalAmount = Number((weightWage + commission).toFixed(2))
  const bags = Number((grossWeight / 75).toFixed(2))

  return {
    averagePoint,
    grossWeight,
    sandDeduction,
    sandReducedWeight,
    pointValue,
    pushWagesDeduction,
    afterPushWages,
    weightWagesDeduction,
    afterWeightWages,
    commission,
    totalAmount,
    bags,
  }
}
