"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Plus, Download, RefreshCw } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/shared/data-table/data-table";
import { TableSection } from "@/components/shared/data-table/table-section";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import { Subscription, SubscriptionStatus } from "@/lib/types/subscription";
import { downloadCsvFile } from "@/lib/file-download";
import { buildSubscriptionExportRows } from "@/lib/billing-utils";

import { SubscriptionTabs } from "@/components/billing/subscriptions/components/subscription-tabs";
import { getSubscriptionColumns } from "@/components/billing/subscriptions/table/columns";
import { CreateSubscriptionModal } from "@/components/billing/subscriptions/modals/create-subscription-modal";
import { CancelSubscriptionModal } from "@/components/billing/subscriptions/modals/cancel-subscription-modal";
import { EditSubscriptionModal } from "@/components/billing/subscriptions/modals/edit-subscription-modal";

import {
    Users, CreditCard, TrendingUp, AlertCircle, Activity
} from "lucide-react";
import { useControlRoomStore } from "@/lib/control-room-store";

export default function SubscriptionsPage() {
    const pathname = usePathname();
    const router = useRouter();
    const searchParams = useSearchParams();
    const { state, addSubscription, deleteSubscription, updateSubscription } = useControlRoomStore();
    const [activeTab, setActiveTab] = useState<SubscriptionStatus | "ALL">("ALL");
    const [planFilter, setPlanFilter] = useState("all");
    const [cycleFilter, setCycleFilter] = useState("all");
    const [filtersReady, setFiltersReady] = useState(false);
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [cancelTarget, setCancelTarget] = useState<Subscription | null>(null);
    const [editTarget, setEditTarget] = useState<Subscription | null>(null);
    const subs = state.subscriptions;

    useEffect(() => {
        const status = (searchParams.get("status") ?? "").toUpperCase();
        const plan = searchParams.get("plan");
        const billingCycle = searchParams.get("billingCycle");

        setActiveTab(
            status === "ACTIVE" ||
                status === "TRIAL" ||
                status === "PAST_DUE" ||
                status === "SUSPENDED" ||
                status === "CANCELLED"
                ? status
                : "ALL"
        );
        setPlanFilter(plan ?? "all");
        setCycleFilter(
            billingCycle === "MONTHLY" || billingCycle === "YEARLY"
                ? billingCycle
                : "all"
        );
        setFiltersReady(true);
    }, [searchParams]);

    useEffect(() => {
        if (!filtersReady) {
            return;
        }

        const nextParams = new URLSearchParams(searchParams.toString());

        if (activeTab === "ALL") {
            nextParams.delete("status");
        } else {
            nextParams.set("status", activeTab);
        }

        if (planFilter === "all") {
            nextParams.delete("plan");
        } else {
            nextParams.set("plan", planFilter);
        }

        if (cycleFilter === "all") {
            nextParams.delete("billingCycle");
        } else {
            nextParams.set("billingCycle", cycleFilter);
        }

        const nextQuery = nextParams.toString();
        const currentQuery = searchParams.toString();

        if (nextQuery !== currentQuery) {
            router.replace(nextQuery ? `${pathname}?${nextQuery}` : pathname, { scroll: false });
        }
    }, [activeTab, cycleFilter, filtersReady, pathname, planFilter, router, searchParams]);

    // KPI metrics
    const totalSubs = subs.length;
    const activeSubs = subs.filter(s => s.status === "ACTIVE").length;
    const trialSubs = subs.filter(s => s.status === "TRIAL").length;
    const pastDueSubs = subs.filter(s => s.status === "PAST_DUE").length;
    const mrr = subs
        .filter(s => s.status === "ACTIVE" || s.status === "TRIAL")
        .reduce((sum, s) => sum + s.mrr, 0);

    const tabCounts = useMemo((): Record<SubscriptionStatus | "ALL", number> => ({
        ALL: subs.length,
        ACTIVE: subs.filter(s => s.status === "ACTIVE").length,
        TRIAL: subs.filter(s => s.status === "TRIAL").length,
        PAST_DUE: subs.filter(s => s.status === "PAST_DUE").length,
        SUSPENDED: subs.filter(s => s.status === "SUSPENDED").length,
        CANCELLED: subs.filter(s => s.status === "CANCELLED").length,
    }), [subs]);

    const filteredSubs = useMemo(() => {
        return subs.filter(s => {
            if (activeTab !== "ALL" && s.status !== activeTab) return false;
            if (planFilter !== "all" && s.plan !== planFilter) return false;
            if (cycleFilter !== "all" && s.billingCycle !== cycleFilter) return false;
            return true;
        });
    }, [subs, activeTab, planFilter, cycleFilter]);

    const handleCreateSuccess = (newSub: Subscription) => {
        addSubscription(newSub);
        setIsCreateOpen(false);
    };

    const handleCancelSuccess = (updated: Subscription) => {
        updateSubscription(updated.id, updated);
        setCancelTarget(null);
    };

    const handleExport = () => {
        downloadCsvFile(
            "subscriptions.csv",
            ["Company", "Plan", "Billing Cycle", "Status", "Amount", "MRR", "Users Used", "Users Limit", "Renewal Date", "Auto Renew"],
            buildSubscriptionExportRows(filteredSubs)
        );
        toast.success("Subscriptions exported", {
            description: `${filteredSubs.length} records downloaded.`,
        });
    };

    const handleView = (sub: Subscription) => router.push(`/billing/subscriptions/${sub.id}`);
    const handleEdit = (sub: Subscription) => setEditTarget(sub);
    const handleRetryPayment = (sub: Subscription) => {
        updateSubscription(sub.id, {
            ...sub,
            status: "ACTIVE" as SubscriptionStatus,
            lastPaymentStatus: "SUCCESS",
            lastPaymentDate: new Date().toISOString().split("T")[0],
        });
        toast.success("Payment retried successfully!");
    };
    const handleDelete = (sub: Subscription) => {
        deleteSubscription(sub.id);
        toast.success("Subscription deleted.");
    };
    const handleToggleAutoRenew = (sub: Subscription, val: boolean) => {
        updateSubscription(sub.id, { autoRenew: val });
        toast.success(`Auto-renew ${val ? "enabled" : "disabled"} for ${sub.companyName}.`);
    };

    const columns = getSubscriptionColumns({
        onView: handleView,
        onEdit: handleEdit,
        onCancel: (s) => setCancelTarget(s),
        onRetryPayment: handleRetryPayment,
        onDelete: handleDelete,
        onToggleAutoRenew: handleToggleAutoRenew,
    });

    const uniquePlans = [...new Set(subs.map(s => s.plan))];

    return (
        <div className="flex-1 space-y-6">
            <PageHeader
                title="Subscriptions"
                description="Manage tenant subscription lifecycle, billing, and plan changes."
                action={
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={handleExport}>
                            <Download className="h-4 w-4 mr-2" /> Export
                        </Button>
                        <Button onClick={() => setIsCreateOpen(true)}>
                            <Plus className="h-4 w-4 mr-2" /> New Subscription
                        </Button>
                    </div>
                }
            />

            {/* KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <StatCard title="Total" value={totalSubs.toString()} icon={<Users className="h-4 w-4 text-muted-foreground" />} />
                <StatCard title="Active" value={activeSubs.toString()} icon={<Activity className="h-4 w-4 text-emerald-500" />} />
                <StatCard title="Trial" value={trialSubs.toString()} icon={<CreditCard className="h-4 w-4 text-blue-500" />} />
                <StatCard title="Past Due" value={pastDueSubs.toString()} icon={<AlertCircle className="h-4 w-4 text-destructive" />} trend={{ value: 0, isPositive: false }} />
                <StatCard title="MRR" value={`$${mrr.toLocaleString()}`} icon={<TrendingUp className="h-4 w-4 text-primary" />} trend={{ value: 8, isPositive: true }} />
            </div>

            <SubscriptionTabs activeTab={activeTab} onTabChange={setActiveTab} counts={tabCounts} />

            <TableSection>
                <DataTable 
                    columns={columns} 
                    data={filteredSubs} 
                    searchPlaceholder="Search company..."
                    emptyTitle="No subscriptions yet"
                    emptyDescription="Tenant billing records, trials, renewals, and plan activity will appear here."
                    noResultsTitle="No matching subscriptions"
                    noResultsDescription="Clear one or more filters to restore the full subscription portfolio."
                    activeFilterCount={(planFilter !== "all" ? 1 : 0) + (cycleFilter !== "all" ? 1 : 0)}
                    onResetFilters={() => { setPlanFilter("all"); setCycleFilter("all"); }}
                    advancedFilters={
                        <div className="space-y-4 pt-2">
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-muted-foreground">Plan</label>
                                <Select value={planFilter} onValueChange={v => setPlanFilter(v as string)}>
                                    <SelectTrigger><SelectValue placeholder="All Plans" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Plans</SelectItem>
                                        {uniquePlans.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-muted-foreground">Billing Cycle</label>
                                <Select value={cycleFilter} onValueChange={v => setCycleFilter(v as string)}>
                                    <SelectTrigger><SelectValue placeholder="All Cycles" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Billing</SelectItem>
                                        <SelectItem value="MONTHLY">Monthly</SelectItem>
                                        <SelectItem value="YEARLY">Yearly</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    }
                />
            </TableSection>

            {/* Modals */}
            <CreateSubscriptionModal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} onSuccess={handleCreateSuccess} />
            <CancelSubscriptionModal isOpen={!!cancelTarget} onClose={() => setCancelTarget(null)} subscription={cancelTarget} onSuccess={handleCancelSuccess} />
            <EditSubscriptionModal
                isOpen={!!editTarget}
                onClose={() => setEditTarget(null)}
                subscription={editTarget}
                onSuccess={(updated) => {
                    updateSubscription(updated.id, updated);
                    setEditTarget(null);
                }}
            />
        </div>
    );
}
