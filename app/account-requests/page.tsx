"use client"

import * as React from "react"
import { format } from "date-fns"
import { Check, Loader2, ShieldAlert, X } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "@/components/ui/toast"

type AccountRequest = {
  id: string
  full_name: string
  email: string
  phone_number: string
  approval_status: "Pending" | "Approved" | "Rejected"
  role: string
  created_at: string
}

export default function AccountRequestsPage() {
  const [requests, setRequests] = React.useState<AccountRequest[]>([])
  const [pendingCount, setPendingCount] = React.useState(0)
  const [statusTab, setStatusTab] = React.useState<"Pending" | "Approved" | "Rejected">("Pending")
  const [loading, setLoading] = React.useState(true)
  const [forbidden, setForbidden] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [updatingId, setUpdatingId] = React.useState<string | null>(null)

  const fetchRequests = React.useCallback(async (status: string) => {
    setLoading(true)
    setError(null)
    setForbidden(false)
    try {
      const res = await fetch(`/api/account-requests?status=${status}`, {
        cache: "no-store",
      })
      const data = await res.json()
      if (res.status === 403) {
        setForbidden(true)
        setRequests([])
      } else if (!res.ok) {
        setError(data.error || "Failed to load account requests")
      } else {
        setRequests(data.requests ?? [])
        setPendingCount(data.pendingCount ?? 0)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load account requests")
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    void fetchRequests(statusTab)
  }, [statusTab, fetchRequests])

  async function handleAction(id: string, action: "Approved" | "Rejected") {
    setUpdatingId(id)
    try {
      const res = await fetch(`/api/account-requests/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ approval_status: action }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.add({
          title: "Action failed",
          description: data.error || "Could not update account status.",
          type: "error",
        })
      } else {
        toast.add({
          title: action === "Approved" ? "Account approved" : "Account rejected",
          description: `${data.request?.email ?? "User"} is now ${action}.`,
          type: "success",
        })
        void fetchRequests(statusTab)
      }
    } catch (err) {
      toast.add({
        title: "Error",
        description: err instanceof Error ? err.message : "Unexpected error",
        type: "error",
      })
    } finally {
      setUpdatingId(null)
    }
  }

  if (forbidden) {
    return (
      <div className="mx-auto w-full max-w-lg py-12">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2 text-destructive">
              <ShieldAlert className="h-5 w-5" />
              <CardTitle>Administrator Access Required</CardTitle>
            </div>
            <CardDescription>
              Only the main administrator can access Account Approval Management.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex h-[calc(100vh-3rem)] flex-col gap-5">
      <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Account Requests</h1>
          <p className="text-sm text-muted-foreground">
            Review, approve, or reject new user registrations.
          </p>
        </div>
        <Badge variant="secondary" className="self-start px-3 py-1 text-sm sm:self-auto">
          {pendingCount} Pending {pendingCount === 1 ? "Request" : "Requests"}
        </Badge>
      </div>

      <Card className="flex min-h-0 flex-1 flex-col">
        <CardHeader className="flex shrink-0 flex-row items-center justify-between">
          <div className="inline-flex rounded-md border p-0.5">
            {(["Pending", "Approved", "Rejected"] as const).map((tab) => (
              <Button
                key={tab}
                type="button"
                size="sm"
                variant={statusTab === tab ? "default" : "ghost"}
                onClick={() => setStatusTab(tab)}
                className="h-7 px-3 text-xs"
              >
                {tab}
                {tab === "Pending" && pendingCount > 0 ? ` (${pendingCount})` : ""}
              </Button>
            ))}
          </div>
        </CardHeader>

        <CardContent className="flex min-h-0 flex-1 flex-col">
          {error && (
            <div className="mb-4 shrink-0 rounded-md border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {error}
            </div>
          )}

          <div className="min-h-0 flex-1 overflow-auto rounded-md border">
            <Table>
              <TableHeader className="sticky top-0 z-10 bg-card">
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone Number</TableHead>
                  <TableHead>Registration Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                      <div className="inline-flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Loading account requests...
                      </div>
                    </TableCell>
                  </TableRow>
                ) : requests.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                      No {statusTab.toLowerCase()} account requests found.
                    </TableCell>
                  </TableRow>
                ) : (
                  requests.map((req) => (
                    <TableRow key={req.id}>
                      <TableCell className="font-medium">{req.full_name}</TableCell>
                      <TableCell>{req.email}</TableCell>
                      <TableCell>{req.phone_number || "-"}</TableCell>
                      <TableCell className="whitespace-nowrap">
                        {format(new Date(req.created_at), "dd MMM yyyy, hh:mm a")}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            req.approval_status === "Approved"
                              ? "default"
                              : req.approval_status === "Pending"
                                ? "secondary"
                                : "destructive"
                          }
                        >
                          {req.approval_status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {req.approval_status === "Pending" ? (
                          <div className="inline-flex items-center justify-end gap-2">
                            <Button
                              size="sm"
                              onClick={() => handleAction(req.id, "Approved")}
                              disabled={updatingId === req.id}
                            >
                              {updatingId === req.id ? (
                                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Check className="mr-1.5 h-3.5 w-3.5" />
                              )}
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleAction(req.id, "Rejected")}
                              disabled={updatingId === req.id}
                            >
                              <X className="mr-1.5 h-3.5 w-3.5" />
                              Reject
                            </Button>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
