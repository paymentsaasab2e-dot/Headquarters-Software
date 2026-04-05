"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { Subscription } from "@/lib/types/subscription";
import { mockPlans } from "@/lib/mock/plans-data";
import {
    calculateSubscriptionAmount,
    getPlanCapacity,
} from "@/lib/mock/company-workspace-data";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";

interface EditSubscriptionModalProps {
    isOpen: boolean;
    onClose: () => void;
    subscription: Subscription | null;
    onSuccess: (subscription: Subscription) => void;
}

export function EditSubscriptionModal({
    isOpen,
    onClose,
    subscription,
    onSuccess,
}: EditSubscriptionModalProps) {
    const [planId, setPlanId] = useState("");
    const [billingCycle, setBillingCycle] = useState<"MONTHLY" | "YEARLY">("MONTHLY");
    const [usersLimit, setUsersLimit] = useState(10);
    const [autoRenew, setAutoRenew] = useState(true);
    const [paymentMethod, setPaymentMethod] = useState("");
    const [selectedAddOns, setSelectedAddOns] = useState<string[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (!isOpen || !subscription) {
            return;
        }

        setPlanId(subscription.planId ?? mockPlans.find((plan) => plan.name === subscription.plan)?.id ?? "");
        setBillingCycle(subscription.billingCycle);
        setUsersLimit(subscription.usersLimit);
        setAutoRenew(subscription.autoRenew);
        setPaymentMethod(subscription.paymentMethod ?? "");
        setSelectedAddOns(subscription.addOns);
    }, [isOpen, subscription]);

    const availablePlans = useMemo(
        () => mockPlans.filter((plan) => plan.status === "ACTIVE"),
        []
    );
    const selectedPlan = availablePlans.find((plan) => plan.id === planId);
    const selectedPlanAddOns = selectedPlan?.addOns ?? [];
    const capacities = getPlanCapacity(selectedPlan?.name ?? subscription?.plan ?? "Growth");
    const pricing = calculateSubscriptionAmount(
        selectedPlan?.name ?? subscription?.plan ?? "Growth",
        billingCycle,
        Math.max(usersLimit, subscription?.usersUsed ?? 0),
        selectedAddOns
    );

    const handleToggleAddOn = (name: string) => {
        setSelectedAddOns((previous) =>
            previous.includes(name)
                ? previous.filter((value) => value !== name)
                : [...previous, name]
        );
    };

    const handleClose = () => {
        setIsSubmitting(false);
        onClose();
    };

    const handleSave = async () => {
        if (!subscription || !selectedPlan) {
            return;
        }

        setIsSubmitting(true);
        await new Promise((resolve) => setTimeout(resolve, 500));

        const nextUsersLimit = Math.max(usersLimit, subscription.usersUsed);
        const nextPricing = calculateSubscriptionAmount(
            selectedPlan.name,
            billingCycle,
            nextUsersLimit,
            selectedAddOns
        );
        const nextCapacities = getPlanCapacity(selectedPlan.name);

        const updatedSubscription: Subscription = {
            ...subscription,
            plan: selectedPlan.name,
            planId: selectedPlan.id,
            modules: [...selectedPlan.modulesIncluded],
            addOns: selectedAddOns,
            billingCycle,
            usersLimit: nextUsersLimit,
            storageLimit: nextCapacities.storageLimit,
            aiCreditsLimit: nextCapacities.aiCreditsLimit,
            whatsappLimit: nextCapacities.whatsappLimit,
            amount: nextPricing.amount,
            mrr: nextPricing.mrr,
            autoRenew,
            paymentMethod: paymentMethod || undefined,
            activityLogs: [
                ...subscription.activityLogs,
                {
                    id: `al-${Date.now()}`,
                    type: "NOTE",
                    description: `Subscription settings updated in Control Room. Plan ${subscription.plan} -> ${selectedPlan.name}, billing ${subscription.billingCycle} -> ${billingCycle}.`,
                    performedBy: "Admin",
                    timestamp: new Date().toISOString(),
                },
            ],
        };

        toast.success("Subscription updated", {
            description: `${updatedSubscription.companyName} is now set to ${updatedSubscription.plan}.`,
        });
        onSuccess(updatedSubscription);
        setIsSubmitting(false);
        handleClose();
    };

    if (!subscription) {
        return null;
    }

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Edit Subscription</DialogTitle>
                    <DialogDescription>
                        Adjust billing, seats, and add-ons for {subscription.companyName}.
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
                    <div className="space-y-5">
                        <div className="space-y-1.5">
                            <Label>Plan</Label>
                            <Select value={planId} onValueChange={(value) => setPlanId(value || "")}>
                                <SelectTrigger><SelectValue placeholder="Select a plan" /></SelectTrigger>
                                <SelectContent>
                                    {availablePlans.map((plan) => (
                                        <SelectItem key={plan.id} value={plan.id}>
                                            {plan.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label>Billing Cycle</Label>
                                <Select value={billingCycle} onValueChange={(value) => setBillingCycle(value as "MONTHLY" | "YEARLY")}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="MONTHLY">Monthly</SelectItem>
                                        <SelectItem value="YEARLY">Yearly</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-1.5">
                                <Label>User Seats</Label>
                                <Input
                                    type="number"
                                    min={subscription.usersUsed}
                                    value={usersLimit}
                                    onChange={(event) => setUsersLimit(Number(event.target.value))}
                                />
                                <p className="text-xs text-muted-foreground">
                                    Current usage: {subscription.usersUsed} seats
                                </p>
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <Label>Payment Method Display</Label>
                            <Input
                                value={paymentMethod}
                                onChange={(event) => setPaymentMethod(event.target.value)}
                                placeholder="e.g. Visa ending 4242"
                            />
                        </div>

                        <div className="flex items-center justify-between rounded-lg border p-4">
                            <div>
                                <p className="font-medium">Auto Renew</p>
                                <p className="text-sm text-muted-foreground">
                                    Renew this subscription automatically on the renewal date.
                                </p>
                            </div>
                            <Switch checked={autoRenew} onCheckedChange={setAutoRenew} />
                        </div>

                        <div className="space-y-3">
                            <Label>Add-ons</Label>
                            {selectedPlanAddOns.length === 0 ? (
                                <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
                                    This plan does not expose additional add-ons in the current frontend catalog.
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {selectedPlanAddOns.map((addOn) => (
                                        <label
                                            key={addOn.id}
                                            className="flex items-start gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted/40"
                                        >
                                            <Checkbox
                                                checked={selectedAddOns.includes(addOn.name)}
                                                onCheckedChange={() => handleToggleAddOn(addOn.name)}
                                            />
                                            <div className="space-y-1">
                                                <p className="font-medium">{addOn.name}</p>
                                                <p className="text-sm text-muted-foreground">
                                                    ${addOn.price} {addOn.unit}
                                                </p>
                                            </div>
                                        </label>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="rounded-xl border bg-muted/20 p-4 space-y-4">
                        <div>
                            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                                Preview
                            </p>
                            <p className="mt-2 text-xl font-semibold">
                                {selectedPlan?.name ?? subscription.plan}
                            </p>
                            <p className="text-sm text-muted-foreground">
                                {billingCycle === "MONTHLY" ? "Monthly billing" : "Yearly billing"}
                            </p>
                        </div>

                        <Separator />

                        <div className="space-y-2 text-sm">
                            <div className="flex items-center justify-between">
                                <span className="text-muted-foreground">Charge this cycle</span>
                                <span className="font-medium">${pricing.amount.toLocaleString()}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-muted-foreground">MRR equivalent</span>
                                <span className="font-medium">${pricing.mrr.toLocaleString()}/mo</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-muted-foreground">Included seats</span>
                                <span className="font-medium">{Math.max(usersLimit, subscription.usersUsed)}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-muted-foreground">Storage limit</span>
                                <span className="font-medium">{capacities.storageLimit} GB</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-muted-foreground">AI credits</span>
                                <span className="font-medium">{capacities.aiCreditsLimit.toLocaleString()}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-muted-foreground">WhatsApp credits</span>
                                <span className="font-medium">{capacities.whatsappLimit.toLocaleString()}</span>
                            </div>
                        </div>

                        <Separator />

                        <div className="space-y-2">
                            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                                Enabled Modules
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {(selectedPlan?.modulesIncluded ?? subscription.modules).map((module) => (
                                    <span
                                        key={module}
                                        className="rounded-full border bg-background px-2.5 py-1 text-xs font-medium"
                                    >
                                        {module}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={handleClose}>Cancel</Button>
                    <Button onClick={handleSave} disabled={!selectedPlan || isSubmitting}>
                        {isSubmitting ? "Saving..." : "Save Changes"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
