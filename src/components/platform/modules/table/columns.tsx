"use client";

import { ColumnDef } from "@tanstack/react-table";
import { PlatformModule } from "@/lib/types/module";
import { DataTableColumnHeader } from "@/components/shared/data-table/data-table-column-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu, DropdownMenuContent, DropdownMenuItem,
    DropdownMenuSeparator, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { format } from "date-fns";
import { MoreHorizontal, Eye, Edit, Trash2, Building2, ShieldAlert, ShieldCheck } from "lucide-react";

export interface ModuleTableActions {
    onView: (m: PlatformModule) => void;
    onEdit: (m: PlatformModule) => void;
    onToggleStatus: (m: PlatformModule) => void;
    onViewCompanies: (m: PlatformModule) => void;
    onDelete: (m: PlatformModule) => void;
}

export const getModuleColumns = (actions: ModuleTableActions): ColumnDef<PlatformModule>[] => [
    {
        accessorKey: "name",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Module Name" />,
        cell: ({ row }) => (
            <div className="flex flex-col">
                <span className="font-medium">{row.original.name}</span>
                <span className="text-xs text-muted-foreground line-clamp-1" title={row.original.description}>
                    {row.original.description}
                </span>
            </div>
        )
    },
    {
        accessorKey: "code",
        header: "Code",
        cell: ({ row }) => <span className="font-mono text-xs">{row.original.code}</span>
    },
    {
        accessorKey: "category",
        header: "Category",
    },
    {
        accessorKey: "pricingType",
        header: "Pricing Type",
        cell: ({ row }) => {
            const pt = row.original.pricingType;
            return (
                <Badge variant={pt === "CORE" ? "default" : pt === "ENTERPRISE" ? "destructive" : "secondary"} className="text-[10px]">
                    {pt}
                </Badge>
            );
        }
    },
    {
        accessorKey: "defaultEnabled",
        header: "Default Enabled",
        cell: ({ row }) => (
            <Badge variant={row.original.defaultEnabled ? "outline" : "secondary"} className="text-[10px]">
                {row.original.defaultEnabled ? "YES" : "NO"}
            </Badge>
        ),
    },
    {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
            const status = row.original.status;
            return (
                <Badge variant={status === "ACTIVE" ? "default" : status === "DEPRECATED" ? "destructive" : "secondary"}>
                    {status}
                </Badge>
            );
        },
    },
    {
        accessorKey: "createdAt",
        header: "Created At",
        cell: ({ row }) => format(new Date(row.original.createdAt), "MMM d, yyyy"),
    },
    {
        id: "actions",
        cell: ({ row }) => {
            const m = row.original;
            return (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-[200px]">
                        <DropdownMenuItem onClick={() => actions.onView(m)}>
                            <Eye className="mr-2 h-4 w-4 text-muted-foreground" /> View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => actions.onEdit(m)}>
                            <Edit className="mr-2 h-4 w-4 text-muted-foreground" /> Edit Module
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => actions.onViewCompanies(m)}>
                            <Building2 className="mr-2 h-4 w-4 text-muted-foreground" /> View Companies
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => actions.onToggleStatus(m)}>
                            {m.status === "ACTIVE" ? (
                                <>
                                    <ShieldAlert className="mr-2 h-4 w-4 text-amber-600" /> 
                                    <span className="text-amber-600">Disable Module</span>
                                </>
                            ) : (
                                <>
                                    <ShieldCheck className="mr-2 h-4 w-4 text-emerald-600" /> 
                                    <span className="text-emerald-600">Enable Module</span>
                                </>
                            )}
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => actions.onDelete(m)} className="text-destructive focus:text-destructive">
                            <Trash2 className="mr-2 h-4 w-4" /> Delete / Archive
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            );
        },
    },
];
