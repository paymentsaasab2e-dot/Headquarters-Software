"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { Loader2, DollarSign, Users, Briefcase, FileText } from "lucide-react";
import { Proposal } from "@/lib/types/proposal";
import { Lead } from "@/lib/types/lead";
import { createProposalFromLead } from "@/lib/crm-utils";

const formSchema = z.object({
  companyName: z.string().min(2, "Company name is required"),
  dealId: z.string().optional(),
  proposalTitle: z.string().min(2, "Title is required"),
  plan: z.string().min(1, "Plan is required"),
  modules: z.array(z.string()).min(1, "Select at least one module"),
  usersCount: z.number().min(1, "Must have at least 1 user"),
  billingCycle: z.enum(["MONTHLY", "YEARLY"]),
  baseAmount: z.number().min(0),
  discount: z.number().min(0),
  tax: z.number().min(0),
  validUntil: z.string().min(1, "Validity date is required"),
  internalNotes: z.string().optional(),
  terms: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

const AVAILABLE_MODULES = [
    "Recruitment",
    "Employee Management",
    "Payroll",
    "LMS",
    "Analytics",
    "Job Portal",
    "Time & Attendance"
];

interface CreateProposalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (proposal: Proposal) => void;
  initialProposal?: Proposal | null;
  initialLead?: Lead | null;
}

function getDefaultValues(initialProposal?: Proposal | null, initialLead?: Lead | null): FormValues {
  if (initialProposal) {
    return {
      companyName: initialProposal.companyName,
      dealId: initialProposal.dealId,
      proposalTitle: `${initialProposal.companyName} subscription proposal`,
      plan: initialProposal.plan,
      modules: initialProposal.modules,
      usersCount: initialProposal.usersCount,
      billingCycle: initialProposal.billingCycle,
      baseAmount: initialProposal.amount,
      discount: initialProposal.discount,
      tax: initialProposal.tax,
      validUntil: initialProposal.validUntil,
      internalNotes: "",
      terms: "Standard 30-day payment terms apply. Confidentiality agreement active.",
    };
  }

  if (initialLead) {
    const proposal = createProposalFromLead(initialLead);
    return {
      companyName: proposal.companyName,
      dealId: proposal.dealId,
      proposalTitle: `${proposal.companyName} commercial proposal`,
      plan: proposal.plan,
      modules: proposal.modules,
      usersCount: proposal.usersCount,
      billingCycle: proposal.billingCycle,
      baseAmount: proposal.amount,
      discount: proposal.discount,
      tax: proposal.tax,
      validUntil: proposal.validUntil,
      internalNotes: `Generated from CRM lead ${initialLead.leadName}.`,
      terms: "Standard 30-day payment terms apply. Confidentiality agreement active.",
    };
  }

  return {
    companyName: "",
    dealId: "",
    proposalTitle: "",
    plan: "",
    modules: [],
    usersCount: 1,
    billingCycle: "MONTHLY",
    baseAmount: 0,
    discount: 0,
    tax: 0,
    validUntil: "",
    internalNotes: "",
    terms: "Standard 30-day payment terms apply. Confidentiality agreement active.",
  };
}

export function CreateProposalModal({ isOpen, onClose, onSuccess, initialProposal, initialLead }: CreateProposalModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: getDefaultValues(initialProposal, initialLead),
  });

  const { watch, setValue, formState: { errors } } = form;

  // Auto calculation logic
  const baseAmount = watch("baseAmount") || 0;
  const discount = watch("discount") || 0;
  const tax = watch("tax") || 0;
  const finalAmount = (baseAmount - discount) + tax;

  useEffect(() => {
      if (isOpen) {
          form.reset(getDefaultValues(initialProposal, initialLead));
      } else {
          form.reset(getDefaultValues(null, null));
      }
  }, [isOpen, form, initialLead, initialProposal]);

  const onSubmit = async (data: FormValues) => {
    setIsSubmitting(true);
    
    // Simulate API delay
    setTimeout(() => {
        const nextProposal: Proposal = {
            id: initialProposal?.id || Math.random().toString(36).substr(2, 9),
            proposalNumber: initialProposal?.proposalNumber || `PROP-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
            companyName: data.companyName,
            dealId: data.dealId || "",
            plan: data.plan,
            modules: data.modules,
            usersCount: data.usersCount,
            billingCycle: data.billingCycle,
            amount: data.baseAmount,
            discount: data.discount,
            tax: data.tax,
            total: finalAmount,
            validUntil: data.validUntil,
            status: initialProposal?.status || "DRAFT",
            createdAt: initialProposal?.createdAt || new Date().toISOString().split('T')[0],
            createdBy: initialProposal?.createdBy || initialLead?.owner || "Current User",
        };

        toast.success(initialProposal ? "Proposal updated successfully" : "Proposal created successfully", {
            description: `${initialProposal ? "Saved changes for" : "Draft saved for"} ${data.companyName}.`
        });
        
        onSuccess?.(nextProposal);
        setIsSubmitting(false);
        onClose();
    }, 800);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[700px] p-0 overflow-hidden flex flex-col max-h-[90vh]">
        <DialogHeader className="px-6 py-4 border-b bg-muted/30 shrink-0">
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            Create New Proposal
          </DialogTitle>
          <DialogDescription>
            Draft a new proposal quotation to send to a prospective client.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="flex-1 overflow-y-auto w-full">
            <div className="p-6 space-y-8">
                
                {/* Section 1: Basic Info */}
                <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-foreground/80 uppercase tracking-wider flex items-center gap-2">
                        <Briefcase className="h-4 w-4" /> 1. Basic Info
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Company Name <span className="text-destructive">*</span></Label>
                            <Input placeholder="Enter company name..." {...form.register("companyName")} />
                            {errors.companyName && <p className="text-xs text-destructive">{errors.companyName.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label>Proposal Title <span className="text-destructive">*</span></Label>
                            <Input placeholder="e.g. Enterprise Q3 Agreement" {...form.register("proposalTitle")} />
                            {errors.proposalTitle && <p className="text-xs text-destructive">{errors.proposalTitle.message}</p>}
                        </div>
                    </div>
                </div>

                <Separator />

                {/* Section 2: Pricing Logic */}
                <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-foreground/80 uppercase tracking-wider flex items-center gap-2">
                        <Users className="h-4 w-4" /> 2. Product & Pricing
                    </h3>
                    
                    <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label>Subscription Plan <span className="text-destructive">*</span></Label>
                            <Select value={watch("plan")} onValueChange={(v) => { if (v) setValue("plan", v as any); }}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select Plan" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Starter">Starter Plan</SelectItem>
                                    <SelectItem value="Growth">Growth Plan</SelectItem>
                                    <SelectItem value="Enterprise">Enterprise Plan</SelectItem>
                                </SelectContent>
                            </Select>
                            {errors.plan && <p className="text-xs text-destructive">{errors.plan.message}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label>Billing Cycle <span className="text-destructive">*</span></Label>
                            <Select defaultValue="MONTHLY" onValueChange={(v) => setValue("billingCycle", v as any)}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select Cycle" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="MONTHLY">Monthly</SelectItem>
                                    <SelectItem value="YEARLY">Yearly (-20%)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Target Users <span className="text-destructive">*</span></Label>
                        <Input type="number" min={1} {...form.register("usersCount", { valueAsNumber: true })} />
                        {errors.usersCount && <p className="text-xs text-destructive">{errors.usersCount.message}</p>}
                    </div>

                    <div className="space-y-3 pt-2">
                        <Label>Required Modules <span className="text-destructive">*</span></Label>
                        <div className="flex flex-wrap gap-2 p-3 border rounded-md bg-muted/10">
                            {AVAILABLE_MODULES.map(mod => {
                                const selected = watch("modules") || [];
                                const isChecked = selected.includes(mod);
                                return (
                                    <div key={mod} className="flex items-center space-x-2 w-[45%]">
                                        <Checkbox 
                                            id={`mod-${mod}`} 
                                            checked={isChecked}
                                            onCheckedChange={(checked) => {
                                                setValue("modules", checked ? [...selected, mod] : selected.filter(m => m !== mod))
                                            }}
                                        />
                                        <Label htmlFor={`mod-${mod}`} className="font-normal cursor-pointer text-sm">
                                            {mod}
                                        </Label>
                                    </div>
                                );
                            })}
                        </div>
                        {errors.modules && <p className="text-xs text-destructive">{errors.modules.message}</p>}
                    </div>
                </div>

                <Separator />

                {/* Section 3: Financials */}
                <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-foreground/80 uppercase tracking-wider flex items-center gap-2">
                        <DollarSign className="h-4 w-4" /> 3. Financials
                    </h3>
                    <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-2">
                            <Label>Base Amount ($)</Label>
                            <Input type="number" {...form.register("baseAmount", { valueAsNumber: true })} />
                        </div>
                        <div className="space-y-2">
                            <Label>Discount ($)</Label>
                            <Input type="number" {...form.register("discount", { valueAsNumber: true })} />
                        </div>
                        <div className="space-y-2">
                            <Label>Tax Amount ($)</Label>
                            <Input type="number" {...form.register("tax", { valueAsNumber: true })} />
                        </div>
                    </div>

                    <div className="bg-primary/5 border border-primary/20 rounded-md p-4 flex justify-between items-center mt-4">
                        <span className="font-semibold text-primary">Final Calculated Total:</span>
                        <span className="text-2xl font-bold tracking-tight">${finalAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>
                </div>

                <Separator />

                {/* Section 4 & 5: Validity & Notes */}
                <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-foreground/80 uppercase tracking-wider flex items-center gap-2">
                        <FileText className="h-4 w-4" /> 4. Terms & Validity
                    </h3>
                    <div className="space-y-2">
                        <Label>Valid Until <span className="text-destructive">*</span></Label>
                        <Input type="date" {...form.register("validUntil")} />
                        {errors.validUntil && <p className="text-xs text-destructive">{errors.validUntil.message}</p>}
                    </div>
                    <div className="space-y-2">
                        <Label>Internal Notes (Optional)</Label>
                        <Textarea placeholder="Notes for internal team only..." {...form.register("internalNotes")} />
                    </div>
                    <div className="space-y-2">
                        <Label>Terms & Conditions (Visible to client)</Label>
                        <Textarea className="h-20 text-sm" {...form.register("terms")} />
                    </div>
                </div>

            </div>
        </ScrollArea>

        <DialogFooter className="px-6 py-4 border-t bg-muted/30 shrink-0">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button onClick={form.handleSubmit(onSubmit)} disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isSubmitting ? "Generating..." : "Save Draft"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
