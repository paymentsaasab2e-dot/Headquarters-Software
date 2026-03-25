
'use client'

import { useState } from "react";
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

export default function SubscriptionDetailPage({ params }: { params: { id: string } }) {
    const [isUpgradeModalOpen, setUpgradeModalOpen] = useState(false);
    const [isRenewModalOpen, setRenewModalOpen] = useState(false);
    const subscription = subscriptionsData.find((s) => s.id === params.id);

    if (!subscription) {
        notFound();
    }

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
                    <Card>
                        <CardHeader>
                            <CardTitle>Subscription Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid md:grid-cols-2 gap-6">
                                <div>
                                    <h3 className="font-semibold">Company Information</h3>
                                    <p>{subscription.companyName}</p>
                                </div>
                                <div>
                                    <h3 className="font-semibold">Plan Details</h3>
                                    <p>{subscription.plan}</p>
                                </div>
                                <div>
                                    <h3 className="font-semibold">Modules Enabled</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {subscription.modules.map(m => <Badge key={m} variant="secondary">{m}</Badge>)}
                                    </div>
                                </div>
                                <div>
                                    <h3 className="font-semibold">Users Usage</h3>
                                    <p>{subscription.usersUsed} / {subscription.usersLimit}</p>
                                </div>
                            </div>
                            <Separator />
                            <div>
                                <h3 className="font-semibold">Billing History</h3>
                                <p className="text-muted-foreground">No billing history yet.</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Subscription Metrics</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <SubscriptionMetrics usersUsed={subscription.usersUsed} usersLimit={subscription.usersLimit} />
                        </CardContent>
                    </Card>
                </div>
            </div>
            <UpgradeDowngradeModal subscription={subscription} isOpen={isUpgradeModalOpen} onClose={() => setUpgradeModalOpen(false)} />
            <RenewSubscriptionModal subscription={subscription} isOpen={isRenewModalOpen} onClose={() => setRenewModalOpen(false)} />
        </div>
    );
}
