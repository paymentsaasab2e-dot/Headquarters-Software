'use client'

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { subscriptionsData } from "@/lib/mock/subscriptions-data";
import { Subscription } from "@/lib/types/subscription";
import { CreditCard, DollarSign, Users, Clock, AlertTriangle, Search, FilterX } from "lucide-react";
import { DataTable } from "@/components/shared/data-table";
import { getColumns } from "@/components/subscriptions/columns";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { RenewSubscriptionModal } from "@/components/subscriptions/renew-subscription-modal";
import { UpgradeDowngradeModal } from "@/components/subscriptions/upgrade-downgrade-modal";
import { TableSection } from "@/components/shared/data-table/table-section";

export default function SubscriptionsPage() {
    const router = useRouter();
    const [subscriptions, setSubscriptions] = useState<Subscription[]>(subscriptionsData);
    
    // Filters State
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [planFilter, setPlanFilter] = useState("ALL");
    const [billingCycleFilter, setBillingCycleFilter] = useState("ALL");

    const activeFilterCount = (statusFilter !== "ALL" ? 1 : 0) + (planFilter !== "ALL" ? 1 : 0) + (billingCycleFilter !== "ALL" ? 1 : 0);
    
    // Modal States
    const [selectedSubscription, setSelectedSubscription] = useState<Subscription | null>(null);
    const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
    const [isRenewModalOpen, setIsRenewModalOpen] = useState(false);
    const [isSuspendModalOpen, setIsSuspendModalOpen] = useState(false);

    // Filter Logic
    const filteredSubscriptions = subscriptions.filter(sub => {
        const matchesStatus = statusFilter === "ALL" || sub.status === statusFilter;
        const matchesPlan = planFilter === "ALL" || sub.plan === planFilter;
        const matchesBilling = billingCycleFilter === "ALL" || sub.billingCycle === billingCycleFilter;
        
        return matchesStatus && matchesPlan && matchesBilling;
    });

    const resetFilters = () => {
        setStatusFilter("ALL");
        setPlanFilter("ALL");
        setBillingCycleFilter("ALL");
    };

    const kpis = {
        total: subscriptions.length,
        active: subscriptions.filter(s => s.status === 'ACTIVE').length,
        trial: subscriptions.filter(s => s.status === 'TRIAL').length,
        pastDue: subscriptions.filter(s => s.status === 'PAST_DUE').length,
        mrr: subscriptions.reduce((acc, s) => s.billingCycle === 'MONTHLY' ? acc + s.amount : acc + (s.amount / 12), 0),
    };

    const addActivityLog = (sub: Subscription, type: any, description: string) => {
        const newLog = {
            id: `al-${Date.now()}`,
            type,
            description,
            performedBy: "Admin",
            timestamp: new Date().toISOString()
        };
        return { ...sub, activityLogs: [newLog, ...sub.activityLogs] };
    };

    const handleUpgradeConfirm = (id: string, updates: Partial<Subscription>) => {
        setSubscriptions(prev => prev.map(sub => {
            if (sub.id === id) {
                let updatedSub = { ...sub, ...updates };
                updatedSub = addActivityLog(updatedSub, "PLAN_CHANGE", `Plan updated to ${updates.plan}.`);
                return updatedSub;
            }
            return sub;
        }));
    };

    const handleRenewConfirm = (id: string) => {
        setSubscriptions(prev => prev.map(sub => {
            if (sub.id === id) {
                let newStatus = sub.status;
                if (sub.status === "PAST_DUE" || sub.status === "TRIAL") newStatus = "ACTIVE";
                let updatedSub = { ...sub, status: newStatus as any };
                updatedSub = addActivityLog(updatedSub, "RENEWAL", "Subscription renewed manually.");
                return updatedSub;
            }
            return sub;
        }));
    };

    const handleSuspendConfirm = () => {
        if (!selectedSubscription) return;
        setSubscriptions(prev => prev.map(sub => {
            if (sub.id === selectedSubscription.id) {
                let updatedSub = { ...sub, status: "SUSPENDED" as any };
                updatedSub = addActivityLog(updatedSub, "STATUS_CHANGE", "Subscription suspended by Admin.");
                return updatedSub;
            }
            return sub;
        }));
        setIsSuspendModalOpen(false);
    };

    const columns = getColumns({
        onView: (id) => router.push(`/subscriptions/${id}`),
        onUpgrade: (sub) => {
            setSelectedSubscription(sub);
            setIsUpgradeModalOpen(true);
        },
        onRenew: (sub) => {
            setSelectedSubscription(sub);
            setIsRenewModalOpen(true);
        },
        onSuspend: (sub) => {
            setSelectedSubscription(sub);
            setIsSuspendModalOpen(true);
        }
    });

    return (
        <div className="space-y-6 flex flex-col h-full">
            <PageHeader
                title="Subscriptions"
                description="Manage billing cycles, plan upgrades, and subscription health across all tenants."
            />
            {/* KPI Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5 mb-2">
                <StatCard title="Total" value={kpis.total} icon={<CreditCard className="h-4 w-4" />} />
                <StatCard title="Active" value={kpis.active} trend={{ value: 2, isPositive: true }} />
                <StatCard title="Trial" value={kpis.trial} />
                <StatCard title="Past Due" value={kpis.pastDue} icon={<AlertTriangle className="h-4 w-4" />} trend={kpis.pastDue > 0 ? { value: kpis.pastDue, isPositive: false } : undefined} />
                <StatCard title="MRR" value={`$${(kpis.mrr).toLocaleString(undefined, { maximumFractionDigits: 0 })}`} />
            </div>

            <TableSection>
                <DataTable 
                    columns={columns} 
                    data={filteredSubscriptions} 
                    searchPlaceholder="Search company..."
                    activeFilterCount={activeFilterCount}
                    onResetFilters={resetFilters}
                    quickFilters={
                        <div className="flex items-center gap-2">
                            <Select value={statusFilter} onValueChange={(val) => { if(val) setStatusFilter(val) }}>
                                <SelectTrigger className="w-[140px] h-10 bg-background shadow-sm border-border hidden sm:flex">
                                    <SelectValue placeholder="Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="ALL">All Status</SelectItem>
                                    <SelectItem value="ACTIVE">Active</SelectItem>
                                    <SelectItem value="TRIAL">Trial</SelectItem>
                                    <SelectItem value="PAST_DUE">Past Due</SelectItem>
                                    <SelectItem value="SUSPENDED">Suspended</SelectItem>
                                    <SelectItem value="CANCELLED">Cancelled</SelectItem>
                                </SelectContent>
                            </Select>
                            <Select value={planFilter} onValueChange={(val) => { if(val) setPlanFilter(val) }}>
                                <SelectTrigger className="w-[140px] h-10 bg-background shadow-sm border-border hidden md:flex">
                                    <SelectValue placeholder="Plan" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="ALL">All Plans</SelectItem>
                                    <SelectItem value="Starter">Starter</SelectItem>
                                    <SelectItem value="Growth">Growth</SelectItem>
                                    <SelectItem value="Pro">Pro</SelectItem>
                                    <SelectItem value="Enterprise">Enterprise</SelectItem>
                                </SelectContent>
                            </Select>
                            <Select value={billingCycleFilter} onValueChange={(val) => { if(val) setBillingCycleFilter(val) }}>
                                <SelectTrigger className="w-[140px] h-10 bg-background shadow-sm border-border hidden lg:flex">
                                    <SelectValue placeholder="Billing" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="ALL">All Cycles</SelectItem>
                                    <SelectItem value="MONTHLY">Monthly</SelectItem>
                                    <SelectItem value="YEARLY">Yearly</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    }
                />
            </TableSection>

            {/* Modals */}
            <UpgradeDowngradeModal
                subscription={selectedSubscription}
                isOpen={isUpgradeModalOpen}
                onClose={() => setIsUpgradeModalOpen(false)}
                onConfirm={handleUpgradeConfirm}
            />

            <RenewSubscriptionModal
                subscription={selectedSubscription}
                isOpen={isRenewModalOpen}
                onClose={() => setIsRenewModalOpen(false)}
                onConfirm={handleRenewConfirm}
            />

            <Dialog open={isSuspendModalOpen} onOpenChange={setIsSuspendModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Suspend Subscription?</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to suspend the subscription for <strong>{selectedSubscription?.companyName}</strong>? This action will disable their access immediately.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="mt-4">
                        <Button variant="outline" onClick={() => setIsSuspendModalOpen(false)}>Cancel</Button>
                        <Button variant="destructive" onClick={handleSuspendConfirm}>Suspend Subscription</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
