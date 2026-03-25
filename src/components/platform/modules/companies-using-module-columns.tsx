
"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Subscription } from "@/lib/types/subscription";
import { DataTableColumnHeader } from "@/components/shared/data-table/data-table-column-header";
import { Badge } from "@/components/ui/badge";

export const companiesUsingModuleColumns: ColumnDef<Subscription>[] = [
    {
        accessorKey: "companyName",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Company" />,
    },
    {
        accessorKey: "plan",
        header: "Plan",
    },
    {
        accessorKey: "usersUsed",
        header: "Users",
    },
    {
        accessorKey: "status",
        header: "Subscription Status",
        cell: ({ row }) => {
            const status = row.original.status;
            return <Badge>{status}</Badge>;
        },
    },
];
