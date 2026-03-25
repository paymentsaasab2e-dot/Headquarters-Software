"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { useState } from "react";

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
import { Plus } from "lucide-react";

// Simplified Zod schema for Deal Creation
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

interface CreateDealModalProps {
    onSuccess?: (deal: Deal) => void;
}

export function CreateDealModal({ onSuccess }: CreateDealModalProps) {
    const [open, setOpen] = useState(false);
    
    const { register, handleSubmit, setValue, watch, reset, formState: { errors, isSubmitting } } = useForm<DealFormValues>({
        resolver: zodResolver(dealSchema),
        defaultValues: {
            stage: "NEW",
            priority: "Medium",
            modulesInterested: [],
        }
    });

    const interestedModules = watch("modulesInterested") || [];

    const toggleModule = (module: string) => {
        if (interestedModules.includes(module)) {
            setValue("modulesInterested", interestedModules.filter(m => m !== module), { shouldValidate: true });
        } else {
            setValue("modulesInterested", [...interestedModules, module], { shouldValidate: true });
        }
    };

    const onSubmit = (data: DealFormValues) => {
        const newDeal: Deal = {
            id: `deal-${Date.now()}`,
            dealName: data.dealName,
            companyName: data.companyName,
            contactPerson: "New Contact", // Default mock
            leadId: `lead-${Date.now()}`,
            owner: data.owner,
            value: parseInt(data.value, 10) || 0,
            stage: data.stage,
            probability: 10,
            expectedCloseDate: new Date(data.expectedCloseDate).toISOString(),
            modulesInterested: data.modulesInterested,
            createdAt: new Date().toISOString(),
            status: "ACTIVE",
            priority: data.priority,
        };
        
        // Simulate API
        setTimeout(() => {
            toast.success("Deal Created Successfully!");
            onSuccess?.(newDeal);
            reset();
            setOpen(false);
        }, 500);
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger>
                <Button>
                    <Plus className="h-4 w-4 mr-2" /> Create Deal
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Create New Deal</DialogTitle>
                    <DialogDescription>
                        Enter the details to add a new deal to the pipeline.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 pt-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="companyName">Company / Lead Name *</Label>
                            <Input id="companyName" placeholder="e.g. Acme Corp" {...register("companyName")} />
                            {errors.companyName && <p className="text-xs text-destructive">{errors.companyName.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="dealName">Deal Name *</Label>
                            <Input id="dealName" placeholder="e.g. Enterprise License" {...register("dealName")} />
                            {errors.dealName && <p className="text-xs text-destructive">{errors.dealName.message}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="value">Deal Value ($) *</Label>
                            <Input id="value" type="number" {...register("value")} />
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
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="owner">Deal Owner *</Label>
                            <Input id="owner" placeholder="Owner Name" {...register("owner")} />
                            {errors.owner && <p className="text-xs text-destructive">{errors.owner.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="expectedCloseDate">Expected Close Date *</Label>
                            <Input id="expectedCloseDate" type="date" {...register("expectedCloseDate")} />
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
                        <Label>Interested Modules (Select one or more) *</Label>
                        <div className="grid grid-cols-2 gap-2 mt-2">
                            {AVAILABLE_MODULES.map(module => (
                                <div key={module} className="flex items-center space-x-2">
                                    <Checkbox
                                        id={`module-${module}`}
                                        checked={interestedModules.includes(module)}
                                        onCheckedChange={() => toggleModule(module)}
                                    />
                                    <Label htmlFor={`module-${module}`} className="font-normal cursor-pointer">{module}</Label>
                                </div>
                            ))}
                        </div>
                        {errors.modulesInterested && <p className="text-xs text-destructive">{errors.modulesInterested.message}</p>}
                    </div>

                    <div className="space-y-2 pt-2 border-t">
                        <Label htmlFor="notes">Initial Notes</Label>
                        <Textarea id="notes" placeholder="Optionally add context..." {...register("notes")} className="h-20 resize-none" />
                    </div>

                    <DialogFooter className="pt-4">
                        <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? "Creating..." : "Create Deal"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
