import { createServiceClient } from "@/db/supabase"

export type AuditActionType =
  | "New Record Created"
  | "Record Updated"
  | "Record Deleted"
  | "Payment Added"
  | "Bill Generated"
  | "Dispatch Recorded"
  | "Stock Changes"

export type AuditLogEntry = {
  id: string
  activity_time: string
  module_name: string
  record_id: string
  action_type: AuditActionType | string
  description: string
  previous_value: unknown
  updated_value: unknown
  created_at: string
}

export async function logAuditEvent(params: {
  moduleName: string
  recordId: string
  actionType: AuditActionType
  description: string
  previousValue?: unknown
  updatedValue?: unknown
}) {
  try {
    const supabase = createServiceClient()
    await supabase.from("audit_logs").insert({
      activity_time: new Date().toISOString(),
      module_name: params.moduleName,
      record_id: params.recordId,
      action_type: params.actionType,
      description: params.description,
      previous_value: params.previousValue ?? null,
      updated_value: params.updatedValue ?? null,
    })
  } catch {
    // Never block primary operations if audit logging fails
  }
}
