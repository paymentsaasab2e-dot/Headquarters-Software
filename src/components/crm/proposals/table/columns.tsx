
"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Proposal } from "@/lib/types/proposal";
import { DataTableColumnHeader } from "@/components/shared/data-table/data-table-column-header";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { ProposalRowActions, ProposalTableActions } from "./proposal-row-actions";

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
        cell: ({ row }) => {
            const status = row.original.status;
            const colors = {
                DRAFT: "bg-slate-100 text-slate-700",
                SENT: "bg-blue-100 text-blue-700",
                VIEWED: "bg-purple-100 text-purple-700",
                APPROVED: "bg-emerald-100 text-emerald-700",
                REJECTED: "bg-red-100 text-red-700",
                EXPIRED: "bg-orange-100 text-orange-700",
            };
            return <Badge className={`${colors[status]} hover:${colors[status]}`}>{status}</Badge>;
        },
    },
    {
        id: "actions",
        cell: ({ row }) => <ProposalRowActions proposal={row.original} actions={actions} />,
    },
];
