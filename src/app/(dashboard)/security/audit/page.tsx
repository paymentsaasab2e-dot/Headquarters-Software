"use client";

import { useMemo, useState } from "react";
import { ShieldAlert, ShieldCheck, Download, KeyRound, Clock } from "lucide-react";

import { auditLogsData } from "@/lib/mock/audit-logs-data";
import { AuditLog } from "@/lib/types/audit-log";
import { downloadCsvFile } from "@/lib/file-download";
import { getAuditColumns } from "@/components/platform/audit-logs/table/columns";
import { LogDetailsModal } from "@/components/platform/audit-logs/modals/log-details-modal";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { DataTable } from "@/components/shared/data-table/data-table";
import { TableSection } from "@/components/shared/data-table/table-section";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function SecurityAuditPage() {
    const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
    const [statusFilter, setStatusFilter] = useState<"ALL" | "SUCCESS" | "FAILED">("ALL");
    const [roleFilter, setRoleFilter] = useState("ALL");

    const securityLogs = useMemo(
        () =>
            auditLogsData.filter(
                (log) =>
                    log.module === "Security" ||
                    log.action === "LOGIN" ||
                    log.action === "LOGOUT"
            ),
        []
    );

    const filteredLogs = useMemo(() => {
        return securityLogs.filter((log) => {
            const matchesStatus = statusFilter === "ALL" || log.status === statusFilter;
            const matchesRole = roleFilter === "ALL" || log.role === roleFilter;
            return matchesStatus && matchesRole;
        });
    }, [roleFilter, securityLogs, statusFilter]);

    const activeFilterCount =
        (statusFilter !== "ALL" ? 1 : 0) + (roleFilter !== "ALL" ? 1 : 0);

    const handleExport = () => {
        downloadCsvFile(
            "security_audit.csv",
            ["Timestamp", "User", "Role", "Action", "Status", "IP", "Message"],
            filteredLogs.map((log) => [
                log.timestamp,
                log.userName,
                log.role,
                log.action,
                log.status,
                log.ipAddress,
                log.message,
            ])
        );
    };

    return (
        <div className="space-y-6">
            <PageHeader
                title="Security Audit"
                description="Review authentication, access, and privileged control room activity."
                action={
                    <Button variant="outline" onClick={handleExport}>
                        <Download className="h-4 w-4 mr-2" /> Export Security Log
                    </Button>
                }
            />

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    title="Security Events"
                    value={securityLogs.length.toLocaleString()}
                    icon={<ShieldCheck className="h-4 w-4 text-emerald-500" />}
                />
                <StatCard
                    title="Failed Attempts"
                    value={securityLogs.filter((log) => log.status === "FAILED").length.toString()}
                    icon={<ShieldAlert className="h-4 w-4 text-destructive" />}
                />
                <StatCard
                    title="Login Events"
                    value={securityLogs.filter((log) => log.action === "LOGIN").length.toString()}
                    icon={<KeyRound className="h-4 w-4 text-blue-500" />}
                />
                <StatCard
                    title="Recent Changes"
                    value={securityLogs.slice(0, 10).length.toString()}
                    icon={<Clock className="h-4 w-4 text-amber-500" />}
                />
            </div>

            <TableSection>
                <DataTable
                    columns={getAuditColumns((log) => setSelectedLog(log))}
                    data={filteredLogs}
                    searchPlaceholder="Search user, action, or IP..."
                    emptyTitle="No security events"
                    emptyDescription="Authentication activity and privileged actions will appear here."
                    noResultsTitle="No matching security events"
                    noResultsDescription="Try clearing the role or status filter."
                    activeFilterCount={activeFilterCount}
                    onResetFilters={() => {
                        setStatusFilter("ALL");
                        setRoleFilter("ALL");
                    }}
                    advancedFilters={
                        <div className="space-y-4 pt-2">
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-muted-foreground">Status</label>
                                <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as "ALL" | "SUCCESS" | "FAILED")}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="ALL">All statuses</SelectItem>
                                        <SelectItem value="SUCCESS">Success</SelectItem>
                                        <SelectItem value="FAILED">Failed</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-muted-foreground">Role</label>
                                <Select value={roleFilter} onValueChange={(value) => setRoleFilter(value || "ALL")}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="ALL">All roles</SelectItem>
                                        <SelectItem value="SUPER_ADMIN">Super Admin</SelectItem>
                                        <SelectItem value="SUPPORT_ADMIN">Support Admin</SelectItem>
                                        <SelectItem value="FINANCE_ADMIN">Finance Admin</SelectItem>
                                        <SelectItem value="SALES_ADMIN">Sales Admin</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    }
                />
            </TableSection>

            <LogDetailsModal
                log={selectedLog}
                isOpen={!!selectedLog}
                onClose={() => setSelectedLog(null)}
            />
        </div>
    );
}
