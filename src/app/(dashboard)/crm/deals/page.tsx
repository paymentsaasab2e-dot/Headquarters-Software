'use client'

import { useState, useMemo } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { dealsData } from "@/lib/mock/deals-data";
import { Deal, DealsFilterState } from "@/lib/types/deal";
import { DollarSign, TrendingUp, TrendingDown, Target, Briefcase, LayoutGrid, List } from "lucide-react";

import { PipelineBoard } from "@/components/crm/deals/pipeline/pipeline-board";
import { DataTable } from "@/components/shared/data-table/data-table";
import { TableSection } from "@/components/shared/data-table/table-section";
import { getColumns } from "@/components/crm/deals/table/columns";
import { DealsFilterBar } from "@/components/crm/deals/filters/deals-filter-bar";
import { DealsActiveFilters } from "@/components/crm/deals/filters/deals-active-filters";
import { Button } from "@/components/ui/button";

// Modals
import { CreateDealModal } from "@/components/crm/deals/modals/create-deal-modal";
import { EditDealModal } from "@/components/crm/deals/modals/edit-deal-modal";
import { ActivityModal } from "@/components/crm/deals/modals/activity-modal";
import { NoteModal } from "@/components/crm/deals/modals/note-modal";
import { MarkWonModal } from "@/components/crm/deals/modals/mark-won-modal";
import { MarkLostModal } from "@/components/crm/deals/modals/mark-lost-modal";
import { DealDetailDrawer } from "@/components/crm/deals/deal-detail-drawer";

const initialFilters: DealsFilterState = {
    search: "",
    stage: [],
    owner: "all",
    company: "",
    valueRange: { min: "", max: "" },
    priority: "all",
    status: "all",
    modules: [],
    closeDate: null,
    lastActivity: "",
    nextFollowUp: ""
};

