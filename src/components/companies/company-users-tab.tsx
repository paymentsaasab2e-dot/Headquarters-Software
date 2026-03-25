import { Users, Shield, Plus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { DataTable } from "@/components/shared/data-table/data-table";
import { DataTableColumnHeader } from "@/components/shared/data-table/data-table-column-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ColumnDef } from "@tanstack/react-table";

// Mock user type for this specific view
interface CompanyUser {
    id: string;
    name: string;
    email: string;
    role: "OWNER" | "ADMIN" | "USER" | "VIEWER";
    status: "ACTIVE" | "INVITED" | "SUSPENDED";
    lastLogin: string;
}

// Generate some mock users based on company name
const generateMockUsers = (companyName: string): CompanyUser[] => {
    const domain = companyName.toLowerCase().replace(/[^a-z0-9]/g, '') + '.com';
    return [
        { id: "u-1", name: "Sarah Admin", email: `sarah@${domain}`, role: "OWNER", status: "ACTIVE", lastLogin: "2024-03-10T09:00:00Z" },
        { id: "u-2", name: "John Doe", email: `john@${domain}`, role: "ADMIN", status: "ACTIVE", lastLogin: "2024-03-09T14:30:00Z" },
        { id: "u-3", name: "Mike Smith", email: `mike@${domain}`, role: "USER", status: "ACTIVE", lastLogin: "2024-03-08T11:15:00Z" },
        { id: "u-4", name: "Emily Chen", email: `emily@${domain}`, role: "USER", status: "INVITED", lastLogin: "" },
        { id: "u-5", name: "Alex Jones", email: `alex@${domain}`, role: "VIEWER", status: "SUSPENDED", lastLogin: "2024-01-15T08:45:00Z" },
    ];
};

interface CompanyUsersTabProps {
    companyId: string;
    companyName: string;
}

export function CompanyUsersTab({ companyId, companyName }: CompanyUsersTabProps) {
    const users = generateMockUsers(companyName);

    const columns: ColumnDef<CompanyUser>[] = [
        {
            accessorKey: "name",
            header: ({ column }) => <DataTableColumnHeader column={column} title="User" />,
            cell: ({ row }) => (
                <div className="flex flex-col">
                    <span className="font-medium">{row.original.name}</span>
                    <span className="text-xs text-muted-foreground">{row.original.email}</span>
                </div>
            ),
        },
        {
            accessorKey: "role",
            header: ({ column }) => <DataTableColumnHeader column={column} title="Role" />,
            cell: ({ row }) => {
                const role = row.getValue("role") as string;
                return (
                    <div className="flex items-center gap-2">
                        {role === "OWNER" || role === "ADMIN" ? (
                            <Shield className="h-3.5 w-3.5 text-primary" />
                        ) : null}
                        <span className="text-sm font-medium">{role}</span>
                    </div>
                );
            },
            filterFn: (row, id, value) => value.includes(row.getValue(id)),
        },
        {
            accessorKey: "status",
            header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
            cell: ({ row }) => {
                const status = row.getValue("status") as string;
                const variant = status === "ACTIVE" ? "default" : status === "INVITED" ? "secondary" : "destructive";
                return <Badge variant={variant}>{status}</Badge>;
            },
            filterFn: (row, id, value) => value.includes(row.getValue(id)),
        },
        {
            accessorKey: "lastLogin",
            header: ({ column }) => <DataTableColumnHeader column={column} title="Last Login" />,
            cell: ({ row }) => {
                const dateStr = row.getValue("lastLogin") as string;
                if (!dateStr) return <span className="text-muted-foreground italic text-sm">Never</span>;
                const date = new Date(dateStr);
                return <span className="text-sm">{date.toLocaleDateString()} {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>;
            },
        },
    ];

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                    <CardTitle className="text-lg flex items-center gap-2">
                        <Users className="h-5 w-5 text-muted-foreground" />
                        Workspace Users
                    </CardTitle>
                    <CardDescription>
                        Manage users with access to this tenant workspace.
                    </CardDescription>
                </div>
                <Button size="sm" className="gap-2">
                    <Plus className="h-4 w-4" />
                    Invite User
                </Button>
            </CardHeader>
            <CardContent>
                <DataTable
                    columns={columns}
                    data={users}
                    searchPlaceholder="Search users by name or email..."
                />
            </CardContent>
        </Card>
    );
}
