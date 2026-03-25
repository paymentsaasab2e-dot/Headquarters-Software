"use client";

import { useEffect } from "react";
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
import { Lead } from "@/lib/types/lead";
import { toast } from "sonner";

const formSchema = z.object({
    leadName: z.string().min(2, "Name must be at least 2 characters"),
    companyName: z.string().min(2, "Company name must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
    phone: z.string().optional(),
    industry: z.string().min(1, "Please select an industry"),
    country: z.string().min(1, "Please state a country"),
    expectedUsers: z.string().min(1, "Must have at least 1 expected user"),
    interestedModules: z.array(z.string()).min(1, "Select at least one module"),
    leadSource: z.string().min(1, "Please assign a lead source"),
    owner: z.string().min(1, "Please assign an owner"),
    dealValue: z.string().min(1, "Deal value must be non-negative"),
    notes: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

const AVAILABLE_MODULES = [
    "Recruitment",
    "Employee Management",
    "Payroll",
    "Performance",
    "Time & Attendance"
];

const INDUSTRIES = [
    "Healthcare",
    "Manufacturing",
    "IT Services",
    "Education",
    "Retail",
    "Finance",
    "Media",
    "Other"
];

interface EditLeadModalProps {
    lead: Lead | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess?: (updatedLead: Lead) => void;
}

export function EditLeadModal({ lead, open, onOpenChange, onSuccess }: EditLeadModalProps) {
    const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting }, reset } = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            interestedModules: [],
        }
    });

    useEffect(() => {
        if (lead && open) {
            reset({
                leadName: lead.leadName,
                companyName: lead.companyName,
                email: lead.email,
                phone: lead.phone || "",
                industry: lead.industry,
                country: lead.country,
                expectedUsers: String(lead.expectedUsers),
                interestedModules: lead.interestedModules,
                leadSource: lead.leadSource,
                owner: lead.owner,
                dealValue: String(lead.dealValue),
                notes: "",
            });
        }
    }, [lead, open, reset]);

    const interestedModules = watch("interestedModules");

    const toggleModule = (module: string) => {
        const current = interestedModules || [];
        if (current.includes(module)) {
            setValue("interestedModules", current.filter(m => m !== module), { shouldValidate: true });
        } else {
            setValue("interestedModules", [...current, module], { shouldValidate: true });
        }
    };

    const onSubmit = (data: FormValues) => {
        if (!lead) return;

        const updatedLead: Lead = {
            ...lead,
            ...data,
            expectedUsers: parseInt(data.expectedUsers, 10) || 0,
            dealValue: parseInt(data.dealValue, 10) || 0,
        };
        
        // Simulate API
        setTimeout(() => {
            toast.success("Lead updated successfully!");
            onSuccess?.(updatedLead);
            onOpenChange(false);
        }, 500);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Edit Lead</DialogTitle>
                    <DialogDescription>
                        Update the details for this lead.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 pt-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="edit-leadName">Contact Name *</Label>
                            <Input id="edit-leadName" {...register("leadName")} />
                            {errors.leadName && <p className="text-xs text-destructive">{errors.leadName.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="edit-companyName">Company Name *</Label>
                            <Input id="edit-companyName" {...register("companyName")} />
                            {errors.companyName && <p className="text-xs text-destructive">{errors.companyName.message}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="edit-email">Email *</Label>
                            <Input id="edit-email" type="email" {...register("email")} />
                            {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="edit-phone">Phone</Label>
                            <Input id="edit-phone" {...register("phone")} />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="edit-industry">Industry *</Label>
                            <Select 
                                value={watch("industry")} 
                                onValueChange={(val) => { if(val) setValue("industry", val, { shouldValidate: true }) }}
                            >
                                <SelectTrigger><SelectValue placeholder="Select industry" /></SelectTrigger>
                                <SelectContent>
                                    {INDUSTRIES.map(ind => <SelectItem key={ind} value={ind}>{ind}</SelectItem>)}
                                </SelectContent>
                            </Select>
                            {errors.industry && <p className="text-xs text-destructive">{errors.industry.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="edit-country">Country *</Label>
                            <Input id="edit-country" {...register("country")} />
                            {errors.country && <p className="text-xs text-destructive">{errors.country.message}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="edit-expectedUsers">Expected Users *</Label>
                            <Input id="edit-expectedUsers" type="number" {...register("expectedUsers")} />
                            {errors.expectedUsers && <p className="text-xs text-destructive">{errors.expectedUsers.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="edit-dealValue">Estimated Deal Value ($) *</Label>
                            <Input id="edit-dealValue" type="number" {...register("dealValue")} />
                            {errors.dealValue && <p className="text-xs text-destructive">{errors.dealValue.message}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="edit-owner">Lead Owner *</Label>
                            <Input id="edit-owner" {...register("owner")} />
                            {errors.owner && <p className="text-xs text-destructive">{errors.owner.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="edit-leadSource">Lead Source *</Label>
                            <Select 
                                value={watch("leadSource")} 
                                onValueChange={(val) => { if(val) setValue("leadSource", val, { shouldValidate: true }) }}
                            >
                                <SelectTrigger><SelectValue placeholder="Select source" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Website Form">Website Form</SelectItem>
                                    <SelectItem value="Inbound Email">Inbound Email</SelectItem>
                                    <SelectItem value="Conference">Conference</SelectItem>
                                    <SelectItem value="Referral">Referral</SelectItem>
                                    <SelectItem value="Direct Outreach">Direct Outreach</SelectItem>
                                </SelectContent>
                            </Select>
                            {errors.leadSource && <p className="text-xs text-destructive">{errors.leadSource.message}</p>}
                        </div>
                    </div>

                    <div className="space-y-2 pt-2 border-t">
                        <Label>Interested Modules (Select one or more) *</Label>
                        <div className="grid grid-cols-2 gap-2 mt-2">
                            {AVAILABLE_MODULES.map(module => (
                                <div key={module} className="flex items-center space-x-2">
                                    <Checkbox
                                        id={`edit-module-${module}`}
                                        checked={(interestedModules || []).includes(module)}
                                        onCheckedChange={() => toggleModule(module)}
                                    />
                                    <Label htmlFor={`edit-module-${module}`} className="font-normal cursor-pointer">{module}</Label>
                                </div>
                            ))}
                        </div>
                        {errors.interestedModules && <p className="text-xs text-destructive">{errors.interestedModules.message}</p>}
                    </div>

                    <div className="space-y-2 pt-2 border-t">
                        <Label htmlFor="edit-notes">Update Notes</Label>
                        <Textarea id="edit-notes" placeholder="Optionally add a note..." {...register("notes")} className="h-20 resize-none" />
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
