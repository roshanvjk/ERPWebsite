const ONES = [
  "",
  "ONE",
  "TWO",
  "THREE",
  "FOUR",
  "FIVE",
  "SIX",
  "SEVEN",
  "EIGHT",
  "NINE",
  "TEN",
  "ELEVEN",
  "TWELVE",
  "THIRTEEN",
  "FOURTEEN",
  "FIFTEEN",
  "SIXTEEN",
  "SEVENTEEN",
  "EIGHTEEN",
  "NINETEEN",
]

const TENS = [
  "",
  "",
  "TWENTY",
  "THIRTY",
  "FORTY",
  "FIFTY",
  "SIXTY",
  "SEVENTY",
  "EIGHTY",
  "NINETY",
]

function twoDigits(n: number): string {
  if (n < 20) return ONES[n]
  return `${TENS[Math.floor(n / 10)]}${n % 10 ? ` ${ONES[n % 10]}` : ""}`
}

function threeDigits(n: number): string {
  const hundred = Math.floor(n / 100)
  const rest = n % 100
  const parts: string[] = []
  if (hundred > 0) parts.push(`${ONES[hundred]} HUNDRED`)
  if (rest > 0) parts.push(twoDigits(rest))
  return parts.join(" ")
}

export function numberToIndianWords(input: string): string {
  const cleaned = input.replace(/,/g, "").trim()
  if (!cleaned) return ""
  const num = Math.floor(Number(cleaned))
  if (Number.isNaN(num) || num <= 0) return ""

  const parts: string[] = []
  let rem = num

  const crore = Math.floor(rem / 10_000_000)
  rem %= 10_000_000
  if (crore > 0) parts.push(`${threeDigits(crore)} CRORE`)

  const lakh = Math.floor(rem / 100_000)
  rem %= 100_000
  if (lakh > 0) parts.push(`${twoDigits(lakh)} LAKH`)

  const thousand = Math.floor(rem / 1000)
  rem %= 1000
  if (thousand > 0) parts.push(`${twoDigits(thousand)} THOUSAND`)

  if (rem > 0) parts.push(threeDigits(rem))

  return parts.join(" ").trim()
}
