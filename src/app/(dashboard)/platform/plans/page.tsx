"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Plus, GitCompare } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/shared/data-table/data-table";

import { mockPlans } from "@/lib/mock/plans-data";
import { Plan, PlanStatus } from "@/lib/types/plan";

import { PlanTabs } from "@/components/billing/plans/components/plan-tabs";
import { PlanComparison } from "@/components/billing/plans/components/plan-comparison";
import { getPlanColumns } from "@/components/billing/plans/table/columns";
import { CreatePlanModal } from "@/components/billing/plans/modals/create-plan-modal";

export default function PlansPage() {
    const router = useRouter();
    const [plans, setPlans] = useState<Plan[]>(mockPlans);
    const [activeTab, setActiveTab] = useState<PlanStatus | "ALL">("ALL");
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isCompareOpen, setIsCompareOpen] = useState(false);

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
        setPlans(prev => [newPlan, ...prev]);
        setIsCreateOpen(false);
    };

    const handleView = (plan: Plan) => {
        router.push(`/platform/plans/${plan.id}`);
    };

    const handleEdit = (plan: Plan) => {
        toast.info("Edit modal", { description: `Editing ${plan.name}` });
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
        setPlans(prev => [copy, ...prev]);
        toast.success("Plan Duplicated", { description: `${copy.name} created as DRAFT.` });
    };

    const handleArchive = (plan: Plan) => {
        if (plan.activeSubscriptions > 0) {
            toast.error("Cannot Archive", {
                description: `${plan.activeSubscriptions} tenant(s) are on this plan. Migrate them first.`,
            });
            return;
        }
        setPlans(prev => prev.map(p => p.id === plan.id ? { ...p, status: "ARCHIVED" as PlanStatus } : p));
        toast.success("Plan Archived", { description: `${plan.name} has been archived.` });
    };

    const handleDelete = (plan: Plan) => {
        if (plan.activeSubscriptions > 0) {
            toast.error("Cannot Delete", { description: `${plan.activeSubscriptions} active subscription(s) exist.` });
            return;
        }
        setPlans(prev => prev.filter(p => p.id !== plan.id));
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

            <div className="bg-card rounded-lg border shadow-sm">
                {/* Status Filter Tabs */}
                <div className="px-4 border-b">
                    <PlanTabs activeTab={activeTab} onTabChange={setActiveTab} counts={tabCounts} />
                </div>

                {/* Table header */}
                <div className="p-4 border-b flex items-center justify-between">
                    <h2 className="font-semibold text-base flex items-center gap-2">
                        Subscription Tiers
                        <Badge variant="secondary">{filteredPlans.length}</Badge>
                    </h2>
                </div>

                <div className="p-4">
                    <DataTable
                        columns={columns}
                        data={filteredPlans}
                        searchPlaceholder="Search plans by name or code..."
                    />
                </div>
            </div>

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
        </div>
    );
}
