'use client'

import { useState, use } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { subscriptionsData } from "@/lib/mock/subscriptions-data";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SubscriptionMetrics } from "@/components/subscriptions/subscription-metrics";
import { UpgradeDowngradeModal } from "@/components/subscriptions/upgrade-downgrade-modal";
import { RenewSubscriptionModal } from "@/components/subscriptions/renew-subscription-modal";
import { Subscription } from "@/lib/types/subscription";
import { format } from "date-fns";

export default function SubscriptionDetailPage({ params }: { params: Promise<{ id: string }> | { id: string } }) {
    // Handling Next.js 15+ async params safely if it's a promise, or fallback for plain object
    const resolvedParams = params instanceof Promise ? use(params) : params;
    
    const [subscription, setSubscription] = useState<Subscription | undefined>(() => 
        subscriptionsData.find((s) => s.id === resolvedParams.id)
    );

    const [isUpgradeModalOpen, setUpgradeModalOpen] = useState(false);
    const [isRenewModalOpen, setRenewModalOpen] = useState(false);

    if (!subscription) {
        notFound();
    }

    const handleUpgradeConfirm = (id: string, updates: Partial<Subscription>) => {
        setSubscription(prev => {
            if (!prev) return prev;
            const newLog = {
                id: `al-${Date.now()}`,
                type: "PLAN_CHANGE" as any,
                description: `Plan updated to ${updates.plan}.`,
                performedBy: "Admin",
                timestamp: new Date().toISOString()
            };
            return { ...prev, ...updates, activityLogs: [newLog, ...prev.activityLogs] };
        });
    };

    const handleRenewConfirm = (id: string) => {
        setSubscription(prev => {
            if (!prev) return prev;
            let newStatus = prev.status;
            if (prev.status === "PAST_DUE" || prev.status === "TRIAL") newStatus = "ACTIVE";
            const newLog = {
                id: `al-${Date.now()}`,
                type: "RENEWAL" as any,
                description: "Subscription renewed manually.",
                performedBy: "Admin",
                timestamp: new Date().toISOString()
            };
            return { ...prev, status: newStatus as any, activityLogs: [newLog, ...prev.activityLogs] };
        });
    };

    const getStatusBadgeVariant = (status: string) => {
        const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
            ACTIVE: "default",
            TRIAL: "secondary",
            PAST_DUE: "destructive",
            SUSPENDED: "outline",
            CANCELLED: "secondary",
        };
        return variants[status] || "default";
    };

    return (
        <div className="space-y-6">
            <PageHeader
                title={`Subscription #${subscription.id}`}
                description={`For ${subscription.companyName}`}
                action={
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={() => setUpgradeModalOpen(true)}>Upgrade/Downgrade</Button>
                        <Button onClick={() => setRenewModalOpen(true)}>Renew Subscription</Button>
                    </div>
                }
            />
            
            <div className="grid gap-6 md:grid-cols-3">
                <div className="md:col-span-2 space-y-6">
                    {/* OVERVIEW */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Overview</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                                <div>
                                    <h3 className="text-sm font-semibold text-muted-foreground mb-1">Plan</h3>
                                    <p className="font-medium text-lg">{subscription.plan}</p>
                                </div>
                                <div>
                                    <h3 className="text-sm font-semibold text-muted-foreground mb-1">Status</h3>
                                    <Badge variant={getStatusBadgeVariant(subscription.status)}>{subscription.status}</Badge>
                                </div>
                                <div>
                                    <h3 className="text-sm font-semibold text-muted-foreground mb-1">Billing Cycle</h3>
                                    <p className="font-medium">{subscription.billingCycle}</p>
                                </div>
                                <div>
                                    <h3 className="text-sm font-semibold text-muted-foreground mb-1">Renewal Date</h3>
                                    <p className="font-medium">{format(new Date(subscription.renewalDate), 'MMM d, yyyy')}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* MODULES ENABLED */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Modules Enabled</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-wrap gap-2">
                                {subscription.modules.map(m => (
                                    <Badge key={m} variant="secondary" className="px-3 py-1.5">{m}</Badge>
                                ))}
                                {subscription.addOns.map(a => (
                                    <Badge key={a} variant="outline" className="px-3 py-1.5 border-primary/20 text-primary">{a}</Badge>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    {/* ACTIVITY TIMELINE */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Activity Timeline</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {subscription.activityLogs.length > 0 ? (
                                <div className="space-y-4">
                                    {subscription.activityLogs.map((log) => (
                                        <div key={log.id} className="flex gap-4 border-l-2 pl-4 border-muted py-2 relative">
                                            <div className="absolute w-2.5 h-2.5 rounded-full bg-primary/40 -left-[9px] top-4 border-2 border-background"></div>
                                            <div className="flex-1 space-y-1">
                                                <p className="text-sm font-medium">{log.description}</p>
                                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                                    <Badge variant="outline" className="text-[10px] uppercase font-semibold h-4 leading-3 px-1">{log.type.replace('_', ' ')}</Badge>
                                                    <span>By {log.performedBy}</span>
                                                    <span>•</span>
                                                    <span>{format(new Date(log.timestamp), 'MMM d, yyyy h:mm a')}</span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm text-muted-foreground py-4 text-center">No recent activity.</p>
                            )}
                        </CardContent>
                    </Card>

                    {/* INVOICE HISTORY */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Invoice History</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {subscription.invoices.length > 0 ? (
                                <div className="rounded-md border overflow-hidden">
                                    <div className="grid grid-cols-4 bg-muted/50 p-3 text-xs font-medium uppercase text-muted-foreground">
                                        <div>Invoice</div>
                                        <div>Amount</div>
                                        <div>Due Date</div>
                                        <div>Status</div>
                                    </div>
                                    <div className="divide-y">
                                        {subscription.invoices.map((inv) => (
                                            <div key={inv.id} className="grid grid-cols-4 p-3 text-sm items-center">
                                                <div className="font-medium">{inv.invoiceNumber}</div>
                                                <div>${inv.amount.toLocaleString()}</div>
                                                <div>{format(new Date(inv.dueDate), 'MMM d, yyyy')}</div>
                                                <div>
                                                    <Badge variant={inv.status === 'PAID' ? 'default' : inv.status === 'OVERDUE' ? 'destructive' : 'secondary'}>
                                                        {inv.status}
                                                    </Badge>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <p className="text-sm text-muted-foreground py-4 text-center">No invoices generated yet.</p>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* SIDEBAR METRICS */}
                <div className="space-y-6 md:sticky md:top-6 self-start">
                    <Card>
                        <CardHeader>
                            <CardTitle>Usage Metrics</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <SubscriptionMetrics usersUsed={subscription.usersUsed} usersLimit={subscription.usersLimit} />
                        </CardContent>
                    </Card>
                </div>
            </div>

            <UpgradeDowngradeModal 
                subscription={subscription} 
                isOpen={isUpgradeModalOpen} 
                onClose={() => setUpgradeModalOpen(false)} 
                onConfirm={handleUpgradeConfirm}
            />
            
            <RenewSubscriptionModal 
                subscription={subscription} 
                isOpen={isRenewModalOpen} 
                onClose={() => setRenewModalOpen(false)} 
                onConfirm={handleRenewConfirm}
            />
        </div>
    );
}
