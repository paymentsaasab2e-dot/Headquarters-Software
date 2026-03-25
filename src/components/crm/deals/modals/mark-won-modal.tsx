"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Deal } from "@/lib/types/deal";
import { CheckCircle2 } from "lucide-react";

interface MarkWonModalProps {
    deal: Deal | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess?: (deal: Deal) => void;
}

export function MarkWonModal({ deal, open, onOpenChange, onSuccess }: MarkWonModalProps) {
    const [isLoading, setIsLoading] = useState(false);

    const handleConfirm = () => {
        setIsLoading(true);
        setTimeout(() => {
            toast.success("Deal Won! Customer workspace provisioned.", {
                icon: <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            });
            setIsLoading(false);
            if (deal) onSuccess?.({...deal, stage: "CLOSED_WON"});
            onOpenChange(false);
        }, 800);
    };

    if (!deal) return null;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Mark Deal as Won</DialogTitle>
                    <DialogDescription>
                        You are about to close the '{deal.dealName}' deal for {deal.companyName}.
                    </DialogDescription>
                </DialogHeader>
                <div className="py-4">
                    <div className="p-4 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 rounded-lg">
                        <h4 className="font-semibold text-emerald-800 dark:text-emerald-400 mb-2">Conversion Summary</h4>
                        <ul className="text-sm space-y-1 text-emerald-700 dark:text-emerald-500">
                            <li>• Deal Value: ${(deal.value / 1000).toFixed(1)}k</li>
                            <li>• Owner: {deal.owner}</li>
                            <li>• Modules: {deal.modulesInterested?.length || 0} selected</li>
                        </ul>
                        <p className="text-xs text-muted-foreground mt-4">
                            Proceeding will convert this deal into an active Customer Workspace.
                        </p>
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>Cancel</Button>
                    <Button className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={handleConfirm} disabled={isLoading}>
                        {isLoading ? "Provisioning..." : "Confirm & Convert"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
