
"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Subscription } from "@/lib/types/subscription";
import { DataTableColumnHeader } from "@/components/shared/data-table/data-table-column-header";
import { DataTableRowActions } from "@/components/shared/data-table/data-table-row-actions";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

export const columns: ColumnDef<Subscription>[] = [
    {
        accessorKey: "companyName",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Company" />,
    },
    {
        accessorKey: "plan",
        header: "Plan",
    },
    {
        accessorKey: "modules",
        header: "Modules",
        cell: ({ row }) => {
            return row.original.modules.join(", ");
        },
    },
    {
        accessorKey: "usersUsed",
        header: "Users Used",
    },
    {
        accessorKey: "usersLimit",
        header: "Users Limit",
    },
    {
        accessorKey: "billingCycle",
        header: "Billing Cycle",
    },
    {
        accessorKey: "amount",
        header: "Amount",
        cell: ({ row }) => {
            return `$${row.original.amount.toLocaleString()}`;
        },
    },
    {
        accessorKey: "renewalDate",
        header: "Renewal Date",
        cell: ({ row }) => {
            return format(new Date(row.original.renewalDate), "MMM d, yyyy");
        },
    },
    {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
            const status = row.original.status;
            return <Badge>{status}</Badge>;
        },
    },
    {
        id: "actions",
        cell: ({ row }) => (
            <DataTableRowActions<Subscription>
                row={row}
                onView={() => {
                    window.location.href = `/subscriptions/${row.original.id}`;
                }}
                onEdit={() => { }}
                onDelete={() => { }}
            />
        ),
    },
];
