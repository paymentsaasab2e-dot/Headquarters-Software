"use client";

import { useState } from "react";
import { Proposal } from "@/lib/types/proposal";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Loader2, XCircle } from "lucide-react";

interface RejectProposalModalProps {
    proposal: Proposal | null;
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: (updated: Proposal) => void;
}

export function RejectProposalModal({ proposal, isOpen, onClose, onSuccess }: RejectProposalModalProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [reason, setReason] = useState("");
    const [notes, setNotes] = useState("");

    const handleSubmit = async () => {
        if (!reason) {
            toast.error("Please select a reason for rejection.");
            return;
        }

        setIsSubmitting(true);
        
        // Simulate API rejection logging
        setTimeout(() => {
            if (proposal) {
                const updatedProposal: Proposal = {
                    ...proposal,
                    status: "REJECTED",
                };
                
                toast.success("Proposal Marked as Rejected", {
                    description: `Reason: ${reason}`,
                });
                
                onSuccess?.(updatedProposal);
            }
            setIsSubmitting(false);
            onClose();
        }, 800);
    };

    if (!proposal) return null;

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-destructive">
                        <XCircle className="h-5 w-5" />
                        Reject Proposal
                    </DialogTitle>
                    <DialogDescription>
                        Mark {proposal.proposalNumber} as rejected by the client. This will freeze the quote.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label>Reason for Rejection <span className="text-destructive">*</span></Label>
                        <Select value={reason} onValueChange={(v) => setReason(v as string)}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select a reason" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Too Expensive">Pricing / Too Expensive</SelectItem>
                                <SelectItem value="Missing Features">Missing Key Features</SelectItem>
                                <SelectItem value="Chose Competitor">Chose a Competitor</SelectItem>
                                <SelectItem value="Ghosted">Client Ghosted / Unresponsive</SelectItem>
                                <SelectItem value="Timing">Bad Timing / Postponed</SelectItem>
                                <SelectItem value="Other">Other</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Root Cause Notes (Optional)</Label>
                        <Textarea 
                            placeholder="Detail why we lost this deal..." 
                            className="h-24"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                        />
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
                        Cancel
                    </Button>
                    <Button variant="destructive" onClick={handleSubmit} disabled={isSubmitting}>
                        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {isSubmitting ? "Rejecting..." : "Confirm Rejection"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
