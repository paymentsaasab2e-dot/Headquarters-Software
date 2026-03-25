
'use client'

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Subscription } from "@/lib/types/subscription";

export const RenewSubscriptionModal = ({ subscription, isOpen, onClose }: { subscription: Subscription | null, isOpen: boolean, onClose: () => void }) => {
    if (!subscription) return null;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Renew Subscription</DialogTitle>
                    <DialogDescription>Confirm the details to renew the subscription.</DialogDescription>
                </DialogHeader>
                <div className="py-4 space-y-4">
                    <p><strong>Current Plan:</strong> {subscription.plan}</p>
                    <p><strong>Billing Cycle:</strong> {subscription.billingCycle}</p>
                    <p><strong>Renewal Amount:</strong> ${subscription.amount.toLocaleString()}</p>
                    <p><strong>Renewal Date:</strong> {new Date(subscription.renewalDate).toLocaleDateString()}</p>
                </div>
                <DialogFooter>
                    <Button onClick={onClose}>Cancel</Button>
                    <Button>Renew Subscription</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};
