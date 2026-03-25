
'use client'

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Proposal } from "@/lib/types/proposal";

export const ConvertToSubscriptionModal = ({ proposal, isOpen, onClose }: { proposal: Proposal | null, isOpen: boolean, onClose: () => void }) => {
    if (!proposal) return null;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Convert to Subscription</DialogTitle>
                    <DialogDescription>This will create a new subscription based on the proposal.</DialogDescription>
                </DialogHeader>
                <div className="py-4 space-y-4">
                    <p><strong>Company:</strong> {proposal.companyName}</p>
                    <p><strong>Plan:</strong> {proposal.plan}</p>
                    <p><strong>Modules:</strong> {proposal.modules.join(", ")}</p>
                    <p><strong>Users:</strong> {proposal.usersCount}</p>
                    <p><strong>Billing Cycle:</strong> {proposal.billingCycle}</p>
                    <p><strong>Total:</strong> ${proposal.total.toLocaleString()}</p>
                </div>
                <DialogFooter>
                    <Button onClick={onClose}>Cancel</Button>
                    <Button>Convert to Subscription</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};
