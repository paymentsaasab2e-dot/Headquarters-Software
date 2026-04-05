"use client";

import { useState, useMemo } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { DataTable } from "@/components/shared/data-table/data-table";
import { TableSection } from "@/components/shared/data-table/table-section";
import { auditLogsData } from "@/lib/mock/audit-logs-data";
import { AuditLog } from "@/lib/types/audit-log";
import { Activity, CheckCircle2, XCircle, Clock, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { isToday } from "date-fns";
import { downloadCsvFile } from "@/lib/file-download";

import { getAuditColumns } from "@/components/platform/audit-logs/table/columns";
import { LogDetailsModal } from "@/components/platform/audit-logs/modals/log-details-modal";
import { AuditLogFilters, AuditFilterState } from "@/components/platform/audit-logs/filters/audit-filters";

export default function AuditLogsPage() {
    const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
    const [filters, setFilters] = useState<AuditFilterState>({
        module: "ALL",
        action: "ALL",
        status: "ALL",
        role: "ALL"
    });

    const activeFilterCount = (filters.module !== "ALL" ? 1 : 0) + 
                              (filters.action !== "ALL" ? 1 : 0) + 
                              (filters.status !== "ALL" ? 1 : 0) + 
                              (filters.role !== "ALL" ? 1 : 0);

    // Apply Filters & Search Engine
    const filteredLogs = useMemo(() => {
        return auditLogsData.filter(log => {
            const matchesModule = filters.module === "ALL" || log.module === filters.module;
            const matchesAction = filters.action === "ALL" || log.action === filters.action;
            const matchesStatus = filters.status === "ALL" || log.status === filters.status;
            const matchesRole =   filters.role === "ALL" || log.role === filters.role;

            return matchesModule && matchesAction && matchesStatus && matchesRole;
        });
    }, [filters]);

    // Dynamic KPIs based on absolute dataset, unaffected by search to retain perspective (Optional choice)
    const kpis = {
        total: auditLogsData.length,
        successful: auditLogsData.filter(l => l.status === "SUCCESS").length,
        failed: auditLogsData.filter(l => l.status === "FAILED").length,
        today: auditLogsData.filter(l => isToday(new Date(l.timestamp))).length,
    };

    const handleExportCSV = () => {
        downloadCsvFile(
            `audit_logs_export_${new Date().getTime()}.csv`,
            ["Timestamp", "User", "Role", "Company", "Module", "Action", "Resource Type", "Resource ID", "IP", "Status", "Message"],
            filteredLogs.map((log) => [
                log.timestamp,
                log.userName,
                log.role,
                log.companyName || "-",
                log.module,
                log.action,
                log.resourceType || "-",
                log.resourceId || "-",
                log.ipAddress,
                log.status,
                log.message,
            ])
        );
    };

    const tableColumns = getAuditColumns((log) => setSelectedLog(log));

    return (
        <div className="space-y-6 animate-in fade-in">
            <PageHeader
                title="System Audit Engine"
                description="Comprehensive, immutable logging of all critical system interactions, access, and configuration changes."
                action={
                    <Button variant="outline" onClick={handleExportCSV}>
                        <Download className="h-4 w-4 mr-2" />
                        Export Log Data
                    </Button>
                }
            />
            
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatCard title="Total Platform Logs" value={kpis.total.toLocaleString()} icon={<Activity className="h-4 w-4" />} />
                <StatCard title="Successful Executions" value={kpis.successful.toLocaleString()} icon={<CheckCircle2 className="h-4 w-4 text-emerald-500" />} />
                <StatCard title="Failed Exceptions" value={kpis.failed.toLocaleString()} icon={<XCircle className="h-4 w-4 text-destructive" />} />
                <StatCard title="Events Today" value={kpis.today.toLocaleString()} icon={<Clock className="h-4 w-4 text-blue-500" />} />
            </div>

            <TableSection>
                <DataTable 
                    columns={tableColumns} 
                    data={filteredLogs} 
                    searchPlaceholder="Search user, company, resource, message..."
                    emptyTitle="No audit events yet"
                    emptyDescription="Platform actions, permission changes, and operational events will be logged here."
                    noResultsTitle="No matching audit events"
                    noResultsDescription="Adjust the search or clear one of the filters to broaden the audit timeline."
                    activeFilterCount={activeFilterCount}
                    onResetFilters={() => setFilters({ module: "ALL", action: "ALL", status: "ALL", role: "ALL" })}
                    advancedFilters={
                        <AuditLogFilters 
                            filters={filters} 
                            onChange={setFilters}
                        />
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
