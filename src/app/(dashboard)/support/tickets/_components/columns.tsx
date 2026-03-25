"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Ticket } from "@/lib/types/ticket";
import { DataTableColumnHeader } from "@/components/shared/data-table/data-table-column-header";
import { DataTableRowActions } from "@/components/shared/data-table/data-table-row-actions";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { StatusBadge } from "@/components/shared/status-badge";

export const columns: ColumnDef<Ticket>[] = [
    {
        accessorKey: "ticketNumber",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Ticket No" />,
    },
    {
        accessorKey: "companyName",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Company" />,
    },
    {
        accessorKey: "subject",
        header: "Subject",
    },
    {
        accessorKey: "module",
        header: "Module",
    },
    {
        accessorKey: "priority",
        header: "Priority",
        cell: ({ row }) => {
            const priority = row.original.priority;
            return (
                <Badge
                    className={cn({
                        "bg-yellow-500": priority === "MEDIUM",
                        "bg-orange-500": priority === "HIGH",
                        "bg-red-500": priority === "CRITICAL",
                    })}
                >
                    {priority}
                </Badge>
            );
        },
    },
    {
        accessorKey: "assignedTo",
        header: "Assigned To",
    },
    {
        accessorKey: "updatedAt",
        header: "Updated",
        cell: ({ row }) => {
            return formatDistanceToNow(new Date(row.original.updatedAt), { addSuffix: true });
        },
    },
    {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
            const s = row.original.status as string;
            return <StatusBadge status={s} />
        }
    },
    {
        id: "actions",
        cell: ({ row }) => (
            <DataTableRowActions<Ticket>
                row={row}
                onView={() => {
                    window.location.href = `/support/tickets/${row.original.id}`;
                }}
                onEdit={() => { }}
                onDelete={() => { }}
            />
        ),
    },
];
