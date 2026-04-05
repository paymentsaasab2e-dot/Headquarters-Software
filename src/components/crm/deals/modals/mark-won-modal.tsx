"use client";

import { useState } from "react";
import { toast } from "sonner";
import { CheckCircle2 } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Deal } from "@/lib/types/deal";

interface MarkWonModalProps {
  deal: Deal | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: (deal: Deal) => void;
}

export function MarkWonModal({
  deal,
  open,
  onOpenChange,
  onSuccess,
}: MarkWonModalProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleConfirm = () => {
    setIsLoading(true);
    setTimeout(() => {
      toast.success("Deal moved to won stage.", {
        icon: <CheckCircle2 className="h-4 w-4 text-emerald-500" />,
      });
      setIsLoading(false);
      if (deal) {
        onSuccess?.({ ...deal, stage: "CLOSED_WON" });
      }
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
            You are about to close the "{deal.dealName}" deal for {deal.companyName}.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-900 dark:bg-emerald-950/30">
            <h4 className="mb-2 font-semibold text-emerald-800 dark:text-emerald-400">
              Conversion Summary
            </h4>
            <ul className="space-y-1 text-sm text-emerald-700 dark:text-emerald-500">
              <li>- Deal Value: ${(deal.value / 1000).toFixed(1)}k</li>
              <li>- Owner: {deal.owner}</li>
              <li>- Modules: {deal.modulesInterested?.length || 0} selected</li>
            </ul>
            <p className="mt-4 text-xs text-muted-foreground">
              Proceeding will mark the deal as won and update related frontend customer records when available.
            </p>
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            className="bg-emerald-600 text-white hover:bg-emerald-700"
            onClick={handleConfirm}
            disabled={isLoading}
          >
            {isLoading ? "Updating..." : "Confirm Won Status"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
