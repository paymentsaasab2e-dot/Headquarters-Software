"use client"

import { ColumnDef } from "@tanstack/react-table"
import {
  MoreHorizontal,
  Plus,
  RefreshCw,
  Shield,
  UserCheck,
  UserMinus,
} from "lucide-react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { DataTable } from "@/components/shared/data-table/data-table"
import { DataTableColumnHeader } from "@/components/shared/data-table/data-table-column-header"
import { StatusBadge } from "@/components/shared/status-badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { CompanyWorkspaceUser } from "@/lib/types/company-workspace"

interface CompanyUsersTabProps {
  companyName: string
  users: CompanyWorkspaceUser[]
  onInviteClick: () => void
  onResendInvite: (user: CompanyWorkspaceUser) => void
  onSuspendUser: (user: CompanyWorkspaceUser) => void
  onReactivateUser: (user: CompanyWorkspaceUser) => void
  onChangeRole: (
    user: CompanyWorkspaceUser,
    role: CompanyWorkspaceUser["role"]
  ) => void
}

export function CompanyUsersTab({
  companyName,
  users,
  onInviteClick,
  onResendInvite,
  onSuspendUser,
  onReactivateUser,
  onChangeRole,
}: CompanyUsersTabProps) {
  const columns: ColumnDef<CompanyWorkspaceUser>[] = [
    {
      accessorKey: "name",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="User" />
      ),
      cell: ({ row }) => (
        <div className="flex flex-col">
          <span className="font-medium">{row.original.name}</span>
          <span className="text-xs text-muted-foreground">
            {row.original.email}
          </span>
        </div>
      ),
    },
    {
      accessorKey: "role",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Role" />
      ),
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          {(row.original.role === "OWNER" || row.original.role === "ADMIN") && (
            <Shield className="h-3.5 w-3.5 text-primary" />
          )}
          <span className="text-sm font-medium">
            {row.original.role.replace("_", " ")}
          </span>
        </div>
      ),
    },
    {
      accessorKey: "department",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Department" />
      ),
    },
    {
      accessorKey: "status",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Status" />
      ),
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      accessorKey: "lastLogin",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Last Login" />
      ),
      cell: ({ row }) => {
        if (!row.original.lastLogin) {
          return (
            <span className="text-sm italic text-muted-foreground">
              Pending invite
            </span>
          )
        }

        const date = new Date(row.original.lastLogin)

        return (
          <div className="flex flex-col text-sm">
            <span>{date.toLocaleDateString()}</span>
            <span className="text-xs text-muted-foreground">
              {date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </span>
          </div>
        )
      },
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const user = row.original

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
                <span className="sr-only">Open user actions</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              {user.status === "INVITED" && (
                <DropdownMenuItem onClick={() => onResendInvite(user)}>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Resend invite
                </DropdownMenuItem>
              )}

              {user.role !== "OWNER" && (
                <>
                  <DropdownMenuItem onClick={() => onChangeRole(user, "ADMIN")}>
                    <Shield className="mr-2 h-4 w-4" />
                    Promote to admin
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onChangeRole(user, "VIEWER")}>
                    <UserCheck className="mr-2 h-4 w-4" />
                    Set as viewer
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                </>
              )}

              {user.status === "SUSPENDED" ? (
                <DropdownMenuItem onClick={() => onReactivateUser(user)}>
                  <UserCheck className="mr-2 h-4 w-4" />
                  Reactivate user
                </DropdownMenuItem>
              ) : user.role !== "OWNER" ? (
                <DropdownMenuItem onClick={() => onSuspendUser(user)}>
                  <UserMinus className="mr-2 h-4 w-4" />
                  Suspend user
                </DropdownMenuItem>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    },
  ]

  return (
    <Card>
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="text-lg">Workspace Users</CardTitle>
          <CardDescription>
            Manage the platform-facing operators with access to {companyName}&apos;s tenant workspace.
          </CardDescription>
        </div>
        <Button size="sm" className="gap-2" onClick={onInviteClick}>
          <Plus className="h-4 w-4" />
          Invite User
        </Button>
      </CardHeader>
      <CardContent>
        <DataTable
          columns={columns}
          data={users}
          searchPlaceholder="Search users by name or email..."
          emptyTitle="No workspace users yet"
          emptyDescription="Create the first admin-facing seat for this tenant to begin controlled access."
          noResultsTitle="No matching users"
          noResultsDescription="Try a different name, email address, or workspace role."
        />
      </CardContent>
    </Card>
  )
}