export default function DealsPage() {
    const [view, setView] = useState("pipeline");
    const [deals, setDeals] = useState<Deal[]>(dealsData);
    
    // Filters Logic
    const [filters, setFilters] = useState<DealsFilterState>(initialFilters);

    const activeFilterCount = useMemo(() => {
        let count = 0;
        if (filters.search) count++;
        if (filters.stage.length > 0 && filters.stage[0] !== "all") count += filters.stage.length;
        if (filters.owner && filters.owner !== "all") count++;
        if (filters.company) count++;
        if (filters.valueRange.min || filters.valueRange.max) count++;
        if (filters.priority && filters.priority !== "all") count++;
        if (filters.status && filters.status !== "all") count++;
        if (filters.modules.length > 0) count += filters.modules.length;
        if (filters.closeDate?.from || filters.closeDate?.to) count++;
        if (filters.lastActivity) count++;
        if (filters.nextFollowUp) count++;
        return count;
    }, [filters]);

    const filteredDeals = useMemo(() => {
        return deals.filter(deal => {
            // Search
            if (filters.search) {
                const searchLower = filters.search.toLowerCase();
                if (!deal.dealName.toLowerCase().includes(searchLower) && 
                    !deal.companyName.toLowerCase().includes(searchLower)) {
                    return false;
                }
            }
            // Stage (Multi)
            if (filters.stage.length > 0 && filters.stage[0] !== "all" && !filters.stage.includes(deal.stage)) {
                return false;
            }
            // Owner
            if (filters.owner && filters.owner !== "all" && deal.owner !== filters.owner) {
                return false;
            }
            // Company
            if (filters.company && !deal.companyName.toLowerCase().includes(filters.company.toLowerCase())) {
                return false;
            }
            // Value
            if (filters.valueRange.min && deal.value < Number(filters.valueRange.min)) return false;
            if (filters.valueRange.max && deal.value > Number(filters.valueRange.max)) return false;
            // Priority
            if (filters.priority && filters.priority !== "all" && deal.priority !== filters.priority) return false;
            // Status (Open, Won, Lost)
            if (filters.status && filters.status !== "all") {
                if (filters.status === "Won" && deal.stage !== "CLOSED_WON") return false;
                if (filters.status === "Lost" && deal.stage !== "CLOSED_LOST") return false;
                if (filters.status === "Open" && (deal.stage === "CLOSED_WON" || deal.stage === "CLOSED_LOST")) return false;
            }
            // Modules
            if (filters.modules.length > 0) {
                if (!filters.modules.some(m => deal.modulesInterested?.includes(m))) return false;
            }
            // Close Date
            if (filters.closeDate?.from && new Date(deal.expectedCloseDate) < new Date(filters.closeDate.from)) return false;
            if (filters.closeDate?.to && new Date(deal.expectedCloseDate) > new Date(filters.closeDate.to)) return false;

            return true;
        });
    }, [deals, filters]);

    // Modal states
    const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);
    const [editDeal, setEditDeal] = useState<Deal | null>(null);
    const [activityDeal, setActivityDeal] = useState<Deal | null>(null);
    const [noteDeal, setNoteDeal] = useState<Deal | null>(null);
    const [wonDeal, setWonDeal] = useState<Deal | null>(null);
    const [lostDeal, setLostDeal] = useState<Deal | null>(null);

    const kpis = {
        totalDeals: filteredDeals.length,
        pipelineValue: filteredDeals.reduce((acc, deal) => acc + deal.value, 0),
        wonThisMonth: deals.filter(d => d.stage === 'CLOSED_WON').length, // Global metric (not filtered usually, but kept simple here)
        lostThisMonth: deals.filter(d => d.stage === 'CLOSED_LOST').length,
        averageDealSize: filteredDeals.length > 0 ? filteredDeals.reduce((acc, deal) => acc + deal.value, 0) / filteredDeals.length : 0,
    };

    // Actions
    const handleUpdateDeal = (updated: Deal) => {
        setDeals(prev => prev.map(d => d.id === updated.id ? updated : d));
    };

    const handleDeleteDeal = (deal: Deal) => {
        setDeals(prev => prev.filter(d => d.id !== deal.id));
        toast.error("Deal deleted", { description: `${deal.dealName} has been permanently removed.` });
    };

    const handleCreateDeal = (newDeal: Deal) => {
        setDeals(prev => [...prev, newDeal]);
    };

    const actions = {
        onViewDeal: setSelectedDeal,
        onEdit: setEditDeal,
        onSchedule: setActivityDeal,
        onNote: setNoteDeal,
        onWon: setWonDeal,
        onLost: setLostDeal,
        onDelete: handleDeleteDeal,
    };

    return (
        <div className="space-y-6">
            <PageHeader
                title="Deals Pipeline"
                description="Manage and track your sales deals."
                action={
                    <div className="flex gap-2">
                        <Button variant={view === "pipeline" ? "default" : "outline"} onClick={() => setView("pipeline")}>
                            <LayoutGrid className="h-4 w-4 mr-2" />
                            Pipeline
                        </Button>
                        <Button variant={view === "table" ? "default" : "outline"} onClick={() => setView("table")}>
                            <List className="h-4 w-4 mr-2" />
                            Table
                        </Button>
                        <CreateDealModal onSuccess={handleCreateDeal} />
                    </div>
                }
            />
            
            {/* KPI Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5 border-b pb-6">
                <StatCard title="Total Deals" value={kpis.totalDeals} icon={<Briefcase className="h-4 w-4" />} />
                <StatCard title="Pipeline Value" value={`$${(kpis.pipelineValue / 1000).toFixed(1)}k`} icon={<DollarSign className="h-4 w-4" />} />
                <StatCard title="Won" value={kpis.wonThisMonth} icon={<TrendingUp className="h-4 w-4" />} />
                <StatCard title="Lost" value={kpis.lostThisMonth} icon={<TrendingDown className="h-4 w-4" />} />
                <StatCard title="Avg Deal Size" value={`$${(kpis.averageDealSize / 1000).toFixed(1)}k`} icon={<Target className="h-4 w-4" />} />
            </div>

            {/* Structured Advanced Filter System */}
            <div>
                <DealsFilterBar 
                    filters={filters} 
                    setFilters={setFilters} 
                    onReset={() => setFilters(initialFilters)} 
                    activeCount={activeFilterCount} 
                />
                <DealsActiveFilters 
                    filters={filters} 
                    setFilters={setFilters} 
                    onClearAll={() => setFilters(initialFilters)} 
                />
            </div>

            {/* Pipeline / Table Views */}
            {view === "pipeline" ? (
                <PipelineBoard deals={filteredDeals} setDeals={setDeals} {...actions} />
            ) : (
                <TableSection>
                    <DataTable columns={getColumns(actions)} data={filteredDeals} searchPlaceholder="Search deals..." />
                </TableSection>
            )}
            
            {/* Modals Suite */}
            <DealDetailDrawer 
                deal={selectedDeal} 
                isOpen={!!selectedDeal} 
                onClose={() => setSelectedDeal(null)} 
                {...actions}
            />
            
            <EditDealModal 
                deal={editDeal} 
                open={!!editDeal} 
                onOpenChange={(v) => !v && setEditDeal(null)} 
                onSuccess={handleUpdateDeal} 
            />
            
            <ActivityModal 
                deal={activityDeal} 
                open={!!activityDeal} 
                onOpenChange={(v) => !v && setActivityDeal(null)} 
            />
            
            <NoteModal 
                deal={noteDeal} 
                open={!!noteDeal} 
                onOpenChange={(v) => !v && setNoteDeal(null)} 
            />
            
            <MarkWonModal 
                deal={wonDeal} 
                open={!!wonDeal} 
                onOpenChange={(v) => !v && setWonDeal(null)} 
                onSuccess={handleUpdateDeal}
            />
            
            <MarkLostModal 
                deal={lostDeal} 
                open={!!lostDeal} 
                onOpenChange={(v) => !v && setLostDeal(null)} 
                onSuccess={handleUpdateDeal}
            />
        </div>
    );
}
