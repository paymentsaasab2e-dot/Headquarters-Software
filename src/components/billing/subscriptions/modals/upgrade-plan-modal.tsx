"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { ArrowRight, Info, TrendingDown, TrendingUp } from "lucide-react";

import { Subscription } from "@/lib/types/subscription";
import { mockPlans } from "@/lib/mock/plans-data";
import { buildUpdatedSubscriptionForPlanChange } from "@/lib/billing-utils";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";

interface UpgradePlanModalProps {
    isOpen: boolean;
    onClose: () => void;
    subscription: Subscription | null;
    onSuccess: (updatedSub: Subscription) => void;
}

export function UpgradePlanModal({
    isOpen,
    onClose,
    subscription,
    onSuccess,
}: UpgradePlanModalProps) {
    const [newPlanId, setNewPlanId] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const currentPlan = useMemo(
        () => mockPlans.find((plan) => plan.name === subscription?.plan),
        [subscription]
    );
    const nextPlan = useMemo(
        () => mockPlans.find((plan) => plan.id === newPlanId),
        [newPlanId]
    );

    if (!subscription) {
        return null;
    }

    const updatedPreview = newPlanId
        ? buildUpdatedSubscriptionForPlanChange(subscription, newPlanId)
        : null;

    const currentMonthly =
        subscription.billingCycle === "MONTHLY"
            ? subscription.amount
            : Math.round(subscription.amount / 12);
    const nextMonthly = updatedPreview?.mrr ?? 0;
    const diff = nextMonthly - currentMonthly;
    const isUpgrade = diff >= 0;

    const daysRemaining = Math.max(
        0,
        Math.round(
            (new Date(subscription.renewalDate).getTime() - Date.now()) /
                (1000 * 60 * 60 * 24)
        )
    );
    const totalDays = subscription.billingCycle === "MONTHLY" ? 30 : 365;
    const proratedCredit = Math.round((currentMonthly * daysRemaining) / totalDays);
    const chargeToday = updatedPreview
        ? Math.max(
              0,
              Math.round((nextMonthly * daysRemaining) / totalDays) - proratedCredit
          )
        : 0;

    const handleSubmit = async () => {
        if (!updatedPreview || !nextPlan) {
            return;
        }

        setIsSubmitting(true);
        await new Promise((resolve) => setTimeout(resolve, 700));

        const updatedSubscription: Subscription = {
            ...updatedPreview,
            activityLogs: [
                ...subscription.activityLogs,
                {
                    id: `al-${Date.now()}`,
                    type: isUpgrade ? "UPGRADE" : "DOWNGRADE",
                    description: `Plan changed from ${subscription.plan} to ${nextPlan.name}. Prorated adjustment today: $${chargeToday}.`,
                    performedBy: "Admin",
                    timestamp: new Date().toISOString(),
                },
            ],
        };

        toast.success(isUpgrade ? "Plan upgraded" : "Plan changed", {
            description: `${subscription.companyName} is now on ${nextPlan.name}.`,
        });
        onSuccess(updatedSubscription);
        setIsSubmitting(false);
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Change Plan</DialogTitle>
                    <DialogDescription>
                        Review the plan impact before updating {subscription.companyName}.
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
                    <div className="space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="flex-1 p-4 border rounded-lg bg-muted/30 text-center">
                                <p className="text-xs text-muted-foreground mb-1">Current Plan</p>
                                <p className="font-bold">{subscription.plan}</p>
                                <p className="text-xs text-muted-foreground">
                                    ${currentMonthly}/mo equivalent
                                </p>
                            </div>
                            <ArrowRight className="h-5 w-5 text-muted-foreground shrink-0" />
                            <div className="flex-1 space-y-1.5">
                                <p className="text-xs text-muted-foreground uppercase tracking-wide">
                                    Next Plan
                                </p>
                                <Select value={newPlanId} onValueChange={(value) => setNewPlanId(value || "")}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select plan..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {mockPlans
                                            .filter(
                                                (plan) =>
                                                    plan.status === "ACTIVE" &&
                                                    plan.name !== subscription.plan
                                            )
                                            .map((plan) => (
                                                <SelectItem key={plan.id} value={plan.id}>
                                                    {plan.name}
                                                </SelectItem>
                                            ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        {updatedPreview && nextPlan && (
                            <>
                                <Separator />
                                <div className="space-y-3 text-sm">
                                    <div className="flex items-center justify-between">
                                        <span>Plan direction</span>
                                        <div className="flex items-center gap-2">
                                            {isUpgrade ? (
                                                <TrendingUp className="h-4 w-4 text-emerald-500" />
                                            ) : (
                                                <TrendingDown className="h-4 w-4 text-amber-500" />
                                            )}
                                            <Badge variant={isUpgrade ? "default" : "secondary"}>
                                                {isUpgrade ? "Upgrade" : "Downgrade"}
                                            </Badge>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-muted-foreground">New recurring charge</span>
                                        <span className="font-medium">${updatedPreview.amount.toLocaleString()}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-muted-foreground">MRR equivalent</span>
                                        <span className="font-medium">${updatedPreview.mrr.toLocaleString()}/mo</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-muted-foreground">Days remaining in cycle</span>
                                        <span className="font-medium">{daysRemaining} days</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-muted-foreground">Proration credit</span>
                                        <span className="font-medium text-emerald-600">-${proratedCredit}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-muted-foreground">Charge today</span>
                                        <span className="font-semibold">
                                            {chargeToday > 0 ? `$${chargeToday}` : "Credit applied"}
                                        </span>
                                    </div>
                                </div>

                                <Alert>
                                    <Info className="h-4 w-4" />
                                    <AlertDescription className="text-xs">
                                        Module access, usage limits, and available add-ons will be updated to match the {nextPlan.name} plan.
                                    </AlertDescription>
                                </Alert>
                            </>
                        )}
                    </div>

                    <div className="rounded-xl border bg-muted/20 p-4 space-y-4">
                        <div>
                            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                                Included Modules
                            </p>
                            <div className="mt-3 flex flex-wrap gap-2">
                                {(updatedPreview?.modules ?? subscription.modules).map((module) => (
                                    <span
                                        key={module}
                                        className="rounded-full border bg-background px-2.5 py-1 text-xs font-medium"
                                    >
                                        {module}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <Separator />

                        <div className="space-y-2 text-sm">
                            <div className="flex items-center justify-between">
                                <span className="text-muted-foreground">User seats</span>
                                <span className="font-medium">{updatedPreview?.usersLimit ?? subscription.usersLimit}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-muted-foreground">Storage</span>
                                <span className="font-medium">{updatedPreview?.storageLimit ?? subscription.storageLimit} GB</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-muted-foreground">AI credits</span>
                                <span className="font-medium">{(updatedPreview?.aiCreditsLimit ?? subscription.aiCreditsLimit).toLocaleString()}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-muted-foreground">WhatsApp credits</span>
                                <span className="font-medium">{(updatedPreview?.whatsappLimit ?? subscription.whatsappLimit).toLocaleString()}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={!updatedPreview || isSubmitting}>
                        {isSubmitting ? "Applying..." : "Confirm Change"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
