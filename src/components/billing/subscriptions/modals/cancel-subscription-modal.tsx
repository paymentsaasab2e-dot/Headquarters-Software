"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Subscription } from "@/lib/types/subscription";
import { toast } from "sonner";
import { AlertTriangle } from "lucide-react";

const CANCEL_REASONS = [
    "Switching to a competitor",
    "Feature not meeting needs",
    "Too expensive",
    "Business closing / downsizing",
    "Technical issues",
    "Other",
];

interface CancelSubscriptionModalProps {
    isOpen: boolean;
    onClose: () => void;
    subscription: Subscription | null;
    onSuccess: (updatedSub: Subscription) => void;
}

export function CancelSubscriptionModal({ isOpen, onClose, subscription, onSuccess }: CancelSubscriptionModalProps) {
    const [reason, setReason] = useState("");
    const [notes, setNotes] = useState("");
    const [timing, setTiming] = useState<"immediate" | "end_of_period">("end_of_period");
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!subscription) return null;

    const handleCancel = async () => {
        if (!reason) return;
        setIsSubmitting(true);
        await new Promise(r => setTimeout(r, 1000));
        const updated: Subscription = {
            ...subscription,
            status: "CANCELLED",
            autoRenew: false,
            activityLogs: [
                ...subscription.activityLogs,
                {
                    id: `al-${Date.now()}`,
                    type: "CANCEL" as const,
                    description: `Subscription cancelled. Reason: ${reason}. Timing: ${timing === "immediate" ? "Immediately" : "End of current period"}.`,
                    performedBy: "Admin",
                    timestamp: new Date().toISOString(),
                },
            ],
        };
        toast.success("Subscription Cancelled", {
            description: timing === "immediate" ? "Effects immediately." : `Continues until ${new Date(subscription.renewalDate).toLocaleDateString()}.`
        });
        onSuccess(updated);
        setIsSubmitting(false);
        handleClose();
    };

    const handleClose = () => {
        setReason(""); setNotes(""); setTiming("end_of_period");
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle className="text-destructive">Cancel Subscription</DialogTitle>
                    <DialogDescription>Cancel {subscription.companyName}'s subscription to {subscription.plan}.</DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    <Alert variant="destructive">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertDescription>
                            This action cannot be undone. The tenant will lose access to all modules.
                        </AlertDescription>
                    </Alert>

                    <div className="space-y-2">
                        <Label>Cancellation Timing</Label>
                        <RadioGroup value={timing} onValueChange={(v: "immediate" | "end_of_period") => setTiming(v)}>
                            <div className="flex items-center space-x-2 p-3 border rounded-md">
                                <RadioGroupItem value="end_of_period" id="eop" />
                                <Label htmlFor="eop" className="cursor-pointer flex-1">
                                    <span className="font-medium">End of Period</span>
                                    <p className="text-xs text-muted-foreground">Access until {new Date(subscription.renewalDate).toLocaleDateString()}</p>
                                </Label>
                            </div>
                            <div className="flex items-center space-x-2 p-3 border rounded-md border-destructive/30">
                                <RadioGroupItem value="immediate" id="imm" />
                                <Label htmlFor="imm" className="cursor-pointer flex-1">
                                    <span className="font-medium">Immediately</span>
                                    <p className="text-xs text-muted-foreground">Access revoked right now</p>
                                </Label>
                            </div>
                        </RadioGroup>
                    </div>

                    <div className="space-y-2">
                        <Label>Reason <span className="text-destructive">*</span></Label>
                        <Select value={reason} onValueChange={(val) => setReason(val || "")}>
                            <SelectTrigger><SelectValue placeholder="Select a reason..." /></SelectTrigger>
                            <SelectContent>
                                {CANCEL_REASONS.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Additional Notes</Label>
                        <Textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Optional: any context for this cancellation..." rows={3} />
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={handleClose}>Keep Subscription</Button>
                    <Button variant="destructive" onClick={handleCancel} disabled={!reason || isSubmitting}>
                        {isSubmitting ? "Cancelling..." : "Confirm Cancel"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
