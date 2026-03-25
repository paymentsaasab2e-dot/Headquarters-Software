"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Plan, PlanStatus } from "@/lib/types/plan";
import { DataTableColumnHeader } from "@/components/shared/data-table/data-table-column-header";
import { Badge } from "@/components/ui/badge";
import { PlanRowActions, PlanTableActions } from "./plan-row-actions";
import { PlanBadgeComponent } from "../components/plan-badge";
import { Brain, MessageCircle, LayoutGrid } from "lucide-react";

const getStatusVariant = (status: PlanStatus) => {
    switch (status) {
        case "ACTIVE": return "default";
        case "DRAFT": return "secondary";
        case "ARCHIVED": return "outline";
        default: return "default";
    }
};

export const getPlanColumns = (actions: PlanTableActions): ColumnDef<Plan>[] => [
    {
        accessorKey: "name",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Plan Name" />,
        cell: ({ row }) => (
            <div className="flex flex-col gap-1 min-w-[160px]">
                <div className="flex items-center gap-2 flex-wrap">
                    <span
                        className="font-semibold text-primary cursor-pointer hover:underline"
                        onClick={() => actions.onView(row.original)}
                    >
                        {row.original.name}
                    </span>
                    {row.original.badge && <PlanBadgeComponent badge={row.original.badge} />}
                </div>
                <span className="text-xs text-muted-foreground font-mono">{row.original.code}</span>
            </div>
        ),
    },
    {
        accessorKey: "monthlyPrice",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Monthly" />,
        cell: ({ row }) => (
            <span className="font-semibold tabular-nums">
                {row.original.monthlyPrice === 0 ? "Free" : `$${row.original.monthlyPrice}`}
            </span>
        ),
    },
    {
        accessorKey: "yearlyPrice",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Yearly" />,
        cell: ({ row }) => (
            <div className="flex flex-col">
                <span className="font-semibold tabular-nums">
                    {row.original.yearlyPrice === 0 ? "Free" : `$${row.original.yearlyPrice}`}
                </span>
                {row.original.yearlyPrice > 0 && row.original.monthlyPrice > 0 && (
                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400">
                        Save {Math.round((1 - row.original.yearlyPrice / (row.original.monthlyPrice * 12)) * 100)}%
                    </span>
                )}
            </div>
        ),
    },
    {
        accessorKey: "includedUsers",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Users" />,
        cell: ({ row }) => (
            <div className="flex flex-col">
                <span className="font-medium">{row.original.includedUsers.toLocaleString()}</span>
                {row.original.extraUserPrice > 0 && (
                    <span className="text-[10px] text-muted-foreground">+${row.original.extraUserPrice}/user</span>
                )}
            </div>
        ),
    },
    {
        accessorKey: "aiCredits",
        header: ({ column }) => <DataTableColumnHeader column={column} title="AI Credits" />,
        cell: ({ row }) => (
            <div className="flex items-center gap-1.5">
                <Brain className="h-3.5 w-3.5 text-violet-500" />
                <span className="font-medium">{row.original.aiCredits === 0 ? "—" : row.original.aiCredits.toLocaleString()}</span>
            </div>
        ),
    },
    {
        accessorKey: "whatsappCredits",
        header: ({ column }) => <DataTableColumnHeader column={column} title="WhatsApp" />,
        cell: ({ row }) => (
            <div className="flex items-center gap-1.5">
                <MessageCircle className="h-3.5 w-3.5 text-green-500" />
                <span className="font-medium">{row.original.whatsappCredits === 0 ? "—" : row.original.whatsappCredits.toLocaleString()}</span>
            </div>
        ),
    },
    {
        id: "modulesCount",
        accessorFn: (row) => row.modulesIncluded.length,
        header: ({ column }) => <DataTableColumnHeader column={column} title="Modules" />,
        cell: ({ row }) => (
            <div className="flex items-center gap-1.5">
                <LayoutGrid className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="font-medium">{row.original.modulesIncluded.length}</span>
            </div>
        ),
    },
    {
        accessorKey: "version",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Version" />,
        cell: ({ row }) => (
            <Badge variant="outline" className="font-mono text-[10px]">v{row.original.version}</Badge>
        ),
    },
    {
        accessorKey: "createdAt",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Created" />,
        cell: ({ row }) => (
            <span className="text-sm text-muted-foreground">
                {new Date(row.original.createdAt).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })}
            </span>
        ),
    },
    {
        accessorKey: "activeSubscriptions",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Active Subs" />,
        cell: ({ row }) => (
            <span className={`font-medium ${row.original.activeSubscriptions > 0 ? "text-foreground" : "text-muted-foreground"}`}>
                {row.original.activeSubscriptions}
            </span>
        ),
    },
    {
        accessorKey: "status",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
        cell: ({ row }) => (
            <Badge variant={getStatusVariant(row.original.status)}>
                {row.original.status}
            </Badge>
        ),
    },
    {
        id: "actions",
        cell: ({ row }) => <PlanRowActions plan={row.original} actions={actions} />,
    },
];
