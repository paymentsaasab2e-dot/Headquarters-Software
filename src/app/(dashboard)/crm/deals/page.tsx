'use client'

import { useCallback, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import {
  Briefcase,
  DollarSign,
  LayoutGrid,
  List,
  Target,
  TrendingDown,
  TrendingUp,
} from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { DataTable } from "@/components/shared/data-table/data-table";
import { TableSection } from "@/components/shared/data-table/table-section";
import { Button } from "@/components/ui/button";
import { CreateDealModal } from "@/components/crm/deals/modals/create-deal-modal";
import { EditDealModal } from "@/components/crm/deals/modals/edit-deal-modal";
import { ActivityModal } from "@/components/crm/deals/modals/activity-modal";
import { NoteModal } from "@/components/crm/deals/modals/note-modal";
import { MarkWonModal } from "@/components/crm/deals/modals/mark-won-modal";
import { MarkLostModal } from "@/components/crm/deals/modals/mark-lost-modal";
import { DealDetailDrawer } from "@/components/crm/deals/deal-detail-drawer";
import { DealsActiveFilters } from "@/components/crm/deals/filters/deals-active-filters";
import { DealsFilterBar } from "@/components/crm/deals/filters/deals-filter-bar";
import { PipelineBoard } from "@/components/crm/deals/pipeline/pipeline-board";
import { getColumns } from "@/components/crm/deals/table/columns";
import { useControlRoomStore } from "@/lib/control-room-store";
import { Deal, DealsFilterState } from "@/lib/types/deal";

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
  nextFollowUp: "",
};

