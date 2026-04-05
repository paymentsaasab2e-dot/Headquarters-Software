"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Role } from "@/lib/types/role";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, ShieldAlert, KeyRound, Building2, ExternalLink } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { format } from "date-fns";
import Link from "next/link";
import { DataTableColumnHeader } from "@/components/shared/data-table/data-table-column-header";

export const getRoleColumns = (
    onEdit: (role: Role) => void,
    onDelete: (role: Role) => void
): ColumnDef<Role>[] => [
    {
        accessorKey: "name",
        header: "Role Identifier",
        cell: ({ row }) => {
            const isSystem = row.original.isSystem;
            return (
                <div className="flex items-center gap-2 group">
                    <Link href={`/security/roles/${row.original.id}`} className="font-semibold flex items-center gap-1 hover:underline text-primary transition-all">
                        {isSystem ? <ShieldAlert className="h-4 w-4 text-emerald-600" /> : <KeyRound className="h-4 w-4 text-blue-600" />}
                        {row.original.name}
                        <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100" />
                    </Link>
                    {isSystem && <Badge variant="secondary" className="text-[10px] h-5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border-emerald-200">SYSTEM</Badge>}
                </div>
            );
        }
    },
    {
        accessorKey: "scope",
        header: "Boundary Scope",
        cell: ({ row }) => (
            <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                {row.original.scope === "GLOBAL" ? <ShieldAlert className="h-3 w-3" /> : <Building2 className="h-3 w-3" />}
                {row.original.scope}
            </div>
        )
    },
    {
        accessorKey: "usersCount",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Assigned Users" />,
        cell: ({ row }) => <span className="font-mono text-sm">{row.original.usersCount}</span>
    },
    {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
            <Badge variant={row.original.status === "ACTIVE" ? "default" : "secondary"}>
                {row.original.status}
            </Badge>
        )
    },
    {
        accessorKey: "createdAt",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Created" />,
        cell: ({ row }) => <span className="text-xs text-muted-foreground tabular-nums">{format(new Date(row.original.createdAt), "PP")}</span>
    },
    {
        id: "actions",
        cell: ({ row }) => {
            const role = row.original;
            const canDelete = !role.isSystem && role.usersCount === 0;

            return (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Role Actions</DropdownMenuLabel>
                        
                        <DropdownMenuItem>
                            <Link href={`/security/roles/${role.id}`}>View Core Definition</Link>
                        </DropdownMenuItem>
                        
                        <DropdownMenuItem onClick={() => onEdit(role)}>
                            {role.isSystem ? "View Restrictions / Edit Base" : "Edit Role & Matrix"}
                        </DropdownMenuItem>

                        <DropdownMenuSeparator />
                        
                        {!canDelete ? (
                             <DropdownMenuItem disabled className="text-muted-foreground flex flex-col items-start gap-1 py-2 h-auto text-xs">
                                <span>Soft Delete Disabled</span>
                                {role.isSystem ? (
                                    <span className="text-[10px] italic">System roles cannot be removed.</span>
                                ) : (
                                    <span className="text-[10px] italic">Role has {role.usersCount} active assigned users.</span>
                                )}
                             </DropdownMenuItem>
                        ) : (
                             <DropdownMenuItem onClick={() => onDelete(role)} className="text-destructive focus:bg-destructive focus:text-destructive-foreground">
                                Soft Delete Role
                            </DropdownMenuItem>
                        )}
                    </DropdownMenuContent>
                </DropdownMenu>
            );
        }
    }
];
