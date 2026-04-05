"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Ticket } from "@/lib/types/ticket";
import { DataTableColumnHeader } from "@/components/shared/data-table/data-table-column-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLink, MoreHorizontal, UserCircle } from "lucide-react";
import { format } from "date-fns";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import Link from "next/link";

export const getTicketColumns = (
    onAssign: (ticket: Ticket) => void,
    onDelete: (ticket: Ticket) => void
): ColumnDef<Ticket>[] => [
    {
        accessorKey: "ticketNumber",
        header: "UID",
        cell: ({ row }) => (
            <Link href={`/support/tickets/${row.original.id}`} className="font-mono text-xs font-bold text-primary hover:underline hover:text-blue-600 transition-colors flex items-center gap-1 group">
                {row.original.ticketNumber}
                <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100" />
            </Link>
        )
    },
    {
        accessorKey: "subject",
        header: "Subject Matrix",
        cell: ({ row }) => (
            <div className="flex flex-col max-w-[250px] overflow-hidden">
                <span className="font-medium text-sm truncate">{row.original.subject}</span>
                <span className="text-xs text-muted-foreground truncate">{row.original.companyName}</span>
            </div>
        )
    },
    {
        accessorKey: "module",
        header: "Module",
        cell: ({ row }) => <Badge variant="outline" className="text-[10px] bg-muted/40">{row.original.module}</Badge>
    },
    {
        accessorKey: "priority",
        header: ({ column }) => <DataTableColumnHeader column={column} title="SLA Priority" />,
        cell: ({ row }) => {
            const p = row.original.priority;
            return <Badge variant={p === "CRITICAL" ? "destructive" : p === "HIGH" ? "default" : p === "MEDIUM" ? "secondary" : "outline"}
                    className={p === "HIGH" ? "bg-orange-500 hover:bg-orange-600" : p === "MEDIUM" ? "bg-blue-500 text-white hover:bg-blue-600" : ""}>
                {p}
            </Badge>;
        }
    },
    {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
            const s = row.original.status;
            let styles = "";
            switch (s) {
                case "OPEN": styles = "bg-emerald-500 text-white hover:bg-emerald-600"; break;
                case "IN_PROGRESS": styles = "bg-blue-500 text-white hover:bg-blue-600"; break;
                case "WAITING_CUSTOMER": styles = "bg-amber-500 text-white hover:bg-amber-600 pb-[1px]"; break;
                case "RESOLVED": styles = "bg-purple-500 text-white hover:bg-purple-600"; break;
                case "CLOSED": styles = "bg-slate-400 text-white hover:bg-slate-500"; break;
            }
            return <Badge variant="outline" className={`text-[10px] ${styles}`}>{s.replace("_", " ")}</Badge>;
        }
    },
    {
        accessorKey: "assignedTo",
        header: "Assignee",
        cell: ({ row }) => (
            <div className="flex items-center gap-1.5">
                <UserCircle className="h-4 w-4 text-muted-foreground" />
                <span className="text-xs font-medium">{row.original.assignedTo || <span className="text-muted-foreground italic">Unassigned</span>}</span>
            </div>
        )
    },
    {
        accessorKey: "updatedAt",
        header: ({ column }) => <DataTableColumnHeader column={column} title="Last Updated" />,
        cell: ({ row }) => <span className="text-xs tabular-nums text-muted-foreground">{format(new Date(row.original.updatedAt), "PPp")}</span>
    },
    {
        id: "actions",
        cell: ({ row }) => {
            return (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Ticket Controls</DropdownMenuLabel>
                        <DropdownMenuItem>
                            <Link href={`/support/tickets/${row.original.id}`}>View Workspace</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onAssign(row.original)}>
                            Reassign Agent
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                            onClick={() => onDelete(row.original)}
                            disabled={row.original.messages?.length > 2}
                            className="text-destructive focus:bg-destructive focus:text-destructive-foreground"
                        >
                            Soft Delete
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            );
        }
    }
];
