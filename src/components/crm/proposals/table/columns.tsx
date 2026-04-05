
"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Proposal } from "@/lib/types/proposal";
import { DataTableColumnHeader } from "@/components/shared/data-table/data-table-column-header";
import { format } from "date-fns";
import { ProposalRowActions, ProposalTableActions } from "./proposal-row-actions";
import { StatusBadge } from "@/components/shared/status-badge";

export const getColumns = (actions: ProposalTableActions): ColumnDef<Proposal>[] => [
    {
        accessorKey: "proposalNumber",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Proposal No" />,
    },
    {
        accessorKey: "companyName",
        header: "Company",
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
        accessorKey: "total",
        header: "Total Value",
        cell: ({ row }) => {
            return `$${row.original.total.toLocaleString()}`;
        },
    },
    {
        accessorKey: "validUntil",
        header: "Valid Until",
        cell: ({ row }) => {
            return format(new Date(row.original.validUntil), "MMM d, yyyy");
        },
    },
    {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
        id: "actions",
        cell: ({ row }) => <ProposalRowActions proposal={row.original} actions={actions} />,
    },
];
