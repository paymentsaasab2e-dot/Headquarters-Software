"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, TrendingUp, XCircle, PauseCircle, RefreshCw, ToggleLeft } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";

import { subscriptionsData } from "@/lib/mock/subscriptions-data";
import { Subscription, SubscriptionStatus } from "@/lib/types/subscription";

import { AllUsageBars } from "@/components/billing/subscriptions/components/usage-bars";
import { UpgradePlanModal } from "@/components/billing/subscriptions/modals/upgrade-plan-modal";
import { CancelSubscriptionModal } from "@/components/billing/subscriptions/modals/cancel-subscription-modal";

const STATUS_VARIANT: Record<SubscriptionStatus, "default" | "secondary" | "destructive" | "outline"> = {
    ACTIVE: "default",
    TRIAL: "secondary",
    PAST_DUE: "destructive",
    SUSPENDED: "destructive",
    CANCELLED: "outline",
};

const ACTIVITY_ICONS: Record<string, string> = {
    PLAN_CHANGE: "🔄",
    PAYMENT: "💳",
    STATUS_CHANGE: "🔔",
    UPGRADE: "⬆️",
    DOWNGRADE: "⬇️",
    CANCEL: "❌",
    RENEWAL: "✅",
    NOTE: "📝",
};

export default function SubscriptionDetailPage() {
    const params = useParams();
    const router = useRouter();
    const id = params.id as string;

    const [sub, setSub] = useState<Subscription | undefined>(
        subscriptionsData.find(s => s.id === id) || subscriptionsData[0]
    );
    const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
    const [isCancelOpen, setIsCancelOpen] = useState(false);

    if (!sub) return <div className="p-8 text-center text-muted-foreground">Subscription not found.</div>;

    const handleRetryPayment = () => {
        setSub({
            ...sub,
            status: "ACTIVE",
            lastPaymentStatus: "SUCCESS",
            activityLogs: [...sub.activityLogs, { id: `al-${Date.now()}`, type: "PAYMENT", description: "Payment retried and succeeded.", performedBy: "Admin", timestamp: new Date().toISOString() }]
        });
        toast.success("Payment retried successfully! Status restored to Active.");
    };

    const handlePause = () => {
        setSub({ ...sub, status: "SUSPENDED" });
        toast.info("Subscription paused.");
    };

    const handleToggleAutoRenew = (val: boolean) => {
        setSub({ ...sub, autoRenew: val });
        toast.success(`Auto-renew ${val ? "enabled" : "disabled"}.`);
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-200">
            {/* Header */}
            <div className="flex flex-col gap-4">
                <Button variant="ghost" className="w-fit p-0 h-auto hover:bg-transparent hover:text-primary" onClick={() => router.push("/billing/subscriptions")}>
                    <ArrowLeft className="h-4 w-4 mr-2" /> Back to Subscriptions
                </Button>

                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="h-14 w-14 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold text-xl border border-primary/20">
                            {sub.companyName.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight flex items-center flex-wrap gap-2">
                                {sub.companyName}
                                <Badge variant={STATUS_VARIANT[sub.status]}>{sub.status.replace("_", " ")}</Badge>
                            </h1>
                            <p className="text-muted-foreground text-sm mt-0.5">{sub.plan} · {sub.billingCycle} · ${sub.mrr}/mo MRR</p>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <Button variant="outline" onClick={() => setIsUpgradeOpen(true)}>
                            <TrendingUp className="h-4 w-4 mr-2" /> Change Plan
                        </Button>
                        {sub.status === "PAST_DUE" && (
                            <Button variant="outline" className="text-amber-600 border-amber-300 hover:bg-amber-50" onClick={handleRetryPayment}>
                                <RefreshCw className="h-4 w-4 mr-2" /> Retry Payment
                            </Button>
                        )}
                        {sub.status === "ACTIVE" && (
                            <Button variant="outline" onClick={handlePause}>
                                <PauseCircle className="h-4 w-4 mr-2" /> Pause
                            </Button>
                        )}
                        {sub.status !== "CANCELLED" && (
                            <Button variant="destructive" onClick={() => setIsCancelOpen(true)}>
                                <XCircle className="h-4 w-4 mr-2" /> Cancel
                            </Button>
                        )}
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <Tabs defaultValue="overview" className="w-full">
                <TabsList className="bg-muted/50 border p-1 h-auto flex-wrap justify-start">
                    {["Overview", "Plan & Modules", "Billing & Invoices", "Usage", "Activity Logs"].map(tab => (
                        <TabsTrigger key={tab} value={tab.toLowerCase().replace(/[\s&]+/g, "_").replace(/s_/g, "s_")} className="data-[state=active]:bg-background data-[state=active]:shadow-sm">
                            {tab}
                        </TabsTrigger>
                    ))}
                </TabsList>

                <div className="mt-6 space-y-4">

                    {/* TAB 1: OVERVIEW */}
                    <TabsContent value="overview" className="m-0">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <Card className="md:col-span-2">
                                <CardHeader><CardTitle>Subscription Details</CardTitle></CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div><p className="text-muted-foreground">Company</p><p className="font-semibold">{sub.companyName}</p></div>
                                        <div><p className="text-muted-foreground">Plan</p><p className="font-semibold">{sub.plan}</p></div>
                                        <div><p className="text-muted-foreground">Billing Cycle</p><p className="font-semibold">{sub.billingCycle}</p></div>
                                        <div><p className="text-muted-foreground">Amount</p><p className="font-semibold">${sub.amount.toLocaleString()}</p></div>
                                        <div><p className="text-muted-foreground">Start Date</p><p className="font-semibold">{new Date(sub.startDate).toLocaleDateString()}</p></div>
                                        <div><p className="text-muted-foreground">Renewal Date</p><p className="font-semibold">{new Date(sub.renewalDate).toLocaleDateString()}</p></div>
                                        <div><p className="text-muted-foreground">Payment Method</p><p className="font-semibold">{sub.paymentMethod || "—"}</p></div>
                                        <div>
                                            <p className="text-muted-foreground">Last Payment</p>
                                            <div className="flex items-center gap-1">
                                                <Badge variant={sub.lastPaymentStatus === "SUCCESS" ? "default" : sub.lastPaymentStatus === "FAILED" ? "destructive" : "secondary"} className="text-[10px]">
                                                    {sub.lastPaymentStatus || "—"}
                                                </Badge>
                                                {sub.lastPaymentDate && <span className="text-xs text-muted-foreground">{new Date(sub.lastPaymentDate).toLocaleDateString()}</span>}
                                            </div>
                                        </div>
                                    </div>
                                    <Separator />
                                    <div className="flex items-center justify-between p-3 rounded-md border bg-muted/20">
                                        <div>
                                            <p className="font-medium text-sm flex items-center gap-2"><ToggleLeft className="h-4 w-4" /> Auto-Renew</p>
                                            <p className="text-xs text-muted-foreground">Automatically charge on renewal date</p>
                                        </div>
                                        <Switch checked={sub.autoRenew} onCheckedChange={handleToggleAutoRenew} />
                                    </div>
                                    {!sub.autoRenew && sub.status === "ACTIVE" && (
                                        <div className="text-xs p-2.5 rounded bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-900/50">
                                            ⚠️ This subscription will expire on {new Date(sub.renewalDate).toLocaleDateString()} and will not auto-renew.
                                        </div>
                                    )}
                                </CardContent>
                            </Card>

                            <div className="space-y-4">
                                <Card>
                                    <CardHeader className="pb-2"><CardTitle className="text-base">MRR</CardTitle></CardHeader>
                                    <CardContent>
                                        <p className="text-3xl font-bold text-primary">${sub.mrr.toLocaleString()}</p>
                                        <p className="text-xs text-muted-foreground mt-1">monthly recurring revenue</p>
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardHeader className="pb-2"><CardTitle className="text-base">User Seats</CardTitle></CardHeader>
                                    <CardContent>
                                        <p className="text-3xl font-bold">{sub.usersUsed} <span className="text-lg text-muted-foreground font-normal">/ {sub.usersLimit}</span></p>
                                        <p className={`text-xs mt-1 ${sub.usersUsed > sub.usersLimit ? "text-destructive font-medium" : "text-muted-foreground"}`}>
                                            {sub.usersUsed > sub.usersLimit ? "Over limit!" : `${sub.usersLimit - sub.usersUsed} seats available`}
                                        </p>
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    </TabsContent>

                    {/* TAB 2: PLAN & MODULES */}
                    <TabsContent value="plan_&_modules" className="m-0">
                        <div className="space-y-6">
                            <Card>
                                <CardHeader><CardTitle>Current Plan: {sub.plan}</CardTitle><CardDescription>${sub.amount.toLocaleString()} / {sub.billingCycle.toLowerCase()}</CardDescription></CardHeader>
                                <CardContent className="space-y-4">
                                    <div>
                                        <h4 className="text-sm font-medium mb-2 text-muted-foreground">Enabled Modules ({sub.modules.length})</h4>
                                        <div className="flex flex-wrap gap-2">
                                            {sub.modules.map(m => <Badge key={m} variant="default">{m}</Badge>)}
                                        </div>
                                    </div>
                                    {sub.addOns.length > 0 && (
                                        <>
                                            <Separator />
                                            <div>
                                                <h4 className="text-sm font-medium mb-2 text-muted-foreground">Active Add-ons</h4>
                                                <div className="flex flex-wrap gap-2">
                                                    {sub.addOns.map(a => <Badge key={a} variant="outline">{a}</Badge>)}
                                                </div>
                                            </div>
                                        </>
                                    )}
                                    <Separator />
                                    <Button variant="outline" size="sm" onClick={() => setIsUpgradeOpen(true)}>
                                        <TrendingUp className="h-4 w-4 mr-2" /> Change Plan
                                    </Button>
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>

                    {/* TAB 3: BILLING & INVOICES */}
                    <TabsContent value="billing_&_invoices" className="m-0">
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                {[
                                    { label: "Total Billed", value: `$${sub.invoices.reduce((s, i) => s + i.amount, 0).toLocaleString()}`, sub: "lifetime" },
                                    { label: "Paid Invoices", value: sub.invoices.filter(i => i.status === "PAID").length.toString(), sub: "of " + sub.invoices.length },
                                    { label: "Outstanding", value: `$${sub.invoices.filter(i => i.status !== "PAID").reduce((s, i) => s + i.amount, 0).toLocaleString()}`, sub: "past due" },
                                ].map(({ label, value, sub: subtitle }) => (
                                    <Card key={label}>
                                        <CardContent className="pt-4">
                                            <p className="text-sm text-muted-foreground">{label}</p>
                                            <p className="text-2xl font-bold">{value}</p>
                                            <p className="text-xs text-muted-foreground">{subtitle}</p>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>

                            <Card>
                                <CardHeader><CardTitle className="text-base">Invoice History</CardTitle></CardHeader>
                                <CardContent>
                                    {sub.invoices.length === 0 ? (
                                        <p className="text-sm text-muted-foreground text-center py-8">No invoices yet.</p>
                                    ) : (
                                        <div className="space-y-2">
                                            {sub.invoices.map(inv => (
                                                <div key={inv.id} className="flex items-center justify-between p-3 rounded-md border hover:bg-muted/20 transition-colors">
                                                    <div>
                                                        <p className="font-medium text-sm">{inv.invoiceNumber}</p>
                                                        <p className="text-xs text-muted-foreground">Due: {new Date(inv.dueDate).toLocaleDateString()}</p>
                                                    </div>
                                                    <div className="flex items-center gap-3">
                                                        <span className="font-semibold tabular-nums">${inv.amount.toLocaleString()}</span>
                                                        <Badge variant={inv.status === "PAID" ? "default" : inv.status === "OVERDUE" ? "destructive" : "secondary"}>
                                                            {inv.status}
                                                        </Badge>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>

                    {/* TAB 4: USAGE */}
                    <TabsContent value="usage" className="m-0">
                        <Card>
                            <CardHeader><CardTitle>Resource Usage</CardTitle><CardDescription>Current period usage vs. plan limits</CardDescription></CardHeader>
                            <CardContent>
                                <AllUsageBars
                                    usersUsed={sub.usersUsed} usersLimit={sub.usersLimit}
                                    storageUsed={sub.storageUsed} storageLimit={sub.storageLimit}
                                    aiCreditsUsed={sub.aiCreditsUsed} aiCreditsLimit={sub.aiCreditsLimit}
                                    whatsappUsed={sub.whatsappUsed} whatsappLimit={sub.whatsappLimit}
                                />
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* TAB 5: ACTIVITY LOGS */}
                    <TabsContent value="activity_logs" className="m-0">
                        <div className="space-y-4">
                            <h3 className="text-lg font-medium">Activity Timeline</h3>
                            <div className="relative border-l border-border ml-4 space-y-4 py-2">
                                {[...sub.activityLogs].reverse().map((log) => (
                                    <div key={log.id} className="relative pl-6">
                                        <div className="absolute -left-2 top-1 h-4 w-4 rounded-full bg-muted border-2 border-primary/50 flex items-center justify-center text-[10px]">
                                            {ACTIVITY_ICONS[log.type] || "•"}
                                        </div>
                                        <div className="p-3 border rounded-lg bg-card hover:bg-muted/20 transition-colors">
                                            <div className="flex items-center justify-between mb-1">
                                                <Badge variant="outline" className="text-[10px]">{log.type.replace("_", " ")}</Badge>
                                                <span className="text-xs text-muted-foreground">{new Date(log.timestamp).toLocaleString()}</span>
                                            </div>
                                            <p className="text-sm">{log.description}</p>
                                            <p className="text-xs text-muted-foreground mt-1">by {log.performedBy}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </TabsContent>
                </div>
            </Tabs>

            <UpgradePlanModal isOpen={isUpgradeOpen} onClose={() => setIsUpgradeOpen(false)} subscription={sub} onSuccess={setSub} />
            <CancelSubscriptionModal isOpen={isCancelOpen} onClose={() => setIsCancelOpen(false)} subscription={sub} onSuccess={setSub} />
        </div>
    );
}
