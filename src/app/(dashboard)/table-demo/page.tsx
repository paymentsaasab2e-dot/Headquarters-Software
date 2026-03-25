"use client"

import { useState, useEffect } from "react"
import { ColumnDef } from "@tanstack/react-table"
import { DataTable } from "@/components/shared/data-table"
import { DataTableColumnHeader } from "@/components/shared/data-table/data-table-column-header"
import { DataTableRowActions } from "@/components/shared/data-table/data-table-row-actions"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"

// Mock Data Type
type UserItem = {
    id: string
    name: string
    email: string
    role: string
    status: "active" | "inactive" | "pending"
    createdAt: string
}

const mockData: UserItem[] = [
    { id: "1", name: "Alice Smith", email: "alice@example.com", role: "Admin", status: "active", createdAt: "2024-01-10" },
    { id: "2", name: "Bob Jones", email: "bob@example.com", role: "User", status: "inactive", createdAt: "2024-02-15" },
    { id: "3", name: "Charlie Davis", email: "charlie@example.com", role: "Manager", status: "active", createdAt: "2024-03-20" },
    { id: "4", name: "Diana Prince", email: "diana@example.com", role: "User", status: "pending", createdAt: "2024-04-05" },
    { id: "5", name: "Evan Wright", email: "evan@example.com", role: "Admin", status: "active", createdAt: "2024-05-12" },
]

export default function TableDemoPage() {
    const [data, setData] = useState<UserItem[]>([])
    const [loading, setLoading] = useState(true)

    // Simulate network fetch
    useEffect(() => {
        const timer = setTimeout(() => {
            setData(mockData)
            setLoading(false)
        }, 1500)
        return () => clearTimeout(timer)
    }, [])

    // Define Columns
    const columns: ColumnDef<UserItem>[] = [
        {
            id: "select",
            header: ({ table }) => (
                <Checkbox
                    checked={table.getIsAllPageRowsSelected()}
                    onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
                    aria-label="Select all"
                    className="translate-y-[2px]"
                />
            ),
            cell: ({ row }) => (
                <Checkbox
                    checked={row.getIsSelected()}
                    onCheckedChange={(value) => row.toggleSelected(!!value)}
                    aria-label="Select row"
                    className="translate-y-[2px]"
                />
            ),
            enableSorting: false,
            enableHiding: false,
        },
        {
            accessorKey: "name",
            header: ({ column }) => <DataTableColumnHeader column={column} title="Name" />,
            cell: ({ row }) => <div className="font-medium">{row.getValue("name")}</div>,
        },
        {
            accessorKey: "email",
            header: ({ column }) => <DataTableColumnHeader column={column} title="Email" />,
        },
        {
            accessorKey: "role",
            header: ({ column }) => <DataTableColumnHeader column={column} title="Role" />,
        },
        {
            accessorKey: "status",
            header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
            cell: ({ row }) => {
                const status = row.getValue("status") as string
                return (
                    <Badge variant={status === "active" ? "default" : status === "pending" ? "secondary" : "destructive"}>
                        {status}
                    </Badge>
                )
            },
        },
        {
            accessorKey: "createdAt",
            header: ({ column }) => <DataTableColumnHeader column={column} title="Created At" />,
        },
        {
            id: "actions",
            cell: ({ row }) => (
                <DataTableRowActions
                    row={row}
                    onView={(item) => console.log("View", item)}
                    onEdit={(item) => console.log("Edit", item)}
                    onDelete={(item) => console.log("Delete", item)}
                />
            ),
        },
    ]

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-semibold tracking-tight">Data Table Demo</h1>
                <p className="text-muted-foreground text-sm">
                    A demonstration of the reusable enterprise DataTable system.
                </p>
            </div>

            <DataTable
                columns={columns}
                data={data}
                loading={loading}
                searchPlaceholder="Search users..."
            />
        </div>
    )
}
