"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { DataTable } from "@/components/shared/data-table/data-table";
import { TableSection } from "@/components/shared/data-table/table-section";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Package, PackageCheck, PackagePlus, Crown, PlusCircle, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

import { PlatformModule, ModuleStatus } from "@/lib/types/module";
import { getModuleColumns } from "@/components/platform/modules/table/columns";
import { CreateModuleModal } from "@/components/platform/modules/modals/create-module-modal";
import { EditModuleModal } from "@/components/platform/modules/modals/edit-module-modal";
import { useControlRoomStore } from "@/lib/control-room-store";

export default function ModulesPage() {
    const router = useRouter();
    const { addModule, state, updateModule } = useControlRoomStore();
    
    // Modals
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editTarget, setEditTarget] = useState<PlatformModule | null>(null);
    const modules = state.modules;

    // Filters
    const [pricingFilter, setPricingFilter] = useState("ALL");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [defaultFilter, setDefaultFilter] = useState("ALL");
    const [categoryFilter, setCategoryFilter] = useState("ALL");

    const categories = Array.from(new Set(modules.map(m => m.category))).filter(Boolean);

    const filteredModules = useMemo(() => {
        return modules.filter(m => {
            const matchesPricing = pricingFilter === "ALL" || m.pricingType === pricingFilter;
            const matchesStatus = statusFilter === "ALL" || m.status === statusFilter;
            const matchesCategory = categoryFilter === "ALL" || m.category === categoryFilter;
            const matchesDefault = defaultFilter === "ALL" || 
                (defaultFilter === "YES" && m.defaultEnabled) || 
                (defaultFilter === "NO" && !m.defaultEnabled);

            return matchesPricing && matchesStatus && matchesCategory && matchesDefault;
        });
    }, [modules, pricingFilter, statusFilter, categoryFilter, defaultFilter]);

    // KPI Logic based on entire list to provide total perspective
    const kpis = {
        total: modules.filter(m => m.status !== "DEPRECATED").length,
        active: modules.filter(m => m.status === 'ACTIVE').length,
        addOn: modules.filter(m => m.pricingType === 'ADDON' && m.status !== "DEPRECATED").length,
        enterprise: modules.filter(m => m.pricingType === 'ENTERPRISE' && m.status !== "DEPRECATED").length,
    };

    const activeFilterCount = (pricingFilter !== "ALL" ? 1 : 0) + 
                              (statusFilter !== "ALL" ? 1 : 0) + 
                              (categoryFilter !== "ALL" ? 1 : 0) + 
                              (defaultFilter !== "ALL" ? 1 : 0);

    const resetFilters = () => {
        setPricingFilter("ALL"); setStatusFilter("ALL"); setCategoryFilter("ALL"); setDefaultFilter("ALL");
    };

    // Actions
    const handleToggleStatus = (m: PlatformModule) => {
        const newStatus: ModuleStatus = m.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
        updateModule(m.id, { ...m, status: newStatus });
        
        if (newStatus === "INACTIVE") {
            toast.warning(`Module ${m.code} disabled`, { description: "It can no longer be assigned to new companies." });
        } else {
            toast.success(`Module ${m.code} enabled`, { description: "Available for assignment." });
        }
    };

    const handleDelete = (m: PlatformModule) => {
        if (m.pricingType === "CORE") {
            toast.error("Cannot delete a CORE module", { description: "Core modules are strictly tied to baseline plans." });
            return;
        }
        // Soft archive
        updateModule(m.id, { ...m, status: "DEPRECATED" });
        toast.info(`Module ${m.code} archived.`, { description: "Marked as deprecated and removed from general lists." });
    };

    const columns = getModuleColumns({
        onView: (m) => router.push(`/platform/modules/${m.id}`),
        onEdit: (m) => setEditTarget(m),
        onToggleStatus: handleToggleStatus,
        onViewCompanies: (m) => router.push(`/platform/modules/${m.id}`), // detail page holds companies
        onDelete: handleDelete,
    });

    return (
        <div className="space-y-6">
            <PageHeader
                title="Platform Modules"
                description="Manage all SaaS platform system features, add-ons, and pricing logic."
                action={
                    <Button onClick={() => setIsCreateOpen(true)}>
                        <PlusCircle className="h-4 w-4 mr-2" />
                        Create Module
                    </Button>
                }
            />
            
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatCard title="Total Valid Modules" value={kpis.total} icon={<Package className="h-4 w-4" />} />
                <StatCard title="Active Modules" value={kpis.active} icon={<PackageCheck className="h-4 w-4 text-emerald-500" />} />
                <StatCard title="Add-on Options" value={kpis.addOn} icon={<PackagePlus className="h-4 w-4 text-blue-500" />} />
                <StatCard title="Enterprise Tiers" value={kpis.enterprise} icon={<Crown className="h-4 w-4 text-amber-500" />} />
            </div>

            <TableSection>
                <DataTable
                    columns={columns}
                    data={filteredModules}
                    searchPlaceholder="Search modules by name, code or category..."
                    emptyTitle="No modules configured"
                    emptyDescription="Platform modules, add-ons, and enterprise capabilities will appear here."
                    noResultsTitle="No matching modules"
                    noResultsDescription="Try clearing one of the filters to see more modules."
                    activeFilterCount={activeFilterCount}
                    onResetFilters={resetFilters}
                    advancedFilters={
                        <div className="space-y-4 pt-2">
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-muted-foreground">Status</label>
                                <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v || "ALL")}>
                                    <SelectTrigger><SelectValue placeholder="All Statuses" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="ALL">All Statuses</SelectItem>
                                        <SelectItem value="ACTIVE">Active</SelectItem>
                                        <SelectItem value="INACTIVE">Inactive</SelectItem>
                                        <SelectItem value="DEPRECATED">Deprecated</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-muted-foreground">Pricing Tier</label>
                                <Select value={pricingFilter} onValueChange={(v) => setPricingFilter(v || "ALL")}>
                                    <SelectTrigger><SelectValue placeholder="All Types" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="ALL">All Types</SelectItem>
                                        <SelectItem value="CORE">Core Included</SelectItem>
                                        <SelectItem value="ADDON">Optional Add-ons</SelectItem>
                                        <SelectItem value="ENTERPRISE">Enterprise Exclusives</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-muted-foreground">Category</label>
                                <Select value={categoryFilter} onValueChange={(v) => setCategoryFilter(v || "ALL")}>
                                    <SelectTrigger><SelectValue placeholder="All Categories" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="ALL">All Categories</SelectItem>
                                        {categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-muted-foreground">Default Enabled</label>
                                <Select value={defaultFilter} onValueChange={(v) => setDefaultFilter(v || "ALL")}>
                                    <SelectTrigger><SelectValue placeholder="Show All" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="ALL">Show All</SelectItem>
                                        <SelectItem value="YES">Yes</SelectItem>
                                        <SelectItem value="NO">No</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    }
                />
            </TableSection>

            <CreateModuleModal
                isOpen={isCreateOpen}
                onClose={() => setIsCreateOpen(false)}
                onSuccess={(m) => addModule(m)}
            />
            
            <EditModuleModal
                isOpen={!!editTarget}
                onClose={() => setEditTarget(null)}
                module={editTarget}
                onSuccess={(m) => {
                    updateModule(m.id, m);
                    setEditTarget(null);
                }}
            />
        </div>
    );
}

const Blocks = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <rect width="7" height="7" x="14" y="3" rx="1" />
        <path d="M10 21V8a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5a1 1 0 0 0-1-1H3" />
    </svg>
);
