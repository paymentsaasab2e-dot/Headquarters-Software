"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Company, SubscriptionStatus } from "@/lib/types/company";
import { DataTableColumnHeader } from "@/components/shared/data-table/data-table-column-header";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { CompanyRowActions, CompanyTableActions } from "./company-row-actions";
import { CompanyHealthBadge } from "../components/company-health-badge";

const getStatusBadgeVariant = (status: SubscriptionStatus) => {
    switch (status) {
        case "ACTIVE": return "default";
        case "TRIAL": return "secondary";
        case "PAST_DUE": return "destructive";
        case "SUSPENDED": return "destructive";
        case "CANCELLED": return "outline";
        default: return "default";
    }
};

export const getColumns = (actions: CompanyTableActions): ColumnDef<Company>[] => [
    {
        id: "select",
        header: ({ table }) => (
            <Checkbox
                checked={table.getIsAllPageRowsSelected() || table.getIsSomePageRowsSelected()}
                onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
                aria-label="Select all"
            />
        ),
        cell: ({ row }) => (
            <Checkbox
                checked={row.getIsSelected()}
                onCheckedChange={(value) => row.toggleSelected(!!value)}
                aria-label="Select row"
            />
        ),
        enableSorting: false,
        enableHiding: false,
    },
    {
        accessorKey: "companyName",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Company Name" />,
        cell: ({ row }) => (
            <div className="flex flex-col">
                <span className="font-medium text-primary cursor-pointer hover:underline" onClick={() => actions.onView(row.original)}>{row.original.companyName}</span>
                <span className="text-xs text-muted-foreground">{row.original.workspace}.saasa.app</span>
            </div>
        ),
    },
    {
        accessorKey: "industry",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Industry" />,
        cell: ({ row }) => (
            <div className="flex flex-col">
                <span>{row.getValue("industry")}</span>
                <span className="text-xs text-muted-foreground">{row.original.country}</span>
            </div>
        )
    },
    {
        accessorKey: "plan",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Plan" />,
        cell: ({ row }) => <span className="font-medium">{row.getValue("plan")}</span>,
    },
    {
        accessorKey: "activeModules",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Active Modules" />,
        cell: ({ row }) => {
            const modules = row.getValue("activeModules") as string[];
            return (
                <div className="flex flex-wrap gap-1 max-w-[200px]">
                    {modules.slice(0, 2).map((m: string) => (
                        <Badge key={m} variant="secondary" className="text-[10px] px-1.5 py-0 h-5 leading-tight">{m}</Badge>
                    ))}
                    {modules.length > 2 && (
                        <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-5 leading-tight">+{modules.length - 2}</Badge>
                    )}
                </div>
            );
        },
    },
    {
        accessorKey: "usersCount",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Users" />,
    },
    {
        accessorKey: "subscriptionStatus",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
        cell: ({ row }) => {
            const status = row.getValue("subscriptionStatus") as SubscriptionStatus;
            return (
                <Badge variant={getStatusBadgeVariant(status)}>
                    {status.replace("_", " ")}
                </Badge>
            );
        },
    },
    {
        accessorKey: "renewalDate",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Renewal Date" />,
        cell: ({ row }) => {
            const date = new Date(row.getValue("renewalDate"));
            const isPastDue = row.original.subscriptionStatus === "PAST_DUE" || date < new Date();
            return (
                <span className={isPastDue ? "text-destructive font-medium" : ""}>
                    {date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                </span>
            );
        },
    },
    {
        accessorKey: "healthScore",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Health" />,
        cell: ({ row }) => {
            const score = row.getValue("healthScore") as number;
            return <CompanyHealthBadge score={score} />;
        },
    },
    {
        id: "actions",
        cell: ({ row }) => <CompanyRowActions company={row.original} actions={actions} />,
    },
];
