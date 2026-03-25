"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Subscription } from "@/lib/types/subscription";
import { toast } from "sonner";
import { ArrowRight, TrendingUp, TrendingDown, Info } from "lucide-react";

const PLANS = [
    { id: "plan-1", name: "Starter", monthly: 49, yearly: 490 },
    { id: "plan-2", name: "Growth", monthly: 149, yearly: 1490 },
    { id: "plan-3", name: "Enterprise", monthly: 499, yearly: 4990 },
];

interface UpgradePlanModalProps {
    isOpen: boolean;
    onClose: () => void;
    subscription: Subscription | null;
    onSuccess: (updatedSub: Subscription) => void;
}

export function UpgradePlanModal({ isOpen, onClose, subscription, onSuccess }: UpgradePlanModalProps) {
    const [newPlanId, setNewPlanId] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!subscription) return null;

    const currentPlan = PLANS.find(p => p.name === subscription.plan);
    const newPlan = PLANS.find(p => p.id === newPlanId);

    const currentMonthly = subscription.billingCycle === "MONTHLY" ? subscription.amount : Math.round(subscription.amount / 12);
    const newMonthly = newPlan ? (subscription.billingCycle === "MONTHLY" ? newPlan.monthly : Math.round(newPlan.yearly / 12)) : 0;
    const diff = newMonthly - currentMonthly;

    const daysRemaining = Math.max(0, Math.round((new Date(subscription.renewalDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)));
    const totalDays = subscription.billingCycle === "MONTHLY" ? 30 : 365;
    const proratedCredit = Math.round((currentMonthly * daysRemaining) / totalDays);
    const chargeToday = newPlan ? Math.max(0, Math.round((newMonthly * daysRemaining) / totalDays) - proratedCredit) : 0;

    const isUpgrade = diff > 0;
    const isDowngrade = diff < 0;

    const handleSubmit = async () => {
        if (!newPlan) return;
        setIsSubmitting(true);
        await new Promise(r => setTimeout(r, 1000));
        const updated: Subscription = {
            ...subscription,
            plan: newPlan.name,
            planId: newPlan.id,
            amount: subscription.billingCycle === "MONTHLY" ? newPlan.monthly : newPlan.yearly,
            mrr: subscription.billingCycle === "MONTHLY" ? newPlan.monthly : Math.round(newPlan.yearly / 12),
            activityLogs: [
                ...subscription.activityLogs,
                {
                    id: `al-${Date.now()}`,
                    type: isUpgrade ? "UPGRADE" as const : "DOWNGRADE" as const,
                    description: `Plan changed from ${subscription.plan} to ${newPlan.name}. Charged $${chargeToday} today.`,
                    performedBy: "Admin",
                    timestamp: new Date().toISOString(),
                },
            ],
        };
        toast.success(isUpgrade ? "Plan Upgraded" : "Plan Downgraded", { description: `Now on ${newPlan.name}. $${chargeToday} charged today.` });
        onSuccess(updated);
        setIsSubmitting(false);
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Change Plan</DialogTitle>
                    <DialogDescription>Change the subscription plan for {subscription.companyName}.</DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    <div className="flex items-center gap-3">
                        <div className="flex-1 p-3 border rounded-lg bg-muted/30 text-center">
                            <p className="text-xs text-muted-foreground mb-1">Current Plan</p>
                            <p className="font-bold">{subscription.plan}</p>
                            <p className="text-xs text-muted-foreground">${currentMonthly}/mo</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground shrink-0" />
                        <div className="flex-1">
                            <Select value={newPlanId} onValueChange={(val) => setNewPlanId(val || "")}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select plan..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {PLANS.filter(p => p.name !== subscription.plan).map(p => (
                                        <SelectItem key={p.id} value={p.id}>
                                            {p.name} — ${p.monthly}/mo
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {newPlan && (
                        <>
                            <Separator />
                            <div className="space-y-3">
                                <div className="flex items-center justify-between text-sm">
                                    <span>Plan change</span>
                                    <div className="flex items-center gap-1">
                                        {isUpgrade ? <TrendingUp className="h-4 w-4 text-emerald-500" /> : <TrendingDown className="h-4 w-4 text-amber-500" />}
                                        <Badge variant={isUpgrade ? "default" : "secondary"}>{isUpgrade ? "Upgrade" : "Downgrade"}</Badge>
                                    </div>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Days remaining</span>
                                    <span className="font-medium">{daysRemaining} days</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Proration credit</span>
                                    <span className="font-medium text-emerald-600">-${proratedCredit}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">New plan (prorated)</span>
                                    <span className="font-medium">${Math.round(newMonthly * daysRemaining / totalDays)}</span>
                                </div>
                                <Separator />
                                <div className="flex justify-between font-semibold">
                                    <span>Charged today</span>
                                    <span className={chargeToday > 0 ? "text-foreground" : "text-emerald-600"}>
                                        {chargeToday > 0 ? `$${chargeToday}` : "Credit applied"}
                                    </span>
                                </div>
                            </div>

                            <Alert>
                                <Info className="h-4 w-4" />
                                <AlertDescription className="text-xs">
                                    {chargeToday > 0
                                        ? `You will be charged $${chargeToday} today. Future billing will be $${newMonthly}/mo.`
                                        : `A credit will be applied to your next invoice.`}
                                </AlertDescription>
                            </Alert>
                        </>
                    )}
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={!newPlanId || isSubmitting}>
                        {isSubmitting ? "Processing..." : "Confirm Change"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
