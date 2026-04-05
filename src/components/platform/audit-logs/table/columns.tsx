"use client";

import { ColumnDef } from "@tanstack/react-table";
import { AuditLog } from "@/lib/types/audit-log";
import { DataTableColumnHeader } from "@/components/shared/data-table/data-table-column-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLink, Eye, MoreHorizontal } from "lucide-react";
import { format } from "date-fns";
import Link from "next/link";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

// Map module to path prefix for deep linking
const getResourceLink = (module: string, resourceId?: string) => {
    if (!resourceId) return null;
    switch (module) {
        case "Billing":
            if (resourceId.startsWith("INV")) return `/billing/invoices/${resourceId}`;
            break;
        case "CRM":
            if (resourceId.startsWith("LD")) return `/crm/leads/${resourceId}`;
            if (resourceId.startsWith("DL")) return `/crm/deals/${resourceId}`;
            break;
        case "Companies":
            return `/companies/${resourceId}`;
        case "Payments":
            if (resourceId.startsWith("PAY")) return `/billing/payments/${resourceId}`;
            break;
        case "Modules":
            return `/platform/modules/${resourceId}`;
        case "Support":
            return `/support/tickets/${resourceId}`;
    }
    return null;
};

export const getAuditColumns = (onViewDetails: (log: AuditLog) => void): ColumnDef<AuditLog>[] => [
    {
        accessorKey: "timestamp",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Timestamp" />,
        cell: ({ row }) => (
            <div className="flex flex-col whitespace-nowrap">
                <span className="font-medium text-sm">{format(new Date(row.original.timestamp), "MMM d, yyyy")}</span>
                <span className="text-xs text-muted-foreground">{format(new Date(row.original.timestamp), "h:mm:ss a")}</span>
            </div>
        ),
    },
    {
        accessorKey: "userName",
        header: "User Identity",
        cell: ({ row }) => (
            <div className="flex flex-col">
                <span className="font-medium text-sm">{row.original.userName}</span>
                <span className="text-[10px] text-muted-foreground tracking-wider font-mono">{row.original.userId}</span>
            </div>
        )
    },
    {
        accessorKey: "companyName",
        header: "Tenant",
        cell: ({ row }) => (
            <span className="text-sm">
                {row.original.companyName || <span className="text-muted-foreground italic">System Baseline</span>}
            </span>
        )
    },
    {
        accessorKey: "module",
        header: "Module",
        cell: ({ row }) => <Badge variant="outline" className="text-xs font-normal bg-muted/40">{row.original.module}</Badge>
    },
    {
        accessorKey: "action",
        header: "Action",
        cell: ({ row }) => {
            const val = row.original.action;
            let theme: "default" | "destructive" | "secondary" | "outline" = "secondary";
            if (["CREATE", "PAYMENT_CAPTURED", "ENABLE"].includes(val)) theme = "default";
            else if (["DELETE", "SUSPEND", "DISABLE", "CANCEL"].includes(val)) theme = "destructive";
            
            return <Badge variant={theme} className="text-[10px]">{val}</Badge>
        }
    },
    {
        accessorKey: "resourceType",
        header: "Resource",
        cell: ({ row }) => {
            const { resourceType, resourceId, module } = row.original;
            if (!resourceType || !resourceId) return <span className="text-xs text-muted-foreground">-</span>;

            const link = getResourceLink(module, resourceId);

            return (
                <div className="flex flex-col">
                    <span className="text-xs font-medium">{resourceType}</span>
                    <div className="flex items-center gap-1 group mt-0.5">
                        <span className="text-[10px] font-mono text-muted-foreground">{resourceId}</span>
                        {link && (
                            <a href={link} className="opacity-0 group-hover:opacity-100 transition-opacity text-blue-500 hover:text-blue-700">
                                <ExternalLink className="h-3 w-3" />
                            </a>
                        )}
                    </div>
                </div>
            );
        }
    },
    {
        accessorKey: "ipAddress",
        header: "IP",
        cell: ({ row }) => <span className="text-xs font-mono tracking-tight text-muted-foreground">{row.original.ipAddress}</span>
    },
    {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
            const status = row.original.status;
            return <Badge variant={status === "SUCCESS" ? "default" : "destructive"} className={status === "SUCCESS" ? "bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 border-emerald-500/20" : ""}>{status}</Badge>;
        },
    },
    {
        id: "actions",
        cell: ({ row }) => (
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">Open menu</span>
                        <MoreHorizontal className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onViewDetails(row.original)}>
                        <Eye className="mr-2 h-4 w-4 text-muted-foreground" /> View Raw Payload
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        ),
    },
];
