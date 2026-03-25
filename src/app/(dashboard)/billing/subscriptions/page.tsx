"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Plus, Download, RefreshCw } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/shared/data-table/data-table";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import { subscriptionsData } from "@/lib/mock/subscriptions-data";
import { Subscription, SubscriptionStatus } from "@/lib/types/subscription";

import { SubscriptionTabs } from "@/components/billing/subscriptions/components/subscription-tabs";
import { getSubscriptionColumns } from "@/components/billing/subscriptions/table/columns";
import { CreateSubscriptionModal } from "@/components/billing/subscriptions/modals/create-subscription-modal";
import { CancelSubscriptionModal } from "@/components/billing/subscriptions/modals/cancel-subscription-modal";

import {
    Users, CreditCard, TrendingUp, AlertCircle, Activity
} from "lucide-react";

export default function SubscriptionsPage() {
    const router = useRouter();
    const [subs, setSubs] = useState<Subscription[]>(subscriptionsData);
    const [activeTab, setActiveTab] = useState<SubscriptionStatus | "ALL">("ALL");
    const [planFilter, setPlanFilter] = useState("all");
    const [cycleFilter, setCycleFilter] = useState("all");
    const [searchQuery, setSearchQuery] = useState("");
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [cancelTarget, setCancelTarget] = useState<Subscription | null>(null);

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
            if (searchQuery && !s.companyName.toLowerCase().includes(searchQuery.toLowerCase())) return false;
            return true;
        });
    }, [subs, activeTab, planFilter, cycleFilter, searchQuery]);

    const handleCreateSuccess = (newSub: Subscription) => {
        setSubs(prev => [newSub, ...prev]);
        setIsCreateOpen(false);
    };

    const handleCancelSuccess = (updated: Subscription) => {
        setSubs(prev => prev.map(s => s.id === updated.id ? updated : s));
        setCancelTarget(null);
    };

    const handleView = (sub: Subscription) => router.push(`/billing/subscriptions/${sub.id}`);
    const handleEdit = (sub: Subscription) => toast.info("Edit", { description: `Editing ${sub.companyName}` });
    const handleRetryPayment = (sub: Subscription) => {
        setSubs(prev => prev.map(s => s.id === sub.id ? { ...s, status: "ACTIVE" as SubscriptionStatus, lastPaymentStatus: "SUCCESS" } : s));
        toast.success("Payment retried successfully!");
    };
    const handleDelete = (sub: Subscription) => {
        setSubs(prev => prev.filter(s => s.id !== sub.id));
        toast.success("Subscription deleted.");
    };
    const handleToggleAutoRenew = (sub: Subscription, val: boolean) => {
        setSubs(prev => prev.map(s => s.id === sub.id ? { ...s, autoRenew: val } : s));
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
                        <Button variant="outline">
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

            {/* Main card */}
            <div className="bg-card rounded-lg border shadow-sm">
                {/* Status Tabs */}
                <div className="px-4 border-b">
                    <SubscriptionTabs activeTab={activeTab} onTabChange={setActiveTab} counts={tabCounts} />
                </div>

                {/* Filters */}
                <div className="p-4 border-b flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                    <div className="flex flex-wrap gap-3 items-center">
                        <Input
                            placeholder="Search company..."
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            className="w-48 h-9"
                        />
                        <Select value={planFilter} onValueChange={v => setPlanFilter(v as string)}>
                            <SelectTrigger className="w-36 h-9"><SelectValue placeholder="All Plans" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Plans</SelectItem>
                                {uniquePlans.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                            </SelectContent>
                        </Select>
                        <Select value={cycleFilter} onValueChange={v => setCycleFilter(v as string)}>
                            <SelectTrigger className="w-36 h-9"><SelectValue placeholder="All Cycles" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Billing</SelectItem>
                                <SelectItem value="MONTHLY">Monthly</SelectItem>
                                <SelectItem value="YEARLY">Yearly</SelectItem>
                            </SelectContent>
                        </Select>
                        {(planFilter !== "all" || cycleFilter !== "all" || searchQuery) && (
                            <Button variant="ghost" size="sm" onClick={() => { setPlanFilter("all"); setCycleFilter("all"); setSearchQuery(""); }}>
                                <RefreshCw className="h-3.5 w-3.5 mr-1" /> Reset
                            </Button>
                        )}
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">Showing</span>
                        <Badge variant="secondary">{filteredSubs.length}</Badge>
                        <span className="text-sm text-muted-foreground">subscriptions</span>
                    </div>
                </div>

                <div className="p-4">
                    <DataTable columns={columns} data={filteredSubs} searchPlaceholder="Search company..." />
                </div>
            </div>

            {/* Modals */}
            <CreateSubscriptionModal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} onSuccess={handleCreateSuccess} />
            <CancelSubscriptionModal isOpen={!!cancelTarget} onClose={() => setCancelTarget(null)} subscription={cancelTarget} onSuccess={handleCancelSuccess} />
        </div>
    );
}
