
"use client";

import { ColumnDef } from "@tanstack/react-table";
import { PlatformModule } from "@/lib/types/module";
import { DataTableColumnHeader } from "@/components/shared/data-table/data-table-column-header";
import { DataTableRowActions } from "@/components/shared/data-table/data-table-row-actions";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

export const columns: ColumnDef<PlatformModule>[] = [
    {
        accessorKey: "name",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Module Name" />,
    },
    {
        accessorKey: "code",
        header: "Code",
    },
    {
        accessorKey: "category",
        header: "Category",
    },
    {
        accessorKey: "pricingType",
        header: "Pricing Type",
    },
    {
        accessorKey: "defaultEnabled",
        header: "Default Enabled",
        cell: ({ row }) => {
            return row.original.defaultEnabled ? "Yes" : "No";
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
        accessorKey: "createdAt",
        header: "Created At",
        cell: ({ row }) => {
            return format(new Date(row.original.createdAt), "MMM d, yyyy");
        },
    },
    {
        id: "actions",
        cell: ({ row }) => (
            <DataTableRowActions<PlatformModule>
                row={row}
                onView={() => {
                    window.location.href = `/platform/modules/${row.original.id}`;
                }}
                onEdit={() => { }}
                onDelete={() => { }}
            />
        ),
    },
];
