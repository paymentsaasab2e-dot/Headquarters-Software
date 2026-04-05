"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
    Activity,
    ArrowLeft,
    PauseCircle,
    PlayCircle,
    RefreshCw,
    Settings2,
    TrendingUp,
    XCircle,
} from "lucide-react";
import { toast } from "sonner";

import { Subscription, SubscriptionStatus } from "@/lib/types/subscription";

import { AllUsageBars } from "@/components/billing/subscriptions/components/usage-bars";
import { CancelSubscriptionModal } from "@/components/billing/subscriptions/modals/cancel-subscription-modal";
import { EditSubscriptionModal } from "@/components/billing/subscriptions/modals/edit-subscription-modal";
import { UpgradePlanModal } from "@/components/billing/subscriptions/modals/upgrade-plan-modal";
import { PageNotFoundState } from "@/components/shared/page-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useControlRoomStore } from "@/lib/control-room-store";

const formatCurrency = (value: number) =>
    `$${value.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;

export default function SubscriptionDetailPage() {
    const params = useParams();
    const router = useRouter();
    const id = params.id as string;
    const { hydrated, state, deleteSubscription, updateSubscription } = useControlRoomStore();
    const subscription = state.subscriptions.find((item) => item.id === id);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
    const [isCancelOpen, setIsCancelOpen] = useState(false);

    if (!subscription) {
        if (!hydrated) {
            return null;
        }

        return (
            <PageNotFoundState
                title="Subscription not found"
                description="This subscription does not exist in the current billing dataset."
                onAction={() => router.push("/billing/subscriptions")}
                actionLabel="Back to Subscriptions"
            />
        );
    }

    const appendActivity = (description: string, type: "STATUS_CHANGE" | "PAYMENT" | "NOTE") => {
        updateSubscription(id, (current) => ({
            ...current,
            activityLogs: [
                ...current.activityLogs,
                {
                    id: `al-${Date.now()}`,
                    type,
                    description,
                    performedBy: "Admin",
                    timestamp: new Date().toISOString(),
                },
            ],
        }));
    };

    const handleRetryPayment = () => {
        const nextStatus: SubscriptionStatus =
            subscription.status === "SUSPENDED" ? "ACTIVE" : "ACTIVE";

        updateSubscription(id, {
            ...subscription,
            status: nextStatus,
            lastPaymentStatus: "SUCCESS",
            lastPaymentDate: new Date().toISOString().split("T")[0],
            autoRenew: true,
            activityLogs: [
                ...subscription.activityLogs,
                {
                    id: `al-${Date.now()}`,
                    type: "PAYMENT",
                    description: "Payment retried successfully and billing status restored.",
                    performedBy: "Admin",
                    timestamp: new Date().toISOString(),
                },
            ],
        });
        toast.success("Payment retried successfully");
    };

    const handleSuspend = () => {
        updateSubscription(id, {
            ...subscription,
            status: "SUSPENDED",
            activityLogs: [
                ...subscription.activityLogs,
                {
                    id: `al-${Date.now()}`,
                    type: "STATUS_CHANGE",
                    description: "Subscription access paused from Control Room.",
                    performedBy: "Admin",
                    timestamp: new Date().toISOString(),
                },
            ],
        });
        toast.info("Subscription paused");
    };

    const handleReactivate = () => {
        updateSubscription(id, {
            ...subscription,
            status: "ACTIVE",
            activityLogs: [
                ...subscription.activityLogs,
                {
                    id: `al-${Date.now()}`,
                    type: "STATUS_CHANGE",
                    description: "Subscription reactivated and tenant access restored.",
                    performedBy: "Admin",
                    timestamp: new Date().toISOString(),
                },
            ],
        });
        toast.success("Subscription reactivated");
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-200">
            <div className="flex flex-col gap-4">
                <Button
                    variant="ghost"
                    className="w-fit p-0 h-auto hover:bg-transparent hover:text-primary"
                    onClick={() => router.push("/billing/subscriptions")}
                >
                    <ArrowLeft className="h-4 w-4 mr-2" /> Back to Subscriptions
                </Button>

                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="h-14 w-14 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold text-xl border border-primary/20">
                            {subscription.companyName.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight flex items-center flex-wrap gap-2">
                                {subscription.companyName}
                                <StatusBadge status={subscription.status} />
                            </h1>
                            <p className="text-muted-foreground text-sm mt-0.5">
                                {subscription.plan} | {subscription.billingCycle} | {formatCurrency(subscription.mrr)}/mo MRR
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <Button variant="outline" onClick={() => setIsEditOpen(true)}>
                            <Settings2 className="h-4 w-4 mr-2" /> Edit
                        </Button>
                        <Button variant="outline" onClick={() => setIsUpgradeOpen(true)}>
                            <TrendingUp className="h-4 w-4 mr-2" /> Change Plan
                        </Button>
                        {subscription.status === "PAST_DUE" && (
                            <Button variant="outline" onClick={handleRetryPayment}>
                                <RefreshCw className="h-4 w-4 mr-2" /> Retry Payment
                            </Button>
                        )}
                        {subscription.status === "ACTIVE" && (
                            <Button variant="outline" onClick={handleSuspend}>
                                <PauseCircle className="h-4 w-4 mr-2" /> Pause
                            </Button>
                        )}
                        {subscription.status === "SUSPENDED" && (
                            <Button variant="outline" onClick={handleReactivate}>
                                <PlayCircle className="h-4 w-4 mr-2" /> Reactivate
                            </Button>
                        )}
                        {subscription.status !== "CANCELLED" && (
                            <Button variant="destructive" onClick={() => setIsCancelOpen(true)}>
                                <XCircle className="h-4 w-4 mr-2" /> Cancel
                            </Button>
                        )}
                    </div>
                </div>
            </div>

            <Tabs defaultValue="overview" className="w-full">
                <TabsList className="bg-muted/50 border p-1 h-auto flex-wrap justify-start">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="plan-modules">Plan & Modules</TabsTrigger>
                    <TabsTrigger value="billing">Billing & Invoices</TabsTrigger>
                    <TabsTrigger value="usage">Usage</TabsTrigger>
                    <TabsTrigger value="activity">Activity Logs</TabsTrigger>
                </TabsList>

                <div className="mt-6 space-y-4">
                    <TabsContent value="overview" className="m-0">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <Card className="md:col-span-2">
                                <CardHeader>
                                    <CardTitle>Subscription Details</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div>
                                            <p className="text-muted-foreground">Company</p>
                                            <p className="font-semibold">{subscription.companyName}</p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">Plan</p>
                                            <p className="font-semibold">{subscription.plan}</p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">Billing Cycle</p>
                                            <p className="font-semibold">{subscription.billingCycle}</p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">Amount</p>
                                            <p className="font-semibold">{formatCurrency(subscription.amount)}</p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">Start Date</p>
                                            <p className="font-semibold">
                                                {new Date(subscription.startDate).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">Renewal Date</p>
                                            <p className="font-semibold">
                                                {new Date(subscription.renewalDate).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">Payment Method</p>
                                            <p className="font-semibold">
                                                {subscription.paymentMethod || "Not specified"}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">Last Payment</p>
                                            <div className="flex items-center gap-2">
                                                <StatusBadge status={subscription.lastPaymentStatus ?? "pending"} />
                                                {subscription.lastPaymentDate && (
                                                    <span className="text-xs text-muted-foreground">
                                                        {new Date(subscription.lastPaymentDate).toLocaleDateString()}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <Separator />

                                    <div className="flex items-center justify-between p-3 rounded-md border bg-muted/20">
                                        <div>
                                            <p className="font-medium text-sm">Auto Renew</p>
                                            <p className="text-xs text-muted-foreground">
                                                Automatically renew the tenant on the next billing date.
                                            </p>
                                        </div>
                                        <Switch
                                            checked={subscription.autoRenew}
                                            onCheckedChange={(value) => {
                                                updateSubscription(id, {
                                                    ...subscription,
                                                    autoRenew: value,
                                                });
                                                appendActivity(
                                                    `Auto-renew ${value ? "enabled" : "disabled"} from the subscription detail view.`,
                                                    "NOTE"
                                                );
                                            }}
                                        />
                                    </div>

                                    {!subscription.autoRenew && subscription.status === "ACTIVE" && (
                                        <div className="text-xs p-2.5 rounded bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-900/50">
                                            This subscription will expire on {new Date(subscription.renewalDate).toLocaleDateString()} and will not auto-renew.
                                        </div>
                                    )}
                                </CardContent>
                            </Card>

                            <div className="space-y-4">
                                <Card>
                                    <CardHeader className="pb-2">
                                        <CardTitle className="text-base">MRR</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-3xl font-bold text-primary">
                                            {formatCurrency(subscription.mrr)}
                                        </p>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            monthly recurring revenue
                                        </p>
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardHeader className="pb-2">
                                        <CardTitle className="text-base">User Seats</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-3xl font-bold">
                                            {subscription.usersUsed}
                                            <span className="text-lg text-muted-foreground font-normal">
                                                {" "}
                                                / {subscription.usersLimit}
                                            </span>
                                        </p>
                                        <p
                                            className={`text-xs mt-1 ${
                                                subscription.usersUsed > subscription.usersLimit
                                                    ? "text-destructive font-medium"
                                                    : "text-muted-foreground"
                                            }`}
                                        >
                                            {subscription.usersUsed > subscription.usersLimit
                                                ? "Seat limit exceeded"
                                                : `${subscription.usersLimit - subscription.usersUsed} seats available`}
                                        </p>
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent value="plan-modules" className="m-0">
                        <Card>
                            <CardHeader>
                                <CardTitle>Plan & Modules</CardTitle>
                                <CardDescription>
                                    Current entitlements and add-ons for this tenant.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div>
                                    <h4 className="text-sm font-medium mb-2 text-muted-foreground">
                                        Enabled Modules ({subscription.modules.length})
                                    </h4>
                                    <div className="flex flex-wrap gap-2">
                                        {subscription.modules.map((module) => (
                                            <span
                                                key={module}
                                                className="rounded-full border bg-background px-3 py-1 text-xs font-medium"
                                            >
                                                {module}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <Separator />

                                <div>
                                    <h4 className="text-sm font-medium mb-2 text-muted-foreground">
                                        Active Add-ons
                                    </h4>
                                    {subscription.addOns.length > 0 ? (
                                        <div className="flex flex-wrap gap-2">
                                            {subscription.addOns.map((addOn) => (
                                                <span
                                                    key={addOn}
                                                    className="rounded-full border bg-muted/20 px-3 py-1 text-xs font-medium"
                                                >
                                                    {addOn}
                                                </span>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
                                            No add-ons are currently attached to this subscription.
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="billing" className="m-0">
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                {[
                                    {
                                        label: "Total Billed",
                                        value: formatCurrency(
                                            subscription.invoices.reduce(
                                                (sum, invoice) => sum + invoice.amount,
                                                0
                                            )
                                        ),
                                        subtitle: "lifetime",
                                    },
                                    {
                                        label: "Paid Invoices",
                                        value: subscription.invoices.filter((invoice) => invoice.status === "PAID").length.toString(),
                                        subtitle: `of ${subscription.invoices.length}`,
                                    },
                                    {
                                        label: "Outstanding",
                                        value: formatCurrency(
                                            subscription.invoices
                                                .filter((invoice) => invoice.status !== "PAID")
                                                .reduce((sum, invoice) => sum + invoice.amount, 0)
                                        ),
                                        subtitle: "open balance",
                                    },
                                ].map((item) => (
                                    <Card key={item.label}>
                                        <CardContent className="pt-4">
                                            <p className="text-sm text-muted-foreground">{item.label}</p>
                                            <p className="text-2xl font-bold">{item.value}</p>
                                            <p className="text-xs text-muted-foreground">{item.subtitle}</p>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>

                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-base">Invoice History</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    {subscription.invoices.length === 0 ? (
                                        <div className="rounded-lg border border-dashed p-6 text-sm text-muted-foreground text-center">
                                            No invoices have been generated for this subscription yet.
                                        </div>
                                    ) : (
                                        <div className="space-y-2">
                                            {subscription.invoices.map((invoice) => (
                                                <div
                                                    key={invoice.id}
                                                    className="flex items-center justify-between p-3 rounded-md border hover:bg-muted/20 transition-colors"
                                                >
                                                    <div>
                                                        <p className="font-medium text-sm">{invoice.invoiceNumber}</p>
                                                        <p className="text-xs text-muted-foreground">
                                                            Due: {new Date(invoice.dueDate).toLocaleDateString()}
                                                        </p>
                                                    </div>
                                                    <div className="flex items-center gap-3">
                                                        <span className="font-semibold tabular-nums">
                                                            {formatCurrency(invoice.amount)}
                                                        </span>
                                                        <StatusBadge status={invoice.status} />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>

                    <TabsContent value="usage" className="m-0">
                        <Card>
                            <CardHeader>
                                <CardTitle>Resource Usage</CardTitle>
                                <CardDescription>
                                    Current period usage vs. plan limits
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <AllUsageBars
                                    usersUsed={subscription.usersUsed}
                                    usersLimit={subscription.usersLimit}
                                    storageUsed={subscription.storageUsed}
                                    storageLimit={subscription.storageLimit}
                                    aiCreditsUsed={subscription.aiCreditsUsed}
                                    aiCreditsLimit={subscription.aiCreditsLimit}
                                    whatsappUsed={subscription.whatsappUsed}
                                    whatsappLimit={subscription.whatsappLimit}
                                />
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="activity" className="m-0">
                        <div className="space-y-4">
                            <div className="flex items-center gap-2">
                                <Activity className="h-4 w-4 text-muted-foreground" />
                                <h3 className="text-lg font-medium">Activity Timeline</h3>
                            </div>

                            <div className="relative border-l border-border ml-4 space-y-4 py-2">
                                {[...subscription.activityLogs].reverse().map((log) => (
                                    <div key={log.id} className="relative pl-6">
                                        <div className="absolute -left-2 top-1 h-4 w-4 rounded-full bg-primary/10 border border-primary/30" />
                                        <div className="p-3 border rounded-lg bg-card hover:bg-muted/20 transition-colors">
                                            <div className="flex items-center justify-between mb-1">
                                                <StatusBadge status={log.type.toLowerCase()} />
                                                <span className="text-xs text-muted-foreground">
                                                    {new Date(log.timestamp).toLocaleString()}
                                                </span>
                                            </div>
                                            <p className="text-sm">{log.description}</p>
                                            <p className="text-xs text-muted-foreground mt-1">
                                                by {log.performedBy}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </TabsContent>
                </div>
            </Tabs>

            <EditSubscriptionModal
                isOpen={isEditOpen}
                onClose={() => setIsEditOpen(false)}
                subscription={subscription}
                onSuccess={(updated) => {
                    updateSubscription(updated.id, updated);
                    setIsEditOpen(false);
                }}
            />
            <UpgradePlanModal
                isOpen={isUpgradeOpen}
                onClose={() => setIsUpgradeOpen(false)}
                subscription={subscription}
                onSuccess={(updated) => {
                    updateSubscription(updated.id, updated);
                    setIsUpgradeOpen(false);
                }}
            />
            <CancelSubscriptionModal
                isOpen={isCancelOpen}
                onClose={() => setIsCancelOpen(false)}
                subscription={subscription}
                onSuccess={(updated) => {
                    updateSubscription(updated.id, updated);
                    setIsCancelOpen(false);
                }}
            />
        </div>
    );
}
