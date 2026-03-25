"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { SlidersHorizontal, Search } from "lucide-react";
import { AuditLogModule, AuditLogAction, AuditLogStatus } from "@/lib/types/audit-log";

export interface AuditFilterState {
    search: string;
    module: AuditLogModule | "ALL";
    action: AuditLogAction | "ALL";
    status: AuditLogStatus | "ALL";
    role: string | "ALL";
}

interface AuditLogFiltersProps {
    filters: AuditFilterState;
    onChange: (filters: AuditFilterState) => void;
    totalActiveFilters: number;
}

const MODULES: AuditLogModule[] = [
    "Security", "CRM", "Companies", "Billing", "Subscriptions", "Payments", "Modules", "Support", "Settings"
];

const ACTIONS: AuditLogAction[] = [
    "LOGIN", "LOGOUT", "CREATE", "UPDATE", "DELETE", "ENABLE", "DISABLE", "SUSPEND", "CANCEL", "PAYMENT_CAPTURED", "REFUND", "INVITE", "ASSIGN", "EXPORT"
];

export function AuditLogFilters({ filters, onChange, totalActiveFilters }: AuditLogFiltersProps) {

    const updateFilter = (key: keyof AuditFilterState, value: string) => {
        onChange({ ...filters, [key]: value });
    };

    const resetFilters = () => {
        onChange({
            search: filters.search, // preserve search
            module: "ALL",
            action: "ALL",
            status: "ALL",
            role: "ALL"
        });
    };

    return (
        <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1 max-w-md">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                    placeholder="Search logs by User, Company, Resource ID, or message..."
                    className="pl-9 bg-background"
                    value={filters.search}
                    onChange={(e) => updateFilter("search", e.target.value)}
                />
            </div>

            <Popover>
                <PopoverTrigger>
                    <Button variant="outline" className="gap-2 relative bg-background">
                        <SlidersHorizontal className="h-4 w-4" />
                        Advanced Filter
                        {totalActiveFilters > 0 && (
                            <Badge variant="secondary" className="ml-1 h-5 px-1.5 rounded-sm text-xs border-primary/20 bg-primary/10 text-primary hover:bg-primary/20">
                                {totalActiveFilters}
                            </Badge>
                        )}
                    </Button>
                </PopoverTrigger>
                <PopoverContent align="end" className="w-[360px] p-4">
                    <div className="space-y-4">
                        <div className="flex justify-between items-center pb-2 border-b">
                            <h4 className="font-medium text-sm">System Filters</h4>
                            {totalActiveFilters > 0 && (
                                <Button variant="ghost" size="sm" onClick={resetFilters} className="h-auto p-0 text-xs text-muted-foreground hover:text-foreground">
                                    Clear all
                                </Button>
                            )}
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-xs font-medium text-muted-foreground">Module</label>
                                <Select value={filters.module} onValueChange={(v) => updateFilter("module", v || "ALL")}>
                                    <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="ALL">All Modules</SelectItem>
                                        {MODULES.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-medium text-muted-foreground">Action</label>
                                <Select value={filters.action} onValueChange={(v) => updateFilter("action", v || "ALL")}>
                                    <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="ALL">All Actions</SelectItem>
                                        {ACTIONS.map(a => <SelectItem key={a} value={a}>{a}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-xs font-medium text-muted-foreground">Status</label>
                                <Select value={filters.status} onValueChange={(v) => updateFilter("status", v || "ALL")}>
                                    <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="ALL">All Statuses</SelectItem>
                                        <SelectItem value="SUCCESS">Success</SelectItem>
                                        <SelectItem value="FAILED">Failed</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-medium text-muted-foreground">Target Role</label>
                                <Select value={filters.role} onValueChange={(v) => updateFilter("role", v || "ALL")}>
                                    <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="ALL">All Roles</SelectItem>
                                        <SelectItem value="SUPER_ADMIN">Super Admin</SelectItem>
                                        <SelectItem value="FINANCE_ADMIN">Finance Admin</SelectItem>
                                        <SelectItem value="SUPPORT_ADMIN">Support Admin</SelectItem>
                                        <SelectItem value="SALES_ADMIN">Sales Admin</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="pt-2">
                            <Button className="w-full text-xs h-8" onClick={() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))}>
                                Apply Filters
                            </Button>
                        </div>
                    </div>
                </PopoverContent>
            </Popover>
        </div>
    );
}
