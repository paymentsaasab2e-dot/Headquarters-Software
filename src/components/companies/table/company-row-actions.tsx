"use client";

import { Company } from "@/lib/types/company";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Eye, Edit, Settings2, FileText, Ban, CheckCircle, Trash } from "lucide-react";

export interface CompanyTableActions {
    onView: (c: Company) => void;
    onEdit: (c: Company) => void;
    onManageModules: (c: Company) => void;
    onViewSubscription: (c: Company) => void;
    onSuspend: (c: Company) => void;
    onReactivate: (c: Company) => void;
    onDelete: (c: Company) => void;
}

interface CompanyRowActionsProps {
    company: Company;
    actions: CompanyTableActions;
}

export function CompanyRowActions({ company, actions }: CompanyRowActionsProps) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                    <span className="sr-only">Open menu</span>
                    <MoreHorizontal className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[180px]">
                <DropdownMenuItem onClick={() => actions.onView(company)}>
                    <Eye className="mr-2 h-4 w-4 text-muted-foreground" /> View Company
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => actions.onEdit(company)}>
                    <Edit className="mr-2 h-4 w-4 text-muted-foreground" /> Edit Company
                </DropdownMenuItem>

                <DropdownMenuSeparator />
                
                <DropdownMenuItem onClick={() => actions.onManageModules(company)}>
                    <Settings2 className="mr-2 h-4 w-4 text-muted-foreground" /> Manage Modules
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => actions.onViewSubscription(company)}>
                    <FileText className="mr-2 h-4 w-4 text-muted-foreground" /> View Subscription
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                {company.subscriptionStatus === "SUSPENDED" || company.subscriptionStatus === "CANCELLED" ? (
                    <DropdownMenuItem 
                        onClick={() => actions.onReactivate(company)}
                        className="text-emerald-600 focus:text-emerald-600 focus:bg-emerald-50 dark:focus:bg-emerald-950/30"
                    >
                        <CheckCircle className="mr-2 h-4 w-4" /> Reactivate
                    </DropdownMenuItem>
                ) : (
                    <DropdownMenuItem 
                        onClick={() => actions.onSuspend(company)}
                        className="text-amber-600 focus:text-amber-600 focus:bg-amber-50 dark:focus:bg-amber-950/30"
                    >
                        <Ban className="mr-2 h-4 w-4" /> Suspend
                    </DropdownMenuItem>
                )}

                <DropdownMenuSeparator />
                
                <DropdownMenuItem onClick={() => actions.onDelete(company)} className="text-destructive focus:text-destructive focus:bg-destructive/10">
                    <Trash className="mr-2 h-4 w-4" /> Delete Company
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
