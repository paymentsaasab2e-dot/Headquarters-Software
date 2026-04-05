"use client"

import { ColumnDef } from "@tanstack/react-table"
import { AlertCircle, Clock, PlusCircle, RefreshCw, Shield } from "lucide-react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { DataTable } from "@/components/shared/data-table/data-table"
import { DataTableColumnHeader } from "@/components/shared/data-table/data-table-column-header"
import { CompanyAuditEntry } from "@/lib/types/company-workspace"

interface CompanyAuditLogsTabProps {
  logs: CompanyAuditEntry[]
}

export function CompanyAuditLogsTab({ logs }: CompanyAuditLogsTabProps) {
  const columns: ColumnDef<CompanyAuditEntry>[] = [
    {
      accessorKey: "timestamp",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Timestamp" />
      ),
      cell: ({ row }) => {
        const date = new Date(row.original.timestamp)

        return (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="h-3 w-3" />
            <span>
              {date.toLocaleDateString()}{" "}
              {date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </span>
          </div>
        )
      },
    },
    {
      accessorKey: "action",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Action" />
      ),
      cell: ({ row }) => {
        const action = row.original.action

        let icon = <RefreshCw className="h-3 w-3" />
        if (
          action.includes("Invited") ||
          action.includes("Enabled") ||
          action.includes("Applied")
        ) {
          icon = <PlusCircle className="h-3 w-3" />
        }
        if (
          action.includes("Failed") ||
          action.includes("Suspended") ||
          action.includes("Cancelled")
        ) {
          icon = <AlertCircle className="h-3 w-3 text-destructive" />
        }

        return (
          <div className="flex items-center gap-2 text-sm font-medium">
            {icon}
            <span className={action.includes("Failed") ? "text-destructive" : ""}>
              {action}
            </span>
          </div>
        )
      },
    },
    {
      accessorKey: "user",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="User" />
      ),
    },
    {
      accessorKey: "module",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Module" />
      ),
      cell: ({ row }) => (
        <Badge variant="outline" className="text-[10px] font-normal">
          {row.original.module}
        </Badge>
      ),
    },
    {
      accessorKey: "ipAddress",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="IP Address" />
      ),
      cell: ({ row }) => (
        <span className="font-mono text-xs text-muted-foreground">
          {row.original.ipAddress}
        </span>
      ),
    },
  ]

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-muted-foreground" />
          <div>
            <CardTitle className="text-lg">Security & Audit Logs</CardTitle>
            <CardDescription>
              Track administrative actions and commercial changes inside the tenant workspace.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <DataTable
          columns={columns}
          data={logs}
          searchPlaceholder="Search events..."
          emptyTitle="No audit activity yet"
          emptyDescription="Administrative activity will appear here as operators change users, billing, and module coverage."
          noResultsTitle="No matching activity"
          noResultsDescription="Try a different action keyword, user name, or audit module."
        />
      </CardContent>
    </Card>
  )
}
