"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Lead } from "@/lib/types/lead";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const convertSchema = z.object({
    plan: z.string().min(1, "Please select a plan"),
    billingCycle: z.enum(["Monthly", "Yearly"]),
    trialDays: z.string().optional(),
    paymentMethod: z.string().optional(),
});

type ConvertFormValues = z.infer<typeof convertSchema>;

interface ConvertCustomerModalProps {
    lead: Lead;
    trigger?: React.ReactNode;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    onSuccess?: (input: ConvertFormValues) => void;
}

export function ConvertCustomerModal({ lead, trigger, open, onOpenChange, onSuccess }: ConvertCustomerModalProps) {
    const [isInternalOpen, setIsInternalOpen] = useState(false);
    const isOpen = open !== undefined ? open : isInternalOpen;
    const handleOpenChange = onOpenChange || setIsInternalOpen;

    const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } = useForm<ConvertFormValues>({
        resolver: zodResolver(convertSchema),
        defaultValues: {
            plan: "Pro",
            billingCycle: "Yearly",
            trialDays: "14",
        }
    });

    const onSubmit = (data: ConvertFormValues) => {
        // Simulate API call converting lead -> company -> subscription
        setTimeout(() => {
            toast.success("Lead Converted Successfully!", {
                description: `Created company workspace for ${lead.companyName} on ${data.plan} plan.`
            });
            onSuccess?.(data);
            handleOpenChange(false);
        }, 1000);
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleOpenChange}>
            {trigger && <DialogTrigger>{trigger}</DialogTrigger>}
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>Convert to Customer Workspace</DialogTitle>
                    <DialogDescription>
                        Provision a new workspace and subscription for this lead.
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-4 py-4">
                    <div className="flex flex-col gap-1.5 p-4 bg-muted/30 rounded-lg border">
                        <h4 className="text-sm font-semibold truncate leading-none mb-2">{lead.companyName}</h4>
                        <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm mt-1">
                            <div className="text-muted-foreground">Main Contact:</div>
                            <div className="font-medium truncate">{lead.leadName}</div>
                            <div className="text-muted-foreground">Expected Users:</div>
                            <div className="font-medium">{lead.expectedUsers}</div>
                            <div className="text-muted-foreground">Deal Value:</div>
                            <div className="font-medium">${lead.dealValue.toLocaleString()}</div>
                        </div>
                    </div>

                    <form id="convert-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                        <div className="space-y-2">
                            <Label>Subscription Plan</Label>
                            <Select value={watch("plan")} onValueChange={(v) => { if(v) setValue("plan", v); }}>
                                <SelectTrigger><SelectValue placeholder="Select plan" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Starter">Starter</SelectItem>
                                    <SelectItem value="Pro">Pro</SelectItem>
                                    <SelectItem value="Enterprise">Enterprise</SelectItem>
                                </SelectContent>
                            </Select>
                            {errors.plan && <p className="text-xs text-destructive">{errors.plan.message}</p>}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Billing Cycle</Label>
                                <Select value={watch("billingCycle")} onValueChange={(v) => { if(v === "Monthly" || v === "Yearly") setValue("billingCycle", v); }}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Monthly">Monthly</SelectItem>
                                        <SelectItem value="Yearly">Yearly</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>Trial Days</Label>
                                <Input type="number" {...register("trialDays")} />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Payment Method (Optional)</Label>
                            <Select value={watch("paymentMethod")} onValueChange={(v) => { if(v) setValue("paymentMethod", v); }}>
                                <SelectTrigger><SelectValue placeholder="Select payment method" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Invoice">Send Invoice</SelectItem>
                                    <SelectItem value="Card">Credit Card on File</SelectItem>
                                    <SelectItem value="Wire">Wire Transfer</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        
                        <div className="space-y-2 pt-2 border-t">
                            <Label>Enabled Modules</Label>
                            <div className="flex flex-wrap gap-2 mt-1">
                                {lead.interestedModules.map(module => (
                                    <Badge key={module} variant="secondary">{module}</Badge>
                                ))}
                                {lead.interestedModules.length === 0 && (
                                    <span className="text-sm text-muted-foreground">None selected</span>
                                )}
                            </div>
                        </div>
                    </form>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={() => handleOpenChange(false)} disabled={isSubmitting}>Cancel</Button>
                    <Button type="submit" form="convert-form" disabled={isSubmitting}>
                        {isSubmitting ? "Provisioning..." : "Create Workspace"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
