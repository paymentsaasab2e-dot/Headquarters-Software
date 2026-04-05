"use client"

import { Deal } from "@/lib/types/deal"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MoreHorizontal, Edit, CalendarClock, MessageSquare, CheckCircle2, XCircle, Trash2 } from "lucide-react"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ColumnDef } from "@tanstack/react-table"
import { StatusBadge } from "@/components/shared/status-badge"

interface DealActions {
    onViewDeal: (deal: Deal) => void;
    onEdit?: (deal: Deal) => void;
    onSchedule?: (deal: Deal) => void;
    onNote?: (deal: Deal) => void;
    onWon?: (deal: Deal) => void;
    onLost?: (deal: Deal) => void;
    onDelete?: (deal: Deal) => void;
}

export function getColumns(actions: DealActions): ColumnDef<Deal>[] {
    return [
        {
            accessorKey: "dealName",
            header: "Deal Name",
            cell: ({ row }) => (
                <div 
                    className="font-medium hover:underline cursor-pointer"
                    onClick={() => actions.onViewDeal(row.original)}
                >
                    {row.original.dealName}
                </div>
            )
        },
        {
            accessorKey: "companyName",
            header: "Company",
        },
        {
            accessorKey: "stage",
            header: "Stage",
            cell: ({ row }) => <StatusBadge status={row.original.stage} />
        },
        {
            accessorKey: "value",
            header: "Value",
            cell: ({ row }) => <div>${(row.original.value / 1000).toFixed(1)}k</div>
        },
        {
            accessorKey: "priority",
            header: "Priority",
            cell: ({ row }) => {
                const priority = row.original.priority || "Medium";
                let color = "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400";
                if (priority === "High") color = "bg-destructive/10 text-destructive";
                if (priority === "Low") color = "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400";
                
                return <Badge variant="secondary" className={`${color} border-none`}>{priority}</Badge>
            }
        },
        {
            accessorKey: "owner",
            header: "Owner",
        },
        {
            accessorKey: "expectedCloseDate",
            header: "Close Date",
            cell: ({ row }) => (
                <span className="text-muted-foreground whitespace-nowrap">
                    {new Date(row.original.expectedCloseDate).toLocaleDateString()}
                </span>
            )
        },
        {
            id: "actions",
            cell: ({ row }) => {
                const deal = row.original;
                return (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Open menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => actions.onViewDeal(deal)}>
                                View Details
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => actions.onEdit?.(deal)}>
                                <Edit className="h-4 w-4 mr-2" /> Edit Deal
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => actions.onSchedule?.(deal)}>
                                <CalendarClock className="h-4 w-4 mr-2" /> Schedule Activity
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => actions.onNote?.(deal)}>
                                <MessageSquare className="h-4 w-4 mr-2" /> Add Note
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => actions.onWon?.(deal)}>
                                <CheckCircle2 className="h-4 w-4 mr-2 text-emerald-500" /> Mark as Won
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => actions.onLost?.(deal)}>
                                <XCircle className="h-4 w-4 mr-2 text-destructive" /> Mark as Lost
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => actions.onDelete?.(deal)} className="text-destructive">
                                <Trash2 className="h-4 w-4 mr-2" /> Delete
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                )
            }
        }
    ]
}
