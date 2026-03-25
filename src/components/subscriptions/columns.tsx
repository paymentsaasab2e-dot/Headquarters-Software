"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Subscription } from "@/lib/types/subscription";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/shared/status-badge";
import { DataTableColumnHeader } from "@/components/shared/data-table/data-table-column-header";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Eye, ArrowUpCircle, RefreshCw, Ban } from "lucide-react";
import { cn } from "@/lib/utils";

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export interface SubscriptionColumnActions {
    onView: (id: string) => void;
    onUpgrade: (sub: Subscription) => void;
    onRenew: (sub: Subscription) => void;
    onSuspend: (sub: Subscription) => void;
}

export const getColumns = (actions: SubscriptionColumnActions): ColumnDef<Subscription>[] => [
    {
        accessorKey: "companyName",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Company" />,
        cell: ({ row }) => <span className="font-medium">{row.getValue("companyName")}</span>,
    },
    {
        accessorKey: "plan",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Plan" />,
        filterFn: (row, id, value) => value.includes(row.getValue(id)),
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
        cell: ({ row }) => {
            const used = row.original.usersUsed;
            const limit = row.original.usersLimit;
            const isOver = used > limit;
            
            if (isOver) {
                return (
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger className="text-destructive font-semibold underline decoration-dotted cursor-help">
                                {used}
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>Limit exceeded (Max: {limit})</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                )
            }
            return <span>{used}</span>;
        }
    },
    {
        accessorKey: "usersLimit",
        header: "Users Limit",
    },
    {
        accessorKey: "billingCycle",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Billing Cycle" />,
        filterFn: (row, id, value) => value.includes(row.getValue(id)),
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
        header: ({ column }) => <DataTableColumnHeader column={column} title="Renewal Date" />,
        cell: ({ row }) => {
            return format(new Date(row.original.renewalDate), "MMM d, yyyy");
        },
    },
    {
        accessorKey: "status",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
        cell: ({ row }) => {
            return <StatusBadge status={row.original.status as string} />;
        },
        filterFn: (row, id, value) => value.includes(row.getValue(id)),
    },
    {
        id: "actions",
        cell: ({ row }) => {
            const sub = row.original;
            return (
                <DropdownMenu>
                    <DropdownMenuTrigger className="inline-flex h-8 w-8 items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 hover:bg-accent hover:text-accent-foreground p-0">
                        <span className="sr-only">Open menu</span>
                        <MoreHorizontal className="h-4 w-4" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => actions.onView(sub.id)}>
                            <Eye className="mr-2 h-4 w-4" />
                            View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => actions.onUpgrade(sub)}>
                            <ArrowUpCircle className="mr-2 h-4 w-4" />
                            Upgrade / Downgrade
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => actions.onRenew(sub)}>
                            <RefreshCw className="mr-2 h-4 w-4" />
                            Renew Subscription
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            onClick={() => actions.onSuspend(sub)}
                            className="text-destructive focus:text-destructive"
                        >
                            <Ban className="mr-2 h-4 w-4" />
                            Suspend / Cancel
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            );
        },
    },
];
