import { Column } from "@tanstack/react-table"
import { ArrowDown, ArrowUp, ChevronsUpDown, EyeOff } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface DataTableColumnHeaderProps<TData, TValue>
    extends React.HTMLAttributes<HTMLDivElement> {
    column: Column<TData, TValue>
    title: string
}

export function DataTableColumnHeader<TData, TValue>({
    column,
    title,
    className,
}: DataTableColumnHeaderProps<TData, TValue>) {
    if (!column.getCanSort() && !column.getCanHide()) {
        return <div className={cn("text-xs font-semibold text-muted-foreground uppercase tracking-wider", className)}>{title}</div>
    }

    return (
        <div className={cn("flex items-center space-x-2", className)}>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button
                        variant="ghost"
                        size="sm"
                        className="-ml-3 h-8 data-[state=open]:bg-accent text-xs font-semibold text-muted-foreground uppercase tracking-wider"
                    >
                        <span>{title}</span>
                        {column.getIsSorted() === "desc" ? (
                            <ArrowDown className="ml-2 h-3.5 w-3.5" />
                        ) : column.getIsSorted() === "asc" ? (
                            <ArrowUp className="ml-2 h-3.5 w-3.5" />
                        ) : (
                            <ChevronsUpDown className="ml-2 h-3.5 w-3.5 opacity-50 transition-opacity hover:opacity-100" />
                        )}
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                    {column.getCanSort() && (
                        <>
                            <DropdownMenuItem onClick={() => column.toggleSorting(false)}>
                                <ArrowUp className="w-3.5 h-3.5 mr-2 text-muted-foreground/70" />
                                Asc
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => column.toggleSorting(true)}>
                                <ArrowDown className="w-3.5 h-3.5 mr-2 text-muted-foreground/70" />
                                Desc
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                        </>
                    )}
                    {column.getCanHide() && (
                        <DropdownMenuItem onClick={() => column.toggleVisibility(false)}>
                            <EyeOff className="w-3.5 h-3.5 mr-2 text-muted-foreground/70" />
                            Hide
                        </DropdownMenuItem>
                    )}
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    )
}
