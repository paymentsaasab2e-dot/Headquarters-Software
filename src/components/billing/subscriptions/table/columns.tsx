"use client";

import { ColumnDef } from "@tanstack/react-table";
import { AlertCircle, Edit, Eye, MoreHorizontal, PauseCircle, RefreshCw, Trash, XCircle } from "lucide-react";

import { Subscription, SubscriptionStatus } from "@/lib/types/subscription";
import { DataTableColumnHeader } from "@/components/shared/data-table/data-table-column-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";

const STATUS_ICON: Record<SubscriptionStatus, React.ReactNode> = {
    ACTIVE: null,
    TRIAL: null,
    PAST_DUE: <AlertCircle className="h-3 w-3 mr-1" />,
    SUSPENDED: <PauseCircle className="h-3 w-3 mr-1" />,
    CANCELLED: null,
};

export interface SubscriptionTableActions {
    onView: (subscription: Subscription) => void;
    onEdit: (subscription: Subscription) => void;
    onCancel: (subscription: Subscription) => void;
    onRetryPayment: (subscription: Subscription) => void;
    onDelete: (subscription: Subscription) => void;
    onToggleAutoRenew: (subscription: Subscription, value: boolean) => void;
}

export const getSubscriptionColumns = (
    actions: SubscriptionTableActions
): ColumnDef<Subscription>[] => [
    {
        accessorKey: "companyName",
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Company / Plan" />
        ),
        cell: ({ row }) => (
            <div className="flex flex-col min-w-[180px]">
                <span
                    className="font-semibold text-primary cursor-pointer hover:underline"
                    onClick={() => actions.onView(row.original)}
                >
                    {row.original.companyName}
                </span>
                <span className="text-xs text-muted-foreground">
                    {row.original.plan} | {row.original.modules.length} modules
                </span>
            </div>
        ),
    },
    {
        accessorKey: "billingCycle",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Billing" />,
        cell: ({ row }) => (
            <span className="inline-flex rounded-full border bg-background px-2.5 py-1 text-xs font-medium">
                {row.original.billingCycle === "MONTHLY" ? "Monthly" : "Yearly"}
            </span>
        ),
    },
    {
        accessorKey: "amount",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Amount" />,
        cell: ({ row }) => (
            <div className="flex flex-col tabular-nums">
                <span className="font-semibold">${row.original.amount.toLocaleString()}</span>
                <span className="text-xs text-muted-foreground">
                    ${row.original.mrr}/mo MRR
                </span>
            </div>
        ),
    },
    {
        accessorKey: "usersUsed",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Seats" />,
        cell: ({ row }) => {
            const { usersUsed, usersLimit } = row.original;
            const isOver = usersUsed > usersLimit;

            return (
                <span className={`text-sm font-medium ${isOver ? "text-destructive" : ""}`}>
                    {usersUsed} / {usersLimit}
                </span>
            );
        },
    },
    {
        accessorKey: "renewalDate",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Renewal Date" />,
        cell: ({ row }) => {
            const renewalDate = new Date(row.original.renewalDate);
            const isNear =
                renewalDate.getTime() - Date.now() < 30 * 24 * 60 * 60 * 1000;

            return (
                <span
                    className={`text-sm ${
                        isNear && row.original.status === "ACTIVE"
                            ? "text-amber-600 dark:text-amber-400 font-medium"
                            : "text-muted-foreground"
                    }`}
                >
                    {renewalDate.toLocaleDateString(undefined, {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                    })}
                </span>
            );
        },
    },
    {
        accessorKey: "autoRenew",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Auto-Renew" />,
        cell: ({ row }) => (
            <Switch
                checked={row.original.autoRenew}
                onCheckedChange={(value) => actions.onToggleAutoRenew(row.original, value)}
                className="data-[state=checked]:bg-emerald-600"
            />
        ),
    },
    {
        accessorKey: "status",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
        cell: ({ row }) => {
            const status = row.original.status;

            return (
                <div className="flex items-center gap-1">
                    {STATUS_ICON[status]}
                    <StatusBadge status={status} className="w-fit" />
                </div>
            );
        },
    },
    {
        id: "actions",
        cell: ({ row }) => {
            const subscription = row.original;

            return (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-[190px]">
                        <DropdownMenuItem onClick={() => actions.onView(subscription)}>
                            <Eye className="mr-2 h-4 w-4 text-muted-foreground" /> View Subscription
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => actions.onEdit(subscription)}>
                            <Edit className="mr-2 h-4 w-4 text-muted-foreground" /> Edit Subscription
                        </DropdownMenuItem>
                        {subscription.status === "PAST_DUE" && (
                            <DropdownMenuItem
                                onClick={() => actions.onRetryPayment(subscription)}
                                className="text-amber-600 focus:text-amber-600"
                            >
                                <RefreshCw className="mr-2 h-4 w-4" /> Retry Payment
                            </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        {subscription.status !== "CANCELLED" && (
                            <DropdownMenuItem
                                onClick={() => actions.onCancel(subscription)}
                                className="text-destructive focus:text-destructive focus:bg-destructive/10"
                            >
                                <XCircle className="mr-2 h-4 w-4" /> Cancel
                            </DropdownMenuItem>
                        )}
                        <DropdownMenuItem
                            onClick={() => actions.onDelete(subscription)}
                            className="text-destructive focus:text-destructive focus:bg-destructive/10"
                        >
                            <Trash className="mr-2 h-4 w-4" /> Delete
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            );
        },
    },
];
