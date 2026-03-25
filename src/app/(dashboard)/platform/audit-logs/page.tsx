"use client";

import { useState, useMemo } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { DataTable } from "@/components/shared/data-table/data-table";
import { auditLogsData } from "@/lib/mock/audit-logs-data";
import { AuditLog } from "@/lib/types/audit-log";
import { Activity, CheckCircle2, XCircle, Clock, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { isToday } from "date-fns";

import { getAuditColumns } from "@/components/platform/audit-logs/table/columns";
import { LogDetailsModal } from "@/components/platform/audit-logs/modals/log-details-modal";
import { AuditLogFilters, AuditFilterState } from "@/components/platform/audit-logs/filters/audit-filters";

export default function AuditLogsPage() {
    const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
    const [filters, setFilters] = useState<AuditFilterState>({
        search: "",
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
            const matchesSearch = !filters.search || 
                log.userName.toLowerCase().includes(filters.search.toLowerCase()) ||
                (log.companyName && log.companyName.toLowerCase().includes(filters.search.toLowerCase())) ||
                (log.resourceId && log.resourceId.toLowerCase().includes(filters.search.toLowerCase())) ||
                log.message.toLowerCase().includes(filters.search.toLowerCase());

            const matchesModule = filters.module === "ALL" || log.module === filters.module;
            const matchesAction = filters.action === "ALL" || log.action === filters.action;
            const matchesStatus = filters.status === "ALL" || log.status === filters.status;
            const matchesRole =   filters.role === "ALL" || log.role === filters.role;

            return matchesSearch && matchesModule && matchesAction && matchesStatus && matchesRole;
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
        const headers = ["Timestamp", "User", "Role", "Company", "Module", "Action", "Resource Type", "Resource ID", "IP", "Status", "Message"];
        const csvContent = "data:text/csv;charset=utf-8," 
            + headers.join(",") + "\n"
            + filteredLogs.map(l => {
                return `"${l.timestamp}","${l.userName}","${l.role}","${l.companyName || '-'}","${l.module}","${l.action}","${l.resourceType || '-'}","${l.resourceId || '-'}","${l.ipAddress}","${l.status}","${l.message}"`;
            }).join("\n");
        
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `audit_logs_export_${new Date().getTime()}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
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

            <div className="bg-card rounded-lg border shadow-sm flex flex-col">
                <div className="p-4 border-b flex flex-col sm:flex-row gap-4 justify-between sm:items-center">
                    <h2 className="font-semibold text-lg">System Event Trace</h2>
                    <AuditLogFilters 
                        filters={filters} 
                        onChange={setFilters} 
                        totalActiveFilters={activeFilterCount}
                    />
                </div>

                <div className="p-4 pb-0">
                    <DataTable 
                        columns={tableColumns} 
                        data={filteredLogs} 
                        searchPlaceholder="" // Search is handled uniquely by AuditLogFilters above it
                    />
                </div>
            </div>

            <LogDetailsModal 
                log={selectedLog} 
                isOpen={!!selectedLog} 
                onClose={() => setSelectedLog(null)} 
            />
        </div>
    );
}
