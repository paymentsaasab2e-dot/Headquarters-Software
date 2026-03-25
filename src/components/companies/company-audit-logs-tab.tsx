import { Shield, Clock, PlusCircle, AlertCircle, RefreshCw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { DataTable } from "@/components/shared/data-table/data-table";
import { DataTableColumnHeader } from "@/components/shared/data-table/data-table-column-header";
import { Badge } from "@/components/ui/badge";
import { ColumnDef } from "@tanstack/react-table";

interface AuditLog {
    id: string;
    timestamp: string;
    user: string;
    action: string;
    module: string;
    ipAddress: string;
}

const mockAuditLogs: AuditLog[] = [
    { id: "log-1", timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(), user: "Sarah Admin", action: "User Invited", module: "Employee Management", ipAddress: "192.168.1.42" },
    { id: "log-2", timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), user: "System", action: "Subscription Renewed", module: "Billing", ipAddress: "Internal" },
    { id: "log-3", timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), user: "John Doe", action: "Job Posting Published", module: "Recruitment", ipAddress: "10.0.0.115" },
    { id: "log-4", timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(), user: "Sarah Admin", action: "Module Enabled: LMS", module: "System", ipAddress: "192.168.1.42" },
    { id: "log-5", timestamp: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(), user: "Mike Smith", action: "Payroll Run Approved", module: "Payroll", ipAddress: "172.16.254.1" },
    { id: "log-6", timestamp: new Date(Date.now() - 1000 * 60 * 60 * 73).toISOString(), user: "Mike Smith", action: "Failed Login Attempt", module: "Authentication", ipAddress: "185.15.22.4" },
];

export function CompanyAuditLogsTab() {
    const columns: ColumnDef<AuditLog>[] = [
        {
            accessorKey: "timestamp",
            header: ({ column }) => <DataTableColumnHeader column={column} title="Timestamp" />,
            cell: ({ row }) => {
                const dateStr = row.getValue("timestamp") as string;
                const date = new Date(dateStr);
                return (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        <span>{date.toLocaleDateString()} {date.toLocaleTimeString()}</span>
                    </div>
                );
            },
        },
        {
            accessorKey: "action",
            header: ({ column }) => <DataTableColumnHeader column={column} title="Action" />,
            cell: ({ row }) => {
                const action = row.getValue("action") as string;
                let icon = <RefreshCw className="h-3 w-3" />;
                if (action.includes("Invited") || action.includes("Enabled") || action.includes("Published")) icon = <PlusCircle className="h-3 w-3" />;
                if (action.includes("Failed")) icon = <AlertCircle className="h-3 w-3 text-destructive" />;

                return (
                    <div className="flex items-center gap-2 font-medium text-sm">
                        {icon}
                        <span className={action.includes("Failed") ? "text-destructive" : ""}>{action}</span>
                    </div>
                )
            },
        },
        {
            accessorKey: "user",
            header: ({ column }) => <DataTableColumnHeader column={column} title="User" />,
            cell: ({ row }) => <span className="text-sm">{row.getValue("user")}</span>,
        },
        {
            accessorKey: "module",
            header: ({ column }) => <DataTableColumnHeader column={column} title="Module" />,
            cell: ({ row }) => {
                const module = row.getValue("module") as string;
                return <Badge variant="outline" className="text-[10px] font-normal">{module}</Badge>
            },
            filterFn: (row, id, value) => value.includes(row.getValue(id)),
        },
        {
            accessorKey: "ipAddress",
            header: ({ column }) => <DataTableColumnHeader column={column} title="IP Address" />,
            cell: ({ row }) => <span className="text-xs text-muted-foreground font-mono">{row.getValue("ipAddress")}</span>,
        },
    ];

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center gap-2">
                    <Shield className="h-5 w-5 text-muted-foreground" />
                    <div>
                        <CardTitle className="text-lg">Security & Audit Logs</CardTitle>
                        <CardDescription>
                            Track critical administrative actions within the tenant workspace.
                        </CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <DataTable
                    columns={columns}
                    data={mockAuditLogs}
                    searchPlaceholder="Search events..."
                />
            </CardContent>
        </Card>
    );
}