export default function DealsPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const {
    addDeal,
    addDealActivity,
    addDealNote,
    deleteDeal,
    markDealWon,
    replaceDeals,
    state,
    updateDeal,
  } = useControlRoomStore();
  const deals = state.deals;
  const selectedDealId = searchParams.get("deal");

  const [view, setView] = useState("pipeline");
  const [filters, setFilters] = useState<DealsFilterState>(initialFilters);
  const [editDeal, setEditDeal] = useState<Deal | null>(null);
  const [activityDeal, setActivityDeal] = useState<Deal | null>(null);
  const [noteDeal, setNoteDeal] = useState<Deal | null>(null);
  const [wonDeal, setWonDeal] = useState<Deal | null>(null);
  const [lostDeal, setLostDeal] = useState<Deal | null>(null);

  const selectedDeal = useMemo(
    () => deals.find((deal) => deal.id === selectedDealId) ?? null,
    [deals, selectedDealId]
  );

  const updateDealSearchParam = useCallback(
    (dealId?: string | null) => {
      const params = new URLSearchParams(searchParams.toString());
      if (dealId) {
        params.set("deal", dealId);
      } else {
        params.delete("deal");
      }

      const nextQuery = params.toString();
      router.replace(nextQuery ? `${pathname}?${nextQuery}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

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
    return deals.filter((deal) => {
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        if (
          !deal.dealName.toLowerCase().includes(searchLower) &&
          !deal.companyName.toLowerCase().includes(searchLower)
        ) {
          return false;
        }
      }
      if (
        filters.stage.length > 0 &&
        filters.stage[0] !== "all" &&
        !filters.stage.includes(deal.stage)
      ) {
        return false;
      }
      if (filters.owner && filters.owner !== "all" && deal.owner !== filters.owner) {
        return false;
      }
      if (
        filters.company &&
        !deal.companyName.toLowerCase().includes(filters.company.toLowerCase())
      ) {
        return false;
      }
      if (filters.valueRange.min && deal.value < Number(filters.valueRange.min)) return false;
      if (filters.valueRange.max && deal.value > Number(filters.valueRange.max)) return false;
      if (
        filters.priority &&
        filters.priority !== "all" &&
        deal.priority !== filters.priority
      ) {
        return false;
      }
      if (filters.status && filters.status !== "all") {
        if (filters.status === "Won" && deal.stage !== "CLOSED_WON") return false;
        if (filters.status === "Lost" && deal.stage !== "CLOSED_LOST") return false;
        if (
          filters.status === "Open" &&
          (deal.stage === "CLOSED_WON" || deal.stage === "CLOSED_LOST")
        ) {
          return false;
        }
      }
      if (
        filters.modules.length > 0 &&
        !filters.modules.some((module) => deal.modulesInterested?.includes(module))
      ) {
        return false;
      }
      if (
        filters.closeDate?.from &&
        new Date(deal.expectedCloseDate) < new Date(filters.closeDate.from)
      ) {
        return false;
      }
      if (
        filters.closeDate?.to &&
        new Date(deal.expectedCloseDate) > new Date(filters.closeDate.to)
      ) {
        return false;
      }

      return true;
    });
  }, [deals, filters]);

  const kpis = {
    totalDeals: filteredDeals.length,
    pipelineValue: filteredDeals.reduce((acc, deal) => acc + deal.value, 0),
    wonThisMonth: deals.filter((deal) => deal.stage === "CLOSED_WON").length,
    lostThisMonth: deals.filter((deal) => deal.stage === "CLOSED_LOST").length,
    averageDealSize:
      filteredDeals.length > 0
        ? filteredDeals.reduce((acc, deal) => acc + deal.value, 0) / filteredDeals.length
        : 0,
  };

  const handleUpdateDeal = (updated: Deal) => {
    updateDeal(updated.id, updated);
  };

  const handleDeleteDeal = (deal: Deal) => {
    deleteDeal(deal.id);
    if (selectedDealId === deal.id) {
      updateDealSearchParam(null);
    }
    toast.error("Deal deleted", {
      description: `${deal.dealName} has been permanently removed.`,
    });
  };

  const handleCreateDeal = (newDeal: Deal) => {
    addDeal(newDeal);
    toast.success("Deal created", {
      description: `${newDeal.companyName} now appears in the pipeline.`,
    });
  };

  const handleMarkWon = (deal: Deal) => {
    const result = markDealWon(deal.id);
    const companyName = result?.company?.companyName ?? deal.companyName;
    if (result?.subscription) {
      toast.success("Customer records updated", {
        description: `${companyName} now appears in Companies, Billing, and onboarding.`,
      });
    } else if (result?.company) {
      toast.success("Deal closed against existing customer", {
        description: `${companyName} was already present in the platform records.`,
      });
    }
  };

  const actions = {
    onViewDeal: (deal: Deal) => updateDealSearchParam(deal.id),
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
            <Button
              variant={view === "pipeline" ? "default" : "outline"}
              onClick={() => setView("pipeline")}
            >
              <LayoutGrid className="mr-2 h-4 w-4" />
              Pipeline
            </Button>
            <Button
              variant={view === "table" ? "default" : "outline"}
              onClick={() => setView("table")}
            >
              <List className="mr-2 h-4 w-4" />
              Table
            </Button>
            <CreateDealModal onSuccess={handleCreateDeal} />
          </div>
        }
      />

      <div className="grid gap-4 border-b pb-6 md:grid-cols-2 lg:grid-cols-5">
        <StatCard title="Total Deals" value={kpis.totalDeals} icon={<Briefcase className="h-4 w-4" />} />
        <StatCard
          title="Pipeline Value"
          value={`$${(kpis.pipelineValue / 1000).toFixed(1)}k`}
          icon={<DollarSign className="h-4 w-4" />}
        />
        <StatCard title="Won" value={kpis.wonThisMonth} icon={<TrendingUp className="h-4 w-4" />} />
        <StatCard title="Lost" value={kpis.lostThisMonth} icon={<TrendingDown className="h-4 w-4" />} />
        <StatCard
          title="Avg Deal Size"
          value={`$${(kpis.averageDealSize / 1000).toFixed(1)}k`}
          icon={<Target className="h-4 w-4" />}
        />
      </div>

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

      {view === "pipeline" ? (
        <PipelineBoard
          deals={filteredDeals}
          setDeals={(updater) =>
            replaceDeals(typeof updater === "function" ? updater(state.deals) : updater)
          }
          {...actions}
        />
      ) : (
        <TableSection>
          <DataTable
            columns={getColumns(actions)}
            data={filteredDeals}
            searchPlaceholder="Search deals..."
            enableSearch={false}
            emptyTitle="No deals in pipeline"
            emptyDescription="Create the first deal to begin tracking commercial progress."
            noResultsTitle="No deals match these filters"
            noResultsDescription="Try clearing advanced filters or changing the pipeline stage."
          />
        </TableSection>
      )}

      <DealDetailDrawer
        deal={selectedDeal}
        activities={selectedDeal ? state.dealActivities[selectedDeal.id] ?? [] : []}
        notes={selectedDeal ? state.dealNotes[selectedDeal.id] ?? [] : []}
        isOpen={Boolean(selectedDeal)}
        onClose={() => updateDealSearchParam(null)}
        onOpenFullPage={(deal) => router.push(`/crm/deals/${deal.id}`)}
        {...actions}
      />

      <EditDealModal
        deal={editDeal}
        open={!!editDeal}
        onOpenChange={(value) => !value && setEditDeal(null)}
        onSuccess={handleUpdateDeal}
      />

      <ActivityModal
        deal={activityDeal}
        open={!!activityDeal}
        onOpenChange={(value) => !value && setActivityDeal(null)}
        onSuccess={(activity) => {
          if (!activityDeal) return;
          addDealActivity(activityDeal.id, activity);
        }}
      />

      <NoteModal
        deal={noteDeal}
        open={!!noteDeal}
        onOpenChange={(value) => !value && setNoteDeal(null)}
        onSuccess={(note) => {
          if (!noteDeal) return;
          addDealNote(noteDeal.id, note, noteDeal.owner);
        }}
      />

      <MarkWonModal
        deal={wonDeal}
        open={!!wonDeal}
        onOpenChange={(value) => !value && setWonDeal(null)}
        onSuccess={handleMarkWon}
      />

      <MarkLostModal
        deal={lostDeal}
        open={!!lostDeal}
        onOpenChange={(value) => !value && setLostDeal(null)}
        onSuccess={handleUpdateDeal}
      />
    </div>
  );
}
