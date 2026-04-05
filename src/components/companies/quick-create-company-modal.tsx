"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const quickCreateCompanySchema = z.object({
  companyName: z.string().min(2, "Company name is required"),
  workspace: z
    .string()
    .min(2, "Workspace is required")
    .regex(/^[a-z0-9-]+$/, "Use lowercase, numbers and hyphens only"),
  contactName: z.string().min(2, "Contact name is required"),
  contactEmail: z.string().email("Valid email is required"),
});

export type QuickCreateCompanyValues = z.infer<typeof quickCreateCompanySchema>;

interface QuickCreateCompanyModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: (values: QuickCreateCompanyValues) => void;
}

export function QuickCreateCompanyModal({ open, onOpenChange, onSuccess }: QuickCreateCompanyModalProps) {
  const form = useForm<QuickCreateCompanyValues>({
    resolver: zodResolver(quickCreateCompanySchema),
    defaultValues: {
      companyName: "",
      workspace: "",
      contactName: "",
      contactEmail: "",
    },
  });

  const handleSubmit = (values: QuickCreateCompanyValues) => {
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
          <DialogTitle>Quick create company</DialogTitle>
          <DialogDescription>
            Create a new customer workspace with minimal details. You can complete the profile later.
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4 pt-2"
          onSubmit={form.handleSubmit(handleSubmit)}
        >
          <div className="space-y-2">
            <Label htmlFor="companyName">Company name</Label>
            <Input
              id="companyName"
              placeholder="Acme Corp"
              {...form.register("companyName")}
            />
            {form.formState.errors.companyName && (
              <p className="text-xs text-destructive">
                {form.formState.errors.companyName.message}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="workspace">Workspace URL</Label>
            <Input
              id="workspace"
              placeholder="acme-corp"
              {...form.register("workspace")}
            />
            <p className="text-xs text-muted-foreground">
              This will be used as the subdomain, e.g. <span className="font-mono">workspace.saasa.app</span>.
            </p>
            {form.formState.errors.workspace && (
              <p className="text-xs text-destructive">
                {form.formState.errors.workspace.message}
              </p>
            )}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="contactName">Primary contact</Label>
              <Input
                id="contactName"
                placeholder="Jane Doe"
                {...form.register("contactName")}
              />
              {form.formState.errors.contactName && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.contactName.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="contactEmail">Contact email</Label>
              <Input
                id="contactEmail"
                type="email"
                placeholder="jane@acme.com"
                {...form.register("contactEmail")}
              />
              {form.formState.errors.contactEmail && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.contactEmail.message}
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
              Create company
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
