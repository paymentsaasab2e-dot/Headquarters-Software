"use client";

import { Plan } from "@/lib/types/plan";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Eye, Edit, Copy, Archive, Trash } from "lucide-react";

export interface PlanTableActions {
    onView: (p: Plan) => void;
    onEdit: (p: Plan) => void;
    onDuplicate: (p: Plan) => void;
    onArchive: (p: Plan) => void;
    onDelete: (p: Plan) => void;
}

interface PlanRowActionsProps {
    plan: Plan;
    actions: PlanTableActions;
}

export function PlanRowActions({ plan, actions }: PlanRowActionsProps) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                    <span className="sr-only">Open menu</span>
                    <MoreHorizontal className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[180px]">
                <DropdownMenuItem onClick={() => actions.onView(plan)}>
                    <Eye className="mr-2 h-4 w-4 text-muted-foreground" /> View Details
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => actions.onEdit(plan)}>
                    <Edit className="mr-2 h-4 w-4 text-muted-foreground" /> Edit Plan
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => actions.onDuplicate(plan)}>
                    <Copy className="mr-2 h-4 w-4 text-muted-foreground" /> Duplicate
                </DropdownMenuItem>
                {plan.status !== "ARCHIVED" && (
                    <DropdownMenuItem
                        onClick={() => actions.onArchive(plan)}
                        className="text-amber-600 focus:text-amber-600 focus:bg-amber-50 dark:focus:bg-amber-950/30"
                    >
                        <Archive className="mr-2 h-4 w-4" /> Archive Plan
                    </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                    onClick={() => actions.onDelete(plan)}
                    className="text-destructive focus:text-destructive focus:bg-destructive/10"
                    disabled={plan.activeSubscriptions > 0}
                >
                    <Trash className="mr-2 h-4 w-4" />
                    {plan.activeSubscriptions > 0 ? `Delete (${plan.activeSubscriptions} subs)` : "Delete"}
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
