"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Deal } from "@/lib/types/deal";

const dealSchema = z.object({
    companyName: z.string().min(2, "Company name is required"),
    dealName: z.string().min(2, "Deal name is required"),
    value: z.string().min(1, "Deal value is required"),
    stage: z.enum(["NEW", "CONTACTED", "DEMO_SCHEDULED", "PROPOSAL_SENT", "NEGOTIATION", "CLOSED_WON", "CLOSED_LOST"]),
    owner: z.string().min(1, "Owner is required"),
    expectedCloseDate: z.string().min(1, "Close date is required"),
    priority: z.enum(["High", "Medium", "Low"]),
    modulesInterested: z.array(z.string()).min(1, "Select at least one module"),
    notes: z.string().optional(),
});

type DealFormValues = z.infer<typeof dealSchema>;

const AVAILABLE_MODULES = [
    "Recruitment",
    "Employee Management",
    "Payroll",
    "Performance",
    "Time & Attendance"
];

interface EditDealModalProps {
    deal: Deal | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess?: (updatedDeal: Deal) => void;
}

export function EditDealModal({ deal, open, onOpenChange, onSuccess }: EditDealModalProps) {
    const { register, handleSubmit, setValue, watch, reset, formState: { errors, isSubmitting } } = useForm<DealFormValues>({
        resolver: zodResolver(dealSchema),
        defaultValues: {
            modulesInterested: [],
        }
    });

    useEffect(() => {
        if (deal && open) {
            reset({
                companyName: deal.companyName,
                dealName: deal.dealName,
                value: String(deal.value),
                stage: deal.stage,
                owner: deal.owner,
                expectedCloseDate: deal.expectedCloseDate.substring(0, 10),
                priority: deal.priority || "Medium",
                modulesInterested: deal.modulesInterested || [],
                notes: "",
            });
        }
    }, [deal, open, reset]);

    const interestedModules = watch("modulesInterested") || [];

    const toggleModule = (module: string) => {
        if (interestedModules.includes(module)) {
            setValue("modulesInterested", interestedModules.filter(m => m !== module), { shouldValidate: true });
        } else {
            setValue("modulesInterested", [...interestedModules, module], { shouldValidate: true });
        }
    };

    const onSubmit = (data: DealFormValues) => {
        if (!deal) return;
        const updatedDeal: Deal = {
            ...deal,
            dealName: data.dealName,
            companyName: data.companyName,
            owner: data.owner,
            value: parseInt(data.value, 10) || 0,
            stage: data.stage,
            expectedCloseDate: new Date(data.expectedCloseDate).toISOString(),
            modulesInterested: data.modulesInterested,
            priority: data.priority,
        };
        
        setTimeout(() => {
            toast.success("Deal Updated Successfully!");
            onSuccess?.(updatedDeal);
            onOpenChange(false);
        }, 500);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Edit Deal</DialogTitle>
                    <DialogDescription>
                        Update the details for this deal.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 pt-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="edit-companyName">Company / Lead Name *</Label>
                            <Input id="edit-companyName" {...register("companyName")} />
                            {errors.companyName && <p className="text-xs text-destructive">{errors.companyName.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="edit-dealName">Deal Name *</Label>
                            <Input id="edit-dealName" {...register("dealName")} />
                            {errors.dealName && <p className="text-xs text-destructive">{errors.dealName.message}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="edit-value">Deal Value ($) *</Label>
                            <Input id="edit-value" type="number" {...register("value")} />
                            {errors.value && <p className="text-xs text-destructive">{errors.value.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label>Pipeline Stage *</Label>
                            <Select value={watch("stage")} onValueChange={(val: any) => { if (val) setValue("stage", val); }}>
                                <SelectTrigger><SelectValue placeholder="Select Stage" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="NEW">New</SelectItem>
                                    <SelectItem value="CONTACTED">Contacted</SelectItem>
                                    <SelectItem value="DEMO_SCHEDULED">Demo Scheduled</SelectItem>
                                    <SelectItem value="PROPOSAL_SENT">Proposal Sent</SelectItem>
                                    <SelectItem value="NEGOTIATION">Negotiation</SelectItem>
                                    <SelectItem value="CLOSED_WON">Closed Won</SelectItem>
                                    <SelectItem value="CLOSED_LOST">Closed Lost</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="edit-owner">Deal Owner *</Label>
                            <Input id="edit-owner" {...register("owner")} />
                            {errors.owner && <p className="text-xs text-destructive">{errors.owner.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="edit-expectedCloseDate">Expected Close Date *</Label>
                            <Input id="edit-expectedCloseDate" type="date" {...register("expectedCloseDate")} />
                            {errors.expectedCloseDate && <p className="text-xs text-destructive">{errors.expectedCloseDate.message}</p>}
                        </div>
                        
                        <div className="space-y-2">
                            <Label>Priority</Label>
                            <Select value={watch("priority")} onValueChange={(val: any) => { if (val) setValue("priority", val); }}>
                                <SelectTrigger><SelectValue placeholder="Priority" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="High">High</SelectItem>
                                    <SelectItem value="Medium">Medium</SelectItem>
                                    <SelectItem value="Low">Low</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="space-y-2 pt-2 border-t">
                        <Label>Interested Modules *</Label>
                        <div className="grid grid-cols-2 gap-2 mt-2">
                            {AVAILABLE_MODULES.map(module => (
                                <div key={module} className="flex items-center space-x-2">
                                    <Checkbox
                                        id={`edit-module-${module}`}
                                        checked={interestedModules.includes(module)}
                                        onCheckedChange={() => toggleModule(module)}
                                    />
                                    <Label htmlFor={`edit-module-${module}`} className="font-normal cursor-pointer">{module}</Label>
                                </div>
                            ))}
                        </div>
                        {errors.modulesInterested && <p className="text-xs text-destructive">{errors.modulesInterested.message}</p>}
                    </div>

                    <DialogFooter className="pt-4">
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? "Saving..." : "Save Changes"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
