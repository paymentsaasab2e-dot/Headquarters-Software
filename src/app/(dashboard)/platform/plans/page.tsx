"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, GitCompare } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/shared/data-table/data-table";
import { TableSection } from "@/components/shared/data-table/table-section";

import { Plan, PlanStatus } from "@/lib/types/plan";

import { PlanTabs } from "@/components/billing/plans/components/plan-tabs";
import { PlanComparison } from "@/components/billing/plans/components/plan-comparison";
import { getPlanColumns } from "@/components/billing/plans/table/columns";
import { CreatePlanModal } from "@/components/billing/plans/modals/create-plan-modal";
import { EditPlanModal } from "@/components/billing/plans/modals/edit-plan-modal";
import { useControlRoomStore } from "@/lib/control-room-store";

export default function PlansPage() {
    const router = useRouter();
    const { addPlan, deletePlan, state, updatePlan } = useControlRoomStore();
    const [activeTab, setActiveTab] = useState<PlanStatus | "ALL">("ALL");
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isCompareOpen, setIsCompareOpen] = useState(false);
    const [editTarget, setEditTarget] = useState<Plan | null>(null);
    const plans = state.plans;

    const tabCounts = useMemo(() => ({
        ALL: plans.length,
        ACTIVE: plans.filter(p => p.status === "ACTIVE").length,
        DRAFT: plans.filter(p => p.status === "DRAFT").length,
        ARCHIVED: plans.filter(p => p.status === "ARCHIVED").length,
    }), [plans]);

    const filteredPlans = useMemo(() =>
        activeTab === "ALL" ? plans : plans.filter(p => p.status === activeTab),
        [plans, activeTab]
    );

    const handleCreatePlan = (newPlan: Plan) => {
        addPlan(newPlan);
        setIsCreateOpen(false);
    };

    const handleView = (plan: Plan) => {
        router.push(`/platform/plans/${plan.id}`);
    };

    const handleEdit = (plan: Plan) => {
        setEditTarget(plan);
    };

    const handleDuplicate = (plan: Plan) => {
        const copy: Plan = {
            ...plan,
            id: `plan-copy-${Date.now()}`,
            name: `${plan.name} Copy`,
            code: `${plan.code}_COPY`,
            status: "DRAFT",
            activeSubscriptions: 0,
            badge: undefined,
            version: 1,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
        addPlan(copy);
        toast.success("Plan Duplicated", { description: `${copy.name} created as DRAFT.` });
    };

    const handleArchive = (plan: Plan) => {
        if (plan.activeSubscriptions > 0) {
            toast.error("Cannot Archive", {
                description: `${plan.activeSubscriptions} tenant(s) are on this plan. Migrate them first.`,
            });
            return;
        }
        updatePlan(plan.id, { ...plan, status: "ARCHIVED" as PlanStatus });
        toast.success("Plan Archived", { description: `${plan.name} has been archived.` });
    };

    const handleDelete = (plan: Plan) => {
        if (plan.activeSubscriptions > 0) {
            toast.error("Cannot Delete", { description: `${plan.activeSubscriptions} active subscription(s) exist.` });
            return;
        }
        deletePlan(plan.id);
        toast.success("Plan Deleted");
    };

    const columns = getPlanColumns({
        onView: handleView,
        onEdit: handleEdit,
        onDuplicate: handleDuplicate,
        onArchive: handleArchive,
        onDelete: handleDelete,
    });

    return (
        <div className="flex-1 space-y-6">
            <PageHeader
                title="Plans & Pricing"
                description="Manage SaaS tier offerings, limits, modules, and billing configuration."
                action={
                    <div className="flex items-center gap-2">
                        <Button variant="outline" onClick={() => setIsCompareOpen(true)}>
                            <GitCompare className="h-4 w-4 mr-2" /> Compare Plans
                        </Button>
                        <Button onClick={() => setIsCreateOpen(true)}>
                            <Plus className="h-4 w-4 mr-2" /> Create Plan
                        </Button>
                    </div>
                }
            />

            <PlanTabs activeTab={activeTab} onTabChange={setActiveTab} counts={tabCounts} />

            <TableSection>
                <DataTable
                    columns={columns}
                    data={filteredPlans}
                    searchPlaceholder="Search plans by name or code..."
                    emptyTitle="No plans yet"
                    emptyDescription="Platform plans and pricing tiers will appear here once they are configured."
                    noResultsTitle="No matching plans"
                    noResultsDescription="Try a different search or switch back to another plan status tab."
                />
            </TableSection>

            {/* Modals */}
            <CreatePlanModal
                isOpen={isCreateOpen}
                onClose={() => setIsCreateOpen(false)}
                onSuccess={handleCreatePlan}
            />
            <PlanComparison
                isOpen={isCompareOpen}
                onClose={() => setIsCompareOpen(false)}
                plans={plans}
            />
            <EditPlanModal
                isOpen={!!editTarget}
                onClose={() => setEditTarget(null)}
                plan={editTarget}
                onSuccess={(updated) => {
                    updatePlan(updated.id, updated);
                    setEditTarget(null);
                }}
            />
        </div>
    );
}
