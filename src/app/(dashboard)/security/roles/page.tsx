"use client";

import { useState, useMemo } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { rolesData } from "@/lib/mock/roles-data";
import { Role } from "@/lib/types/role";
import { Shield, ShieldCheck, ShieldPlus, ShieldX, Plus } from "lucide-react";
import { DataTable } from "@/components/shared/data-table/data-table";
import { TableSection } from "@/components/shared/data-table/table-section";
import { getRoleColumns } from "@/app/(dashboard)/security/roles/_components/columns";
import { CreateRoleModal } from "@/components/security/roles/modals/create-role-modal";
import { EditRoleModal } from "@/components/security/roles/modals/edit-role-modal";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

export default function RolesPage() {
    const [roles, setRoles] = useState<Role[]>(rolesData);
    
    // Modal States
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editTarget, setEditTarget] = useState<Role | null>(null);

    // Filter States
    const [fScope, setFScope] = useState("ALL");
    const [fStatus, setFStatus] = useState("ALL");
    const [fType, setFType] = useState("ALL");
    
    const activeFiltersCount = (fScope !== "ALL" ? 1 : 0) + (fStatus !== "ALL" ? 1 : 0) + (fType !== "ALL" ? 1 : 0);

    const resetFilters = () => {
        setFScope("ALL");
        setFStatus("ALL");
        setFType("ALL");
    };

    // Derived Logic
    const filteredRoles = useMemo(() => {
        return roles.filter(r => {
            const mScope = fScope === "ALL" || r.scope === fScope;
            const mStatus = fStatus === "ALL" || r.status === fStatus;
            
            let mType = true;
            if (fType === "SYSTEM") mType = r.isSystem === true;
            if (fType === "CUSTOM") mType = r.isSystem === false;

            return mScope && mStatus && mType;
        });
    }, [roles, fScope, fStatus, fType]);

    const kpis = {
        total: roles.length,
        active: roles.filter(r => r.status === 'ACTIVE').length,
        system: roles.filter(r => r.isSystem).length,
        custom: roles.filter(r => !r.isSystem).length,
    };

    // Handlers
    const handleCreateRole = (newRolePart: Partial<Role>) => {
        // Mock generation ID
        const fullRole: Role = {
             ...newRolePart as Role,
             id: Math.random().toString(36).substr(2, 9)
        };
        setRoles([fullRole, ...roles]);
    };

    const handleEditRole = (updatedRole: Role) => {
        setRoles(roles.map(r => r.id === updatedRole.id ? updatedRole : r));
    };

    const handleDeleteRole = (role: Role) => {
        if (role.isSystem) return toast.error("System roles cannot be deleted.");
        if (role.usersCount > 0) return toast.error("Role contains active mappings. Cannot delete.");
        
        setRoles(roles.filter(r => r.id !== role.id));
        toast.info(`Custom Role ${role.name} archived.`);
    };

    const columns = getRoleColumns(
        (r) => setEditTarget(r),
        (r) => handleDeleteRole(r)
    );

    return (
        <div className="space-y-6 animate-in fade-in">
            <PageHeader
                title="Roles & Permissions Control Matrix"
                description="Secure upstream multi-tenant system operations via fine-grained attribute RBAC limits."
                action={
                    <Button onClick={() => setIsCreateOpen(true)}>
                        <Plus className="h-4 w-4 mr-2" /> Provision Role
                    </Button>
                }
            />
            
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatCard title="Total Roles" value={kpis.total} icon={<Shield className="h-4 w-4 text-slate-500" />} />
                <StatCard title="Active Assignments" value={kpis.active} icon={<ShieldCheck className="h-4 w-4 text-emerald-500" />} />
                <StatCard title="System Cores" value={kpis.system} icon={<ShieldPlus className="h-4 w-4 text-blue-500" />} />
                <StatCard title="Custom Variants" value={kpis.custom} icon={<ShieldX className="h-4 w-4 text-amber-500" />} />
            </div>

            <TableSection>
                <DataTable 
                    columns={columns} 
                    data={filteredRoles} 
                    searchPlaceholder="Search role identifier..."
                    activeFilterCount={activeFiltersCount}
                    onResetFilters={resetFilters}
                    advancedFilters={
                        <div className="space-y-4 pt-2">
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-muted-foreground">Scope Boundary</label>
                                <Select value={fScope} onValueChange={(v) => setFScope(v || "ALL")}>
                                    <SelectTrigger><SelectValue placeholder="Any Boundary" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="ALL">Any Boundary</SelectItem>
                                        <SelectItem value="GLOBAL">Global Access</SelectItem>
                                        <SelectItem value="COMPANY">Company Access</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-muted-foreground">Generation Type</label>
                                <Select value={fType} onValueChange={(v) => setFType(v || "ALL")}>
                                    <SelectTrigger><SelectValue placeholder="Both" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="ALL">Both</SelectItem>
                                        <SelectItem value="SYSTEM">SAASA System Core</SelectItem>
                                        <SelectItem value="CUSTOM">Custom Organization</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-muted-foreground">Status</label>
                                <Select value={fStatus} onValueChange={(v) => setFStatus(v || "ALL")}>
                                    <SelectTrigger><SelectValue placeholder="All States" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="ALL">All States</SelectItem>
                                        <SelectItem value="ACTIVE">Active Deployment</SelectItem>
                                        <SelectItem value="INACTIVE">Archived / Inactive</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    }
                />
            </TableSection>

            <CreateRoleModal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} onSave={handleCreateRole} />
            <EditRoleModal role={editTarget} isOpen={!!editTarget} onClose={() => setEditTarget(null)} onSave={handleEditRole} />
        </div>
    );
}
