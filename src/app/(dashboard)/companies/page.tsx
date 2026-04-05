"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { PlusCircle, Building2, AlertTriangle, Download } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { DataTable } from "@/components/shared/data-table/data-table";
import { Button } from "@/components/ui/button";

import { Company, SubscriptionStatus } from "@/lib/types/company";

import { getColumns } from "@/components/companies/table/columns";
import { CompanyTableActions } from "@/components/companies/table/company-row-actions";
import { CompanyTabs } from "@/components/companies/components/company-tabs";
import { CompanyFilters, CompanyFiltersState } from "@/components/companies/components/company-filters";
import { CreateCompanyModal } from "@/components/companies/modals/create-company-modal";
import { SuspendCompanyModal } from "@/components/companies/modals/suspend-company-modal";
import { EditCompanyModal } from "@/components/companies/modals/edit-company-modal";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { toast } from "sonner";
import { Table } from "@tanstack/react-table";
import { TableSection } from "@/components/shared/data-table/table-section";
import { downloadCsvFile } from "@/lib/file-download";
import { useControlRoomStore } from "@/lib/control-room-store";

export default function CompaniesPage() {
    const router = useRouter();
    const { state, addCompany, deleteCompany: removeCompany, updateCompany } = useControlRoomStore();
    const [isCreateModalOpen, setCreateModalOpen] = useState(false);
    const companies = state.companies;
    
    // Filter State
    const [activeTab, setActiveTab] = useState<SubscriptionStatus | "ALL">("ALL");
    const [filters, setFilters] = useState<CompanyFiltersState>({
        industry: "all", country: "all", plan: "all", module: "all"
    });

    // Action State
    const [suspendCompany, setSuspendCompany] = useState<Company | null>(null);
    const [editCompany, setEditCompany] = useState<Company | null>(null);
    const [deleteCompany, setDeleteCompany] = useState<Company | null>(null);

    // Dynamic Options from Data
    const industries = useMemo(() => Array.from(new Set(companies.map(c => c.industry))).sort(), [companies]);
    const countries = useMemo(() => Array.from(new Set(companies.map(c => c.country))).sort(), [companies]);
    const plans = useMemo(() => Array.from(new Set(companies.map(c => c.plan))).sort(), [companies]);
    const modules = useMemo(() => Array.from(new Set(companies.flatMap(c => c.activeModules))).sort(), [companies]);

    const filteredCompanies = useMemo(() => {
        return companies.filter(c => {
            if (activeTab !== "ALL" && c.subscriptionStatus !== activeTab) return false;
            
            if (filters.industry !== "all" && c.industry !== filters.industry) return false;
            if (filters.country !== "all" && c.country !== filters.country) return false;
            if (filters.plan !== "all" && c.plan !== filters.plan) return false;
            if (filters.module !== "all" && !c.activeModules.includes(filters.module)) return false;
            
            return true;
        });
    }, [companies, activeTab, filters]);

    // Compute KPIs against current entire dataset to show total ecosystem health
    const kpis = {
        total: companies.length,
        active: companies.filter(c => c.subscriptionStatus === "ACTIVE").length,
        trial: companies.filter(c => c.subscriptionStatus === "TRIAL").length,
        suspended: companies.filter(c => c.subscriptionStatus === "SUSPENDED" || c.subscriptionStatus === "PAST_DUE").length,
        renewalsThisMonth: companies.filter((c) => {
            const renewal = new Date(c.renewalDate);
            const today = new Date();
            return renewal.getMonth() === today.getMonth() && renewal.getFullYear() === today.getFullYear();
        }).length
    };

    const tabCounts: Record<SubscriptionStatus | "ALL", number> = useMemo(() => {
        // Base filter without Tab restriction
        const baseFiltered = companies.filter(c => {
            if (filters.industry !== "all" && c.industry !== filters.industry) return false;
            if (filters.country !== "all" && c.country !== filters.country) return false;
            if (filters.plan !== "all" && c.plan !== filters.plan) return false;
            if (filters.module !== "all" && !c.activeModules.includes(filters.module)) return false;
            return true;
        });
        
        return {
            ALL: baseFiltered.length,
            ACTIVE: baseFiltered.filter(c => c.subscriptionStatus === "ACTIVE").length,
            TRIAL: baseFiltered.filter(c => c.subscriptionStatus === "TRIAL").length,
            SUSPENDED: baseFiltered.filter(c => c.subscriptionStatus === "SUSPENDED").length,
            PAST_DUE: baseFiltered.filter(c => c.subscriptionStatus === "PAST_DUE").length,
            CANCELLED: baseFiltered.filter(c => c.subscriptionStatus === "CANCELLED").length,
        };
    }, [companies, filters]);

    const actions: CompanyTableActions = useMemo(() => ({
        onView: (c) => router.push(`/companies/${c.id}`),
        onEdit: (c) => setEditCompany(c),
        onManageModules: (c) => router.push(`/companies/${c.id}?tab=modules`),
        onViewSubscription: (c) => router.push(`/companies/${c.id}?tab=subscription`),
        onSuspend: (c) => setSuspendCompany(c),
        onReactivate: (c) => {
            updateCompany(c.id, { subscriptionStatus: "ACTIVE" });
            toast.success("Company Reactivated", { description: `${c.companyName} has been restored to Active status.` });
        },
        onDelete: (c) => setDeleteCompany(c)
    }), [router]);

    const columns = useMemo(() => getColumns(actions), [actions]);

    const renderToolbarActions = (table: Table<Company>) => {
        const selectedRows = table.getFilteredSelectedRowModel().rows;
        if (selectedRows.length === 0) return null;

        const handleBulkReactivate = () => {
            const ids = selectedRows.map(r => r.original.id);
            ids.forEach((id) => updateCompany(id, { subscriptionStatus: "ACTIVE" }));
            toast.success(`Reactivated ${ids.length} companies.`);
            table.toggleAllRowsSelected(false);
        };

        const handleBulkSuspend = () => {
            const ids = selectedRows.map(r => r.original.id);
            ids.forEach((id) => updateCompany(id, { subscriptionStatus: "SUSPENDED" }));
            toast.success(`Suspended ${ids.length} companies.`);
            table.toggleAllRowsSelected(false);
        };

        const handleBulkExport = () => {
            downloadCsvFile(
                `companies-export-${new Date().toISOString().slice(0, 10)}.csv`,
                [
                    "Company Name",
                    "Workspace",
                    "Industry",
                    "Country",
                    "Plan",
                    "Status",
                    "Users",
                    "Renewal Date",
                ],
                selectedRows.map((row) => [
                    row.original.companyName,
                    `${row.original.workspace}.saasa.app`,
                    row.original.industry,
                    row.original.country,
                    row.original.plan,
                    row.original.subscriptionStatus,
                    row.original.usersCount,
                    row.original.renewalDate,
                ])
            );
            toast.success("Company export downloaded", {
                description: `${selectedRows.length} tenant records were exported to CSV.`,
            });
            table.toggleAllRowsSelected(false);
        };

        return (
            <div className="flex items-center gap-2 ml-4 animate-in fade-in zoom-in-95 duration-200">
                <span className="text-sm text-muted-foreground mr-2">{selectedRows.length} selected</span>
                <Button variant="outline" size="sm" className="h-8 border-emerald-200 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-900/50 dark:text-emerald-400 dark:hover:bg-emerald-950/50" onClick={handleBulkReactivate}>
                    Activate
                </Button>
                <Button variant="outline" size="sm" className="h-8 border-destructive/30 text-destructive hover:bg-destructive/10" onClick={handleBulkSuspend}>
                    Suspend
                </Button>
                <Button variant="outline" size="sm" className="h-8" onClick={handleBulkExport}>
                    <Download className="h-4 w-4 mr-2" />
                    Export
                </Button>
            </div>
        );
    };

    return (
        <div className="space-y-6 flex flex-col h-full">
            <PageHeader
                title="Companies"
                description="Manage active workspaces, monitor subscription health, and control module access across SaaS tenants."
                action={
                    <Button onClick={() => setCreateModalOpen(true)}>
                        <PlusCircle className="h-4 w-4 mr-2" />
                        Create Tenant
                    </Button>
                }
            />

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5 mb-2">
                <StatCard title="Total Tenants" value={kpis.total} icon={<Building2 className="h-4 w-4" />} />
                <StatCard title="Active Accounts" value={kpis.active} trend={{ value: 5, isPositive: true }} />
                <StatCard title="Trial Accounts" value={kpis.trial} />
                <StatCard title="Suspended / Past Due" value={kpis.suspended} icon={<AlertTriangle className="h-4 w-4" />} trend={kpis.suspended > 0 ? { value: 2, isPositive: false } : undefined} />
                <StatCard title="Renewals This Month" value={kpis.renewalsThisMonth} />
            </div>

            <CompanyTabs 
                activeTab={activeTab} 
                onTabChange={setActiveTab} 
                counts={tabCounts} 
            />

            <TableSection>
                <DataTable
                    columns={columns}
                    data={filteredCompanies}
                    searchPlaceholder="Search company, workspace..."
                    toolbarActions={renderToolbarActions}
                    advancedFilters={
                        <CompanyFilters 
                            filters={filters} 
                            setFilters={setFilters} 
                            industries={industries} 
                            countries={countries} 
                            plans={plans} 
                            modules={modules} 
                        />
                    }
                    activeFilterCount={Object.entries(filters).filter(([k, v]) => v !== "" && v !== "all").length}
                    onResetFilters={() => setFilters({ industry: "all", country: "all", plan: "all", module: "all" })}
                    emptyTitle="No tenant workspaces yet"
                    emptyDescription="Create the first company workspace to start managing subscriptions and modules."
                    noResultsTitle="No companies match these filters"
                    noResultsDescription="Try clearing filters or searching for a different workspace, industry, or plan."
                />
            </TableSection>

            <CreateCompanyModal 
                isOpen={isCreateModalOpen} 
                onClose={() => setCreateModalOpen(false)} 
                onSuccess={(company) =>
                    addCompany(company, {
                        createWorkspaceSeed: true,
                        createCommercialState: true,
                        planName: company.plan,
                        subscriptionStatus: company.subscriptionStatus,
                    })
                }
            />

            <SuspendCompanyModal 
                isOpen={suspendCompany !== null} 
                onClose={() => setSuspendCompany(null)} 
                company={suspendCompany} 
                onSuspend={(id, reason, notes) => {
                    updateCompany(id, { subscriptionStatus: "SUSPENDED" });
                    toast.success("Tenant Suspended", { description: `Reason logged: ${reason}` });
                    setSuspendCompany(null);
                }} 
            />

            <EditCompanyModal
                open={editCompany !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setEditCompany(null);
                    }
                }}
                company={editCompany}
                onSave={(company) => {
                    updateCompany(company.id, company);
                    toast.success("Company updated", {
                        description: `${company.companyName} has been updated in the frontend workspace registry.`,
                    });
                    setEditCompany(null);
                }}
            />

            <ConfirmDialog
                open={deleteCompany !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setDeleteCompany(null);
                    }
                }}
                title="Delete company workspace?"
                description={
                    deleteCompany
                        ? `This removes ${deleteCompany.companyName} from the frontend registry and clears it from the current tenant list.`
                        : ""
                }
                confirmLabel="Delete Company"
                confirmVariant="destructive"
                onConfirm={() => {
                    if (!deleteCompany) return;
                    removeCompany(deleteCompany.id);
                    toast.success("Company Deleted", {
                        description: `${deleteCompany.companyName} has been removed from the current frontend dataset.`,
                    });
                    setDeleteCompany(null);
                }}
            />
        </div>
    );
}
