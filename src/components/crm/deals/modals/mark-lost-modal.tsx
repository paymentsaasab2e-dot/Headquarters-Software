"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Deal } from "@/lib/types/deal";

interface MarkLostModalProps {
    deal: Deal | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess?: (deal: Deal) => void;
}

export function MarkLostModal({ deal, open, onOpenChange, onSuccess }: MarkLostModalProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [reason, setReason] = useState("");

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setTimeout(() => {
            toast.error("Deal marked as Lost", { description: "Reason recorded in history." });
            setIsLoading(false);
            if (deal) onSuccess?.({...deal, stage: "CLOSED_LOST"});
            onOpenChange(false);
        }, 500);
    };

    if (!deal) return null;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Mark Deal as Lost</DialogTitle>
                    <DialogDescription>
                        Close this deal and log the primary reason for standard reporting.
                    </DialogDescription>
                </DialogHeader>
                <form id="lost-form" onSubmit={handleSubmit} className="space-y-4 pt-4">
                    <div className="space-y-2">
                        <Label>Loss Reason *</Label>
                        <Select value={reason} onValueChange={(v) => { if(v) setReason(v) }} required>
                            <SelectTrigger><SelectValue placeholder="Select a reason..." /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="PRICE">Too Expensive</SelectItem>
                                <SelectItem value="COMPETITOR">Lost to Competitor</SelectItem>
                                <SelectItem value="FEATURES">Missing Features</SelectItem>
                                <SelectItem value="TIMING">Timing / Ghosted</SelectItem>
                                <SelectItem value="OTHER">Other</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label>Additional Notes</Label>
                        <Textarea placeholder="Explain why we lost this deal..." className="h-24 resize-none" required />
                    </div>
                </form>
                <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>Cancel</Button>
                    <Button type="submit" form="lost-form" variant="destructive" disabled={isLoading || !reason}>
                        {isLoading ? "Saving..." : "Mark as Lost"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
