"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AuditLogAction, AuditLogModule, AuditLogStatus } from "@/lib/types/audit-log";

export interface AuditFilterState {
    module: AuditLogModule | "ALL";
    action: AuditLogAction | "ALL";
    status: AuditLogStatus | "ALL";
    role: string | "ALL";
}

interface AuditLogFiltersProps {
    filters: AuditFilterState;
    onChange: (filters: AuditFilterState) => void;
}

const MODULES: AuditLogModule[] = [
    "Security",
    "CRM",
    "Companies",
    "Billing",
    "Subscriptions",
    "Payments",
    "Modules",
    "Support",
    "Settings",
];

const ACTIONS: AuditLogAction[] = [
    "LOGIN",
    "LOGOUT",
    "CREATE",
    "UPDATE",
    "DELETE",
    "ENABLE",
    "DISABLE",
    "SUSPEND",
    "CANCEL",
    "PAYMENT_CAPTURED",
    "REFUND",
    "INVITE",
    "ASSIGN",
    "EXPORT",
];

export function AuditLogFilters({ filters, onChange }: AuditLogFiltersProps) {
    const updateFilter = (key: keyof AuditFilterState, value: string) => {
        onChange({ ...filters, [key]: value });
    };

    return (
        <div className="space-y-4 pt-2">
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <label className="text-xs font-medium text-muted-foreground">Module</label>
                    <Select value={filters.module} onValueChange={(value) => updateFilter("module", value || "ALL")}>
                        <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="ALL">All Modules</SelectItem>
                            {MODULES.map((module) => (
                                <SelectItem key={module} value={module}>{module}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-2">
                    <label className="text-xs font-medium text-muted-foreground">Action</label>
                    <Select value={filters.action} onValueChange={(value) => updateFilter("action", value || "ALL")}>
                        <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="ALL">All Actions</SelectItem>
                            {ACTIONS.map((action) => (
                                <SelectItem key={action} value={action}>{action}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <label className="text-xs font-medium text-muted-foreground">Status</label>
                    <Select value={filters.status} onValueChange={(value) => updateFilter("status", value || "ALL")}>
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
                    <Select value={filters.role} onValueChange={(value) => updateFilter("role", value || "ALL")}>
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
        </div>
    );
}
