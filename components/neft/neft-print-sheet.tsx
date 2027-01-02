"use client"

import * as React from "react"
import type { NeftFormInput } from "@/lib/neft/schema"

function CharBoxes({
  value,
  count,
  boxWidth = "w-[17px]",
  boxHeight = "h-[18px]",
}: {
  value: string
  count: number
  boxWidth?: string
  boxHeight?: string
}) {
  const chars = value.toUpperCase().split("")
  return (
    <div className="inline-flex border-l border-t border-black">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={`${boxWidth} ${boxHeight} flex items-center justify-center border-b border-r border-black text-[10px] font-semibold leading-none text-black`}
        >
          {chars[i] ?? ""}
        </div>
      ))}
    </div>
  )
}

function DateBoxes({ value }: { value: string }) {
  // Expects YYYY-MM-DD or DDMMYYYY; renders D D M M Y Y Y Y
  let digits = ""
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [y, m, d] = value.split("-")
    digits = `${d}${m}${y}`
  } else {
    digits = value.replace(/\D/g, "").slice(0, 8)
  }
  const placeholders = ["D", "D", "M", "M", "Y", "Y", "Y", "Y"]
  return (
    <div className="inline-flex border-l border-t border-black">
      {placeholders.map((ph, i) => (
        <div
          key={i}
          className="flex h-[18px] w-[17px] items-center justify-center border-b border-r border-black text-[9px] font-semibold leading-none text-black"
        >
          {digits[i] ? (
            digits[i]
          ) : (
            <span className="font-normal text-neutral-400">{ph}</span>
          )}
        </div>
      ))}
    </div>
  )
}

