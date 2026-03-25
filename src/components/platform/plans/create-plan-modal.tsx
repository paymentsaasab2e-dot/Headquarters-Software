"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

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
import { Checkbox } from "@/components/ui/checkbox";
import { Plus } from "lucide-react";

const formSchema = z.object({
    name: z.string().min(2, "Plan Name is required"),
    code: z.string().min(2, "Plan Code is required"),
    description: z.string().optional(),
    monthlyPrice: z.string().min(1, "Monthly price is required"),
    yearlyPrice: z.string().min(1, "Yearly price is required"),
    includedUsers: z.string().min(1, "Included users required"),
    extraUserPrice: z.string().min(1, "Extra user price required"),
    storageLimit: z.string().min(1, "Storage limit required"),
    aiCredits: z.string().min(1, "AI Credits required"),
    whatsappCredits: z.string().min(1, "WhatsApp Credits required"),
    trialDays: z.string().min(1, "Trial days required"),
    setupFee: z.string().min(1, "Setup fee required"),
    modulesIncluded: z.array(z.string()).min(1, "Select at least one module"),
});

type FormValues = z.infer<typeof formSchema>;

const AVAILABLE_MODULES = [
    "Core HR",
    "Time & Attendance",
    "Recruitment",
    "Performance",
    "Payroll",
    "LMS",
    "Analytics",
    "Job Portal"
];

interface CreatePlanModalProps {
    trigger?: React.ReactNode;
    onSuccess?: (data: Partial<FormValues>) => void;
}

export function CreatePlanModal({ trigger, onSuccess }: CreatePlanModalProps) {
    const [open, setOpen] = useState(false);

    const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting }, reset } = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            modulesIncluded: ["Core HR"],
        }
    });

    const modulesIncluded = watch("modulesIncluded");

    const toggleModule = (module: string) => {
        const current = modulesIncluded || [];
        if (current.includes(module)) {
            setValue("modulesIncluded", current.filter(m => m !== module), { shouldValidate: true });
        } else {
            setValue("modulesIncluded", [...current, module], { shouldValidate: true });
        }
    };

    const onSubmit = (data: FormValues) => {
        const parsedData = {
            ...data,
            monthlyPrice: parseFloat(data.monthlyPrice) || 0,
            yearlyPrice: parseFloat(data.yearlyPrice) || 0,
            includedUsers: parseInt(data.includedUsers, 10) || 0,
            extraUserPrice: parseFloat(data.extraUserPrice) || 0,
            storageLimit: parseInt(data.storageLimit, 10) || 0,
            aiCredits: parseInt(data.aiCredits, 10) || 0,
            whatsappCredits: parseInt(data.whatsappCredits, 10) || 0,
            trialDays: parseInt(data.trialDays, 10) || 0,
            setupFee: parseFloat(data.setupFee) || 0,
        };
        console.log("New Plan Config:", parsedData);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onSuccess?.(parsedData as any);
        setOpen(false);
        reset();
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger>
                {trigger || <Button><Plus className="mr-2 h-4 w-4" /> Create Plan</Button>}
            </DialogTrigger>
            <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Configure New Plan</DialogTitle>
                    <DialogDescription>
                        Set up a new subscription tier with resource limits and module access parameters.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 pt-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Core Details */}
                        <div className="space-y-2">
                            <Label htmlFor="name">Plan Name *</Label>
                            <Input id="name" placeholder="e.g. Enterprise Plus" {...register("name")} />
                            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="code">System Code *</Label>
                            <Input id="code" placeholder="e.g. ENT_PLUS" {...register("code")} />
                            {errors.code && <p className="text-xs text-destructive">{errors.code.message}</p>}
                        </div>

                        {/* Pricing */}
                        <div className="space-y-2">
                            <Label htmlFor="monthlyPrice">Monthly Price ($) *</Label>
                            <Input id="monthlyPrice" type="number" step="0.01" placeholder="99.00" {...register("monthlyPrice")} />
                            {errors.monthlyPrice && <p className="text-xs text-destructive">{errors.monthlyPrice.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="yearlyPrice">Yearly Price ($) *</Label>
                            <Input id="yearlyPrice" type="number" step="0.01" placeholder="990.00" {...register("yearlyPrice")} />
                            {errors.yearlyPrice && <p className="text-xs text-destructive">{errors.yearlyPrice.message}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="setupFee">One-Time Setup Fee ($) *</Label>
                            <Input id="setupFee" type="number" step="0.01" placeholder="0.00" {...register("setupFee")} />
                            {errors.setupFee && <p className="text-xs text-destructive">{errors.setupFee.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="trialDays">Trial Duration (Days) *</Label>
                            <Input id="trialDays" type="number" placeholder="14" {...register("trialDays")} />
                            {errors.trialDays && <p className="text-xs text-destructive">{errors.trialDays.message}</p>}
                        </div>

                        {/* Limits */}
                        <div className="space-y-2">
                            <Label htmlFor="includedUsers">Included Base Users *</Label>
                            <Input id="includedUsers" type="number" placeholder="10" {...register("includedUsers")} />
                            {errors.includedUsers && <p className="text-xs text-destructive">{errors.includedUsers.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="extraUserPrice">Price per Extra User/mo ($) *</Label>
                            <Input id="extraUserPrice" type="number" step="0.01" placeholder="5.00" {...register("extraUserPrice")} />
                            {errors.extraUserPrice && <p className="text-xs text-destructive">{errors.extraUserPrice.message}</p>}
                        </div>

                        {/* Resource Allowances */}
                        <div className="space-y-2">
                            <Label htmlFor="storageLimit">Storage Limit (GB) *</Label>
                            <Input id="storageLimit" type="number" placeholder="50" {...register("storageLimit")} />
                            {errors.storageLimit && <p className="text-xs text-destructive">{errors.storageLimit.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="aiCredits">Monthly AI Credits *</Label>
                            <Input id="aiCredits" type="number" placeholder="1000" {...register("aiCredits")} />
                            {errors.aiCredits && <p className="text-xs text-destructive">{errors.aiCredits.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="whatsappCredits">Monthly WhatsApp Messages *</Label>
                            <Input id="whatsappCredits" type="number" placeholder="5000" {...register("whatsappCredits")} />
                            {errors.whatsappCredits && <p className="text-xs text-destructive">{errors.whatsappCredits.message}</p>}
                        </div>
                    </div>

                    <div className="space-y-2 pt-2 border-t">
                        <Label>Included Modules (Select one or more) *</Label>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-2">
                            {AVAILABLE_MODULES.map(module => (
                                <div key={module} className="flex items-center space-x-2">
                                    <Checkbox
                                        id={`module-${module}`}
                                        checked={(modulesIncluded || []).includes(module)}
                                        onCheckedChange={() => toggleModule(module)}
                                        disabled={module === "Core HR"} // Core HR always included
                                    />
                                    <Label htmlFor={`module-${module}`} className="font-normal cursor-pointer text-sm">{module}</Label>
                                </div>
                            ))}
                        </div>
                        {errors.modulesIncluded && <p className="text-xs text-destructive">{errors.modulesIncluded.message}</p>}
                    </div>

                    <div className="space-y-2 pt-2 border-t">
                        <Label htmlFor="description">Public Description</Label>
                        <Textarea id="description" placeholder="Brief pitch for this plan..." {...register("description")} className="h-20 resize-none" />
                    </div>

                    <DialogFooter className="pt-4">
                        <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? "Saving..." : "Create Configuration"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
