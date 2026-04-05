"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const quickCreatePlanSchema = z.object({
  name: z.string().min(2, "Plan name is required"),
  code: z.string().min(2, "Plan code is required").toUpperCase(),
  monthlyPrice: z
    .number()
    .nonnegative("Enter a valid amount"),
  yearlyPrice: z
    .number()
    .nonnegative("Enter a valid amount"),
});

export type QuickCreatePlanValues = z.infer<typeof quickCreatePlanSchema>;

interface QuickCreatePlanModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: (values: QuickCreatePlanValues) => void;
}

export function QuickCreatePlanModal({ open, onOpenChange, onSuccess }: QuickCreatePlanModalProps) {
  const form = useForm<QuickCreatePlanValues>({
    resolver: zodResolver(quickCreatePlanSchema),
    defaultValues: {
      name: "",
      code: "",
      monthlyPrice: 0,
      yearlyPrice: 0,
    },
  });

  const handleSubmit = (values: QuickCreatePlanValues) => {
    onSuccess?.(values);
    onOpenChange(false);
    form.reset();
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Quick create plan</DialogTitle>
          <DialogDescription>
            Define a simple subscription plan. You can configure advanced settings later.
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4 pt-2"
          onSubmit={form.handleSubmit(handleSubmit)}
        >
          <div className="space-y-2">
            <Label htmlFor="name">Plan name</Label>
            <Input
              id="name"
              placeholder="Pro"
              {...form.register("name")}
            />
            {form.formState.errors.name && (
              <p className="text-xs text-destructive">
                {form.formState.errors.name.message}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="code">Plan code</Label>
            <Input
              id="code"
              placeholder="PRO"
              {...form.register("code")}
            />
            {form.formState.errors.code && (
              <p className="text-xs text-destructive">
                {form.formState.errors.code.message}
              </p>
            )}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="monthlyPrice">Monthly price (USD)</Label>
              <Input
                id="monthlyPrice"
                type="number"
                min={0}
                step="0.01"
                placeholder="99"
                {...form.register("monthlyPrice", { valueAsNumber: true })}
              />
              {form.formState.errors.monthlyPrice && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.monthlyPrice.message as string}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="yearlyPrice">Yearly price (USD)</Label>
              <Input
                id="yearlyPrice"
                type="number"
                min={0}
                step="0.01"
                placeholder="999"
                {...form.register("yearlyPrice", { valueAsNumber: true })}
              />
              {form.formState.errors.yearlyPrice && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.yearlyPrice.message as string}
                </p>
              )}
            </div>
          </div>
          <DialogFooter className="mt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              Create plan
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