export function NeftPrintSheet({ data }: { data: NeftFormInput }) {
  const addrUpper = (data.applicant_address || "").toUpperCase()
  const addrLine1 = addrUpper.slice(0, 22)
  const addrLine2 = addrUpper.slice(22, 44)

  const bankUpper = (data.beneficiary_bank_name || "").toUpperCase()
  const bankLine1 = bankUpper.slice(0, 22)
  const bankLine2 = bankUpper.slice(22, 44)

  return (
    <div className="neft-a4-sheet mx-auto w-[210mm] bg-white p-[7mm] text-[10px] leading-[1.3] text-black shadow-md print:m-0 print:w-full print:p-[5mm] print:shadow-none">
      <style jsx global>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 4mm;
          }
          body {
            background: white !important;
          }
        }
      `}</style>

      {/* Top Header */}
      <div className="flex items-start justify-between">
        <div className="space-y-0.5">
          <p className="font-medium">To,</p>
          <p className="font-semibold">The Branch Manager</p>
          <div className="flex items-end gap-1 pt-1">
            <span className="inline-block min-w-[140px] border-b border-black px-1 text-[10px] font-semibold uppercase">
              {data.branch_name}
            </span>
            <span>Branch</span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1.5">
          <div className="flex items-center gap-1.5">
            <span className="font-medium">Date</span>
            <DateBoxes value={data.form_date} />
          </div>
          <div className="flex flex-col items-end">
            <div className="flex items-center gap-1.5">
              <span className="font-semibold">PAN NO.</span>
              <CharBoxes value={data.pan_no} count={10} />
            </div>
            <span className="text-[8px] text-neutral-700">
              * To be provided by Canara Bank Customer
            </span>
          </div>
        </div>
      </div>

      {/* Salutation & Remittance Amount */}
      <div className="mt-2 space-y-1.5">
        <p>Dear Sir,</p>
        <div className="flex flex-wrap items-end gap-1">
          <span>Please remit through NEFT/RTGS a sum of ₹</span>
          <span className="inline-block min-w-[95px] border-b border-black px-1 text-center font-semibold">
            {data.amount_numeric}
          </span>
          <span>(Rupees in words)</span>
          <span className="inline-block min-w-[230px] flex-1 border-b border-black px-1 font-semibold uppercase">
            {data.amount_words}
          </span>
        </div>
        <div className="flex items-end gap-1">
          <span className="flex-1 border-b border-black" />
          <span>Only</span>
        </div>
      </div>

      {/* Payment Mode */}
      <div className="mt-1.5 space-y-0.5">
        <p>as per details give below :</p>
        <div className="flex items-center gap-10 py-0.5">
          <label className="inline-flex items-center gap-1.5">
            <span className="inline-flex h-3.5 w-3.5 items-center justify-center border border-black text-[9px] font-bold">
              {data.payment_mode === "Cash" ? "✓" : ""}
            </span>
            <span>Cash</span>
          </label>
          <label className="inline-flex items-center gap-1.5">
            <span className="inline-flex h-3.5 w-3.5 items-center justify-center border border-black text-[9px] font-bold">
              {data.payment_mode === "Cheque" ? "✓" : ""}
            </span>
            <span>Cheque</span>
          </label>
          <label className="inline-flex items-center gap-1.5">
            <span className="inline-flex h-3.5 w-3.5 items-center justify-center border border-black text-[9px] font-bold">
              {data.payment_mode === "Debit" ? "✓" : ""}
            </span>
            <span>Debit my/our account</span>
          </label>
        </div>
        <p className="text-[8.5px]">* In case of cash please fill in the pay-in-slip</p>
        <p className="text-[8.5px]">
          * To be filled by the Applicant in <strong>CAPITAL LETTERS</strong>
        </p>
      </div>

      {/* DETAILS OF APPLICANT (REMITTER) */}
      <div className="mt-1.5 border-t border-black">
        <div className="border-b border-black py-0.5 text-center text-[9.5px] font-bold tracking-wide">
          DETAILS OF APPLICANT (REMITTER)
        </div>
        <div className="space-y-1 py-1.5">
          <div className="flex items-center">
            <span className="w-[140px] shrink-0">Account Number</span>
            <CharBoxes value={data.applicant_account_no} count={16} />
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <span className="w-[140px] shrink-0">Cheque Number</span>
              <CharBoxes value={data.cheque_no} count={8} />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[9px]">Cheque Date</span>
              <DateBoxes value={data.cheque_date} />
            </div>
          </div>
          <div className="flex items-center">
            <span className="w-[140px] shrink-0">Remitter&apos;s Name</span>
            <CharBoxes value={data.remitter_name} count={22} />
          </div>
          <div className="flex items-start">
            <span className="w-[140px] shrink-0 pt-0.5">Address</span>
            <div className="flex flex-col gap-0.5">
              <CharBoxes value={addrLine1} count={22} />
              <CharBoxes value={addrLine2} count={22} />
            </div>
          </div>
          <div className="flex items-center">
            <span className="w-[140px] shrink-0">Mobile / Other Number</span>
            <CharBoxes value={data.applicant_mobile} count={10} />
          </div>
        </div>
      </div>

      {/* DETAILS OF BENEFICIARY */}
      <div className="border-t border-black">
        <div className="border-b border-black py-0.5 text-center text-[9.5px] font-bold tracking-wide">
          DETAILS OF BENEFICIARY
        </div>
        <div className="space-y-1 py-1.5">
          <div className="flex items-center">
            <span className="w-[140px] shrink-0">Beneficiary&apos;s Name</span>
            <CharBoxes value={data.beneficiary_name} count={22} />
          </div>
          <div className="flex items-center">
            <span className="w-[140px] shrink-0">Account Number</span>
            <CharBoxes value={data.beneficiary_account_no} count={16} />
          </div>
          <div className="flex items-center">
            <span className="w-[140px] shrink-0">Reconfirm Account Number</span>
            <CharBoxes value={data.beneficiary_account_no} count={16} />
          </div>
          <div className="flex items-start">
            <span className="w-[140px] shrink-0 pt-0.5">Bank Name</span>
            <div className="flex flex-col gap-0.5">
              <CharBoxes value={bankLine1} count={22} />
              <CharBoxes value={bankLine2} count={22} />
            </div>
          </div>
          <div className="flex items-center">
            <span className="w-[140px] shrink-0">IFSC Code (11 digit)</span>
            <CharBoxes value={data.ifsc_code} count={11} />
          </div>
          <div className="flex items-center">
            <span className="w-[140px] shrink-0">Branch Address</span>
            <CharBoxes value={data.beneficiary_branch_address} count={22} />
          </div>
          <div className="flex items-end gap-1 pt-0.5">
            <span className="shrink-0">Sender to Receiver Information (if any) :</span>
            <span className="flex-1 border-b border-black px-1 font-semibold uppercase">
              {data.sender_to_receiver}
            </span>
          </div>
        </div>
      </div>

      {/* Terms and Conditions */}
      <div className="border-t border-black">
        <div className="border-b border-black py-0.5 text-center text-[9.5px] font-bold">
          Terms and Conditions
        </div>
        <ul className="space-y-0.5 py-1 text-[8.5px] leading-[1.25]">
          <li>* This transfer is valid for a single transaction.</li>
          <li>
            * The fund transfer will be governed by the Terms and Conditions given on our website
            www.canarabank.com
          </li>
          <li>* Due care is taken while filling up the beneficiary account number &amp; IFSC Code.</li>
          <li>* Transfer of an amount up to ₹ 49,999 in cash permissible using this facility.</li>
          <li>
            * Photo ID Proof to be given by non customer for cash payment above{" "}
            <span className="inline-block w-36 border-b border-black" />
          </li>
          <li>
            * Please do not disclose your account details/Internet Banking, User ID and
            Passwords/ATM Debit Card/Credit Card/Mobile Banking/Personal Information to any person.
          </li>
          <li>* Do not fall prey to false promises, beware of dubious scheme</li>
        </ul>
      </div>

      {/* Declaration */}
      <div className="border-t border-black">
        <div className="border-b border-black py-0.5 text-center text-[9.5px] font-bold">
          Declaration
        </div>
        <ul className="space-y-0.5 py-1 text-[8.5px] leading-[1.25]">
          <li>
            * I/we authorise Canara Bank to recover charges as may be applicable by debiting my
            account as mentioned above.
          </li>
          <li>
            * I/We understand that as per the RBI Circular dated October 14, 2010, transfer of funds
            through electronic mode will be executed only on the basis of the account number of the
            beneficiary provided while initiating the transaction. Name will NOT be considered as a
            criteria for providing credit.
          </li>
          <li>
            * In understand that this facility is available only at select locations and banks
            covered under Electronic Funds Transfer facility offered by RBI
          </li>
        </ul>
      </div>

      {/* Customer Signature(s) */}
      <div className="border-t border-black">
        <div className="border-b border-black py-0.5 text-center text-[9.5px] font-bold">
          Customer Signature(s)
        </div>
        <div className="grid grid-cols-3 gap-4 py-2">
          {[
            { label: "*(Primary Applicant)", name: data.primary_applicant_name },
            { label: "*(Joint Applicant 1)", name: data.joint_applicant_1_name },
            { label: "*(Joint Applicant 2)", name: data.joint_applicant_2_name },
          ].map((sig, idx) => (
            <div key={idx} className="flex flex-col items-center">
              <div className="flex h-[28px] w-full items-center justify-center border border-black text-[9px] text-neutral-500">
                Signature
              </div>
              <div className="mt-0.5 w-full border-b border-black text-center text-[9px] font-semibold uppercase">
                {sig.name || <span className="font-normal text-neutral-500">Name</span>}
              </div>
              <span className="text-[8.5px]">{sig.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Dashed Cut Line & Customer Acknowledgement */}
      <div className="mt-1 border-t border-dashed border-black pt-1.5">
        <div className="text-center text-[10px] font-bold">Customer Acknowledgement</div>
        <div className="mt-1 flex items-start justify-between gap-4">
          <div className="flex-1 space-y-1.5 text-[9px]">
            <div className="flex items-end gap-1">
              <span>Date</span>
              <span className="inline-block w-32 border-b border-black" />
            </div>
            <div className="flex items-end gap-1">
              <span>We acknowledge receipt of NEFT / RTGS instruction(s). Reference no.</span>
              <span className="flex-1 border-b border-black" />
            </div>
            <p className="pt-1">Branch : Name and Signature of Bank Official</p>
          </div>
          <div className="flex flex-col items-center pr-2">
            <div className="flex h-[28px] w-[72px] items-center justify-center rounded-[50%] border border-black text-[8.5px] font-semibold">
              Bank Seal
            </div>
            <span className="mt-0.5 text-center text-[8px] leading-tight">
              With Date &amp; Time
              <br />
              of Request
            </span>
          </div>
        </div>
        <p className="mt-1 text-[8.5px] font-bold">NF-959/04-2019/SESHAASAI</p>
      </div>
    </div>
  )
}
